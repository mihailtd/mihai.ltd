---
title: "How to Block Suspended Accounts and Fix Nullable Types in a PostgreSQL API"
description: "Two small graphpg features that remove repeated code: a SQL function that runs before every request, and a comment hint that makes view columns and function results non-null."
date: "2026-12-28"
type: "blog_post"
tags: ["postgres", "graphql", "typescript", "row-level-security", "graphpg"]
cover_image: "/images/covers/postgresql-request-hooks-nullability-graphpg.png"
canonical_url: "https://mihai.ltd/blog/postgresql-request-hooks-nullability-graphpg/"
---

# How to Block Suspended Accounts and Fix Nullable Types in a PostgreSQL API

When an API is generated from the database you write a lot less code, but some things still end up repeated in every client. Two of them come up often: a check that must run on every request, like blocking a suspended account, and types that are nullable even though the value is always there. Both are usually handled in application code, which means that sooner or later one place forgets to do it. In this article I show how to do both in PostgreSQL with [graphpg](https://graphpg.com/).

## Run a check before every request

An access token stays valid until it expires. If you suspend an account now, a user with a one-hour token can keep using the API for up to an hour, unless something checks the account on each request.

Since version 1.6, graphpg can call a SQL function at the start of every request, in the same transaction as the query. The function doesn't take any arguments, and reads the user from the verified token:

```sql
CREATE FUNCTION app.prepare_request() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  tenant text := nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'tenant_id';
BEGIN
  PERFORM set_config('app.tenant_id', coalesce(tenant, ''), true);

  IF EXISTS (SELECT 1 FROM app.tenants WHERE id = tenant AND suspended) THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = 'PT403';
  END IF;
END $$;
```

```yaml
# graphpg.yaml
database:
  schemas: [app]
  pre_request: app.prepare_request
```

The function stops the request if the account is suspended. It also saves the tenant in a setting, so your Row-Level Security policies can use a short `current_setting('app.tenant_id', true)` instead of reading the token each time. `SECURITY DEFINER` lets it read the `tenants` table without giving API users access to it.

The same check covers REST, GraphQL, subscriptions, exports and the [MCP server](/blog/postgresql-mcp-server-ai-agents), so you don't need middleware for each one.

### What the client receives

The two protocols report the error differently, so check for both if your clients use both. REST returns a normal 403:

```json
{
  "type": "about:blank",
  "title": "Forbidden",
  "status": 403,
  "detail": "This account is suspended",
  "instance": "/rest/projects",
  "code": "PT403"
}
```

GraphQL returns a 200, with the code inside the error, as GraphQL clients expect:

```json
{
  "errors": [
    {
      "message": "This account is suspended",
      "path": ["projects"],
      "extensions": { "code": "PT403" }
    }
  ],
  "data": null
}
```

PRO Tip #1: Keep this function small. It runs on every request, so a lookup by primary key is fine, but a slow query here makes the full API slow.

## Stop checking for nulls that never happen

The second problem is about types. PostgreSQL knows that a table column is `NOT NULL`, but it doesn't keep that information for a view, even when the value can't be null. Take this view, which adds up the unpaid invoices of each project:

```sql
CREATE VIEW app.project_balances WITH (security_invoker = true) AS
SELECT p.id AS project_id,
       p.name,
       coalesce(sum(i.amount) FILTER (WHERE NOT i.paid), 0) AS open_amount
FROM app.projects p
LEFT JOIN app.invoices i ON i.project_id = p.id
GROUP BY p.id;

COMMENT ON VIEW app.project_balances IS '@primaryKey project_id';
```

`name` comes from a `NOT NULL` column and `coalesce` always returns a number, but the generated GraphQL type has both as nullable. In TypeScript that becomes `string | null`, so every component that shows a balance has a check for a case that doesn't happen.

Since version 1.5 you can declare it in the comment of the column:

```sql
COMMENT ON COLUMN app.project_balances.name IS '@notNull';
COMMENT ON COLUMN app.project_balances.open_amount IS
  E'Total of the unpaid invoices.\n@notNull';
```

For these fields, the generated type changes from this:

```graphql
type ProjectBalance {
  projectId: Int!
  name: String
  openAmount: Decimal
}
```

to this:

```graphql
type ProjectBalance {
  projectId: Int!
  name: String!
  openAmount: Decimal!
}
```

The rest of the comment is still used as the description, and since the hint is part of your migration, it's versioned together with the view.

### It works on inputs and functions too

PostgreSQL has the same gap for the fields of a composite type and for what a function returns. On a composite type the hint also makes the field required when a client sends it:

```sql
CREATE TYPE app.invoice_line AS (title text, quantity int);
COMMENT ON COLUMN app.invoice_line.title IS '@notNull';
```

If a client leaves out the title, it gets a clear error before anything runs in the database:

```json
{
  "errors": [
    {
      "message": "Missing value for non-null input object field InvoiceLineInput.title",
      "extensions": { "code": "BAD_USER_INPUT" }
    }
  ]
}
```

### When not to use it

graphpg trusts the hint and doesn't check it when it reads the data. If the value turns out to be null, the client receives a null in a field its types say can't be null. Use it when the SQL makes it certain, like a `coalesce` or a column from an inner join, and not for a column from the optional side of a `LEFT JOIN`. For a regular table column use `NOT NULL`, as PostgreSQL enforces that one.

Making an output field non-null is safe for existing clients, however making an input field required can break the ones that don't send it, so treat that as a breaking change.

## Key takeaways

- A suspended user can keep using the API until their token expires. Solution: check the account in a `pre_request` function.
- Views and functions lose the `NOT NULL` information, so clients end up with checks they don't need. Solution: declare it with `@notNull`, but only where the SQL makes it certain.

Both are covered in more detail in the graphpg docs, under [configuration](https://graphpg.com/docs/configuration) and [nullability](https://graphpg.com/docs/nullability). If you would like a second opinion on your API design, I also do [software architecture audits](https://innovi.pro/services/software-architecture-audit).
