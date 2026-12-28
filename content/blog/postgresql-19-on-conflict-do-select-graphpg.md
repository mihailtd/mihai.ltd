---
title: "Eliminating connectOrCreate Race Conditions With PostgreSQL 19 ON CONFLICT DO SELECT"
description: "Why looking up a row and then inserting it fails with 23505 under concurrency, how PostgreSQL 19 ON CONFLICT DO SELECT fixes it in one statement, and what to do on PostgreSQL 18."
date: "2026-12-28"
type: "blog_post"
tags: ["postgres", "postgresql19", "graphql", "rust", "graphpg"]
cover_image: "/images/covers/postgresql-19-on-conflict-do-select-graphpg.png"
canonical_url: "https://mihai.ltd/blog/postgresql-19-on-conflict-do-select-graphpg/"
---

# Eliminating connectOrCreate Race Conditions With PostgreSQL 19 ON CONFLICT DO SELECT

Getting a row, or creating it when it doesn't exist yet, sounds simple until twenty requests ask for the same new tag at once. Teams usually handle it by querying first and catching the duplicate error in application code, or by adding a dummy `DO UPDATE` just to get the row back. In this article I show how `ON CONFLICT DO SELECT` ([INSERT docs](https://www.postgresql.org/docs/19/sql-insert.html)) solves it in one statement on PostgreSQL 19, what you can do on PostgreSQL 18, and how both work in [graphpg](https://graphpg.com/).

The dummy update does avoid the error, but it writes a new version of the row every time the row already exists. That means more WAL, `UPDATE` triggers that fire for nothing, dead tuples to clean up, and a role that needs `UPDATE` rights when it should only read and insert.

## Why looking first and inserting second fails

A common way to write this is one statement with two CTEs, where the first looks for the row and the second inserts it if nothing was found:

```sql
WITH _found AS (
  SELECT "id", "slug", "name"
  FROM "app"."tags"
  WHERE "slug" = $1::text
  LIMIT 1
),
_new AS (
  INSERT INTO "app"."tags" ("slug", "name")
  SELECT $2::text, $3::text
  WHERE NOT EXISTS (SELECT 1 FROM _found)
  RETURNING "id", "slug", "name"
)
SELECT * FROM _found
UNION ALL
SELECT * FROM _new;
```

It looks atomic because it is a single statement, however a statement can't see rows that another session hasn't committed yet. Two requests can both look for `slug-x`, both find nothing and both insert, and the slower one fails with `23505 unique_violation`.

Before version 1.4, graphpg generated this query for `connectOrCreate`. In our [benchmark](https://graphpg.com/docs/postgresql-19), 2–8% of the requests that raced to create the same tag failed.

## How ON CONFLICT DO SELECT fixes it

PostgreSQL 19 lets you ask for the existing row directly in the `ON CONFLICT` clause:

```sql
INSERT INTO "app"."tags" AS _n ("slug", "name")
VALUES ($1::text, $2::text)
ON CONFLICT ("slug") DO SELECT
RETURNING _n."id", _n."slug", _n."name";
```

If another session is inserting the same slug, this one waits for it to commit and then returns that row. When the row already exists, PostgreSQL finds it through the unique index and doesn't write anything, so you don't get dead tuples and `UPDATE` triggers don't fire. In the same benchmark, none of the racing requests failed.

PRO Tip #1: Make sure the values you insert match the key you search by. If a caller asks for `where: { slug: "existing" }` but sets a different `slug` in `create`, the conflict is checked against the wrong value. In that case graphpg goes back to the two-CTE query.

## Lock the row only when you need to

`DO SELECT` can also lock the row it returns, for example with `DO SELECT FOR KEY SHARE`. That sounds like a good idea when you insert a child row right after, but any of the locking forms needs the `UPDATE` privilege, so a role with only `SELECT` and `INSERT` gets `permission denied`.

For a foreign key you can leave the lock out, as PostgreSQL takes it on its own when the child row is inserted. Plain `DO SELECT` is enough, and the role keeps the fewest rights it needs (principle of least privilege).

## What to do on PostgreSQL 18

You don't have to upgrade to get rid of the errors. Add `ON CONFLICT ("slug") DO NOTHING` to the insert in the two-CTE query. The request that loses the race then waits for the other one, and returns zero rows instead of an error. Run the statement once more and it finds the committed row.

This works under `READ COMMITTED`, which is the default, because the second run gets a new snapshot. Under `REPEATABLE READ` or `SERIALIZABLE`, PostgreSQL raises `40001` and you have to retry the full transaction.

graphpg does this for you since version 1.4. It checks the server version at startup, uses `DO SELECT` on PostgreSQL 19 and the retry on 18, so you can use the same binary for both.

## Using it from GraphQL and REST

On PostgreSQL 19 you also get `SELECT` as a conflict action for bulk upserts, which returns the new and the existing rows without changing the existing ones:

```graphql
mutation {
  createTags(
    inputs: [
      { slug: "existing", label: "AttemptedOverwrite" }
      { slug: "pg19-new", label: "NewTag" }
    ]
    onConflict: { key: SLUG, action: SELECT }
  ) {
    tags {
      slug
      label
    }
  }
}
```

In REST the same thing is `PUT /rest/<table>?conflict=<cols>&resolution=select`. Both options are missing from the generated schema on PostgreSQL 18, so a client can't call something the database doesn't support.

## Is it faster?

Not in our benchmark. With the same settings on both servers, the differences between PostgreSQL 18.6 and 19.0 were smaller than the differences between two runs on the same version. The reason to use `DO SELECT` is that the race is handled in one statement, and you can delete the retry code around it.

If you want to measure it yourself, the [benchmark suite](https://github.com/mihailtd/graphpg/tree/main/benchmarks/pg19) is in the repository. Set `jit` to the same value on both servers first. It's on by default in PostgreSQL 18 and off in 19, which can make the upgrade look better than it is.

## Key takeaways

- Looking for a row and then inserting it can fail when two requests do it at the same time. Solution: use `ON CONFLICT (<key>) DO SELECT RETURNING ...` on PostgreSQL 19.
- A dummy `DO UPDATE` writes to the table even when nothing changes. Solution: `DO SELECT`, or `DO NOTHING` with one retry on PostgreSQL 18.
- Adding `FOR KEY SHARE` means the role also needs `UPDATE` rights. Solution: use plain `DO SELECT` and let the foreign key take the lock.

The details are in the [graphpg PostgreSQL 19 guide](https://graphpg.com/docs/postgresql-19). If you are planning an upgrade, I also do [software architecture audits](https://innovi.pro/services/software-architecture-audit).
