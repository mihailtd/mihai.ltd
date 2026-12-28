---
title: "How to Give AI Agents Safe Access to PostgreSQL With MCP"
description: "Connect Claude or any MCP client to PostgreSQL without handing it raw SQL: a built-in MCP server, Row-Level Security per user, read-only by default and typed tools from SQL functions."
date: "2026-12-28"
type: "blog_post"
tags: ["postgres", "mcp", "ai-agents", "row-level-security", "graphpg"]
cover_image: "/images/covers/postgresql-mcp-server-ai-agents.png"
canonical_url: "https://mihai.ltd/blog/postgresql-mcp-server-ai-agents/"
---

# How to Give AI Agents Safe Access to PostgreSQL With MCP

An AI assistant becomes a lot more useful when it can answer questions from your own data, like "which invoices are overdue?". The quick way to do that is an MCP server (Model Context Protocol, a standard way for an AI app to call another app's functions) that lets the model write SQL and run it. That is fine on your own laptop, but in an application with more than one customer it can easily turn into a data leak, because the only thing limiting the query is what the model decided to write.

In this article we connect an agent to PostgreSQL through the MCP server built into [graphpg](https://graphpg.com/) since version 1.6. The agent can still ask its own questions, however the database decides which rows it can see, based on the user's token.

## Why filtering by tenant in the prompt is not enough

A common shortcut is to give the model a tool with a `tenant_id` parameter and tell it in the system prompt which value to use. The problem is that the model fills in that parameter. A wrong guess, or a prompt injection hidden in a document it reads, is enough to impersonate another tenant.

The tenant should come from something the model can't change. In our case that is the access token (a signed JWT) that the application sends with each request, and PostgreSQL Row-Level Security (RLS), which adds a filter to every query on a table. A `select * from projects` then returns only the rows that user is allowed to see.

![The agent calls the MCP endpoint with the user's token, graphpg verifies it and runs a read-only query, and PostgreSQL returns only that tenant's rows](/images/blog/graphpg-mcp-flow.png)

## Step 1: protect the tables with Row-Level Security

The policies belong to the database, so they apply to every client and not only to the agent:

```sql
ALTER TABLE app.projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant ON app.projects
  USING (tenant_id = current_setting('request.jwt.claims', true)::jsonb ->> 'tenant_id');

GRANT USAGE ON SCHEMA app TO member;
GRANT SELECT ON app.projects, app.invoices TO member;
```

`request.jwt.claims` holds the contents of the verified token, and `member` is the PostgreSQL role the queries run as. It only has `SELECT`, so even if you make a mistake in the next step, the agent can't write anything. The `invoices` table needs a policy of its own. I wrote more about this in [Why Row-Level Security Is the Safest Place for Authorization in AI-Built Apps](/blog/row-level-security-ai-coding-agents).

## Step 2: turn on the MCP server

The MCP server is off by default. You enable it in `graphpg.yaml`, next to the authentication settings:

```yaml
database:
  schemas: [app]

auth:
  enabled: true
  issuer: https://auth.example.com
  audience: projects-api
  roles:
    authenticated: member

mcp:
  enabled: true
  path: /mcp
  server_name: projects
  mutations: false
```

`roles.anonymous` is missing on purpose, so a request without a token is rejected with a 401. With `mutations: false`, which is also the default, the agent can only read. The page size, query depth and cost limits of the normal API apply here too, so one question can't read the full database.

An agent that connects gets two tools:

- `search_schema` finds the tables and fields that match a few keywords, so the model doesn't need your full schema in its context.
- `execute_query` runs a GraphQL query against them. It doesn't accept SQL.

The server also sends the client short instructions on how to use the two together, so you don't have to explain the query format in your system prompt.

## Step 3: add a tool for the questions people ask often

Letting the model write its own query is flexible, but it takes a few calls, and the model has to understand your data. For example, "overdue" could mean a few different things. When a question comes up a lot, write the answer once as a SQL function and mark it with `@mcp` in its comment:

```sql
CREATE FUNCTION app.overdue_invoices()
RETURNS SETOF app.invoices LANGUAGE sql STABLE AS $$
  SELECT * FROM app.invoices
  WHERE NOT paid AND due_on < current_date
  ORDER BY due_on
$$;

COMMENT ON FUNCTION app.overdue_invoices()
  IS '@mcp List unpaid invoices that are past their due date';
```

It shows up as a tool called `overdueInvoices`, with that text as its description. RLS applies inside the function too, so each user gets their own overdue invoices. Just don't make it `SECURITY DEFINER`, as it would then run with the rights of its owner, who can usually read every tenant.

PRO Tip #1: Write the comment for the model. It picks a tool by its description, so say what the function returns and when to use it.

## Step 4: connect a client and test it as two users

Any client that supports MCP over HTTP can connect. For example, in Claude Code:

```bash
claude mcp add --transport http projects http://localhost:4000/mcp \
  --header "Authorization: Bearer $TOKEN"
```

Before you give this to users, send the same query with tokens from two different tenants. This is what I got for `{ projects { name } }`, calling the endpoint directly:

| Request                    | Result                                          |
| :------------------------- | :---------------------------------------------- |
| Token for tenant `acme`    | Website rebuild, Data warehouse                 |
| Token for tenant `globex`  | Mobile app                                      |
| Without a token            | 401, authentication required                    |
| A `deleteProject` mutation | Mutations are disabled on /mcp (read-only mode) |

The first two rows are the same query and only the token is different, so the result doesn't depend on what the model wrote.

## What this doesn't protect you from

The agent can still read everything its user can read. If a prompt injection convinces it to look up something and send it to another tool, that is still a data leak, and RLS won't stop it because the user was allowed to see the data. Give the agent a role with only the tables it needs, and be careful which other tools you put next to this one.

If you do want the agent to write, `mutations: true` allows it, but I would start with one or two functions that do a specific thing, and have a person approve the ones that matter (human-in-the-loop).

## Key takeaways

- A tenant ID that the model fills in can be wrong or manipulated. Solution: take it from the verified token and filter with Row-Level Security.
- Raw SQL access is hard to limit. Solution: a read-only query tool on a role that only has `SELECT` on the tables it needs.
- Models can misread business terms such as "overdue". Solution: put the definition in a SQL function and expose it as a tool.

The full list of settings is in the [graphpg guide for AI agents](https://graphpg.com/docs/ai-agents). When the schema is too large to fit in the prompt, the agent also needs a way to find the right part of it, which I cover in [text-to-GraphQL with schema search](https://mihai.ltd/blog/text-to-graphql-schema-search-rag/). If you are planning to connect agents to production data, I also do [software architecture audits](https://innovi.pro/services/software-architecture-audit).
