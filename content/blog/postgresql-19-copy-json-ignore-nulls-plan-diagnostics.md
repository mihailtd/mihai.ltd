---
title: "Three PostgreSQL 19 Features That Simplify API Backends and Analytics"
description: "A practical guide to three PostgreSQL 19 features: JSON exports with COPY, filling gaps with IGNORE NULLS, and finding queries stuck on a slow generic plan."
date: "2026-12-28"
type: "blog_post"
tags: ["postgres", "postgresql19", "sql", "rust", "graphpg"]
cover_image: "/images/covers/postgresql-19-copy-json-ignore-nulls-plan-diagnostics.png"
canonical_url: "https://mihai.ltd/blog/postgresql-19-copy-json-ignore-nulls-plan-diagnostics/"
---

# Three PostgreSQL 19 Features That Simplify API Backends and Analytics

API servers often contain code for things the database could do on its own, like turning rows into JSON, filling gaps in sensor data, or working out why a query suddenly became slow. Teams usually solve these with loops in the application, complicated window queries and a bit of guessing. In this article I go through three additions in PostgreSQL 19 that replace that code, with plain SQL you can use anywhere, and show where [graphpg](https://graphpg.com/) uses them.

## 1. Export JSON directly with COPY

To stream a large export as JSON, an API usually reads the rows in batches, parses them and writes them out again. In PostgreSQL 19, [`COPY`](https://www.postgresql.org/docs/19/sql-copy.html) can do it for you, either as one JSON object per line (NDJSON) or as a single array:

```sql
-- One JSON object per line
COPY (
  SELECT "id", "code", "payload"
  FROM "app"."export_items"
  WHERE "id" >= 1
  ORDER BY "id"
) TO STDOUT (FORMAT json);

-- A single JSON array
COPY (
  SELECT "id", "code", "payload"
  FROM "app"."export_items"
  WHERE "id" >= 1
  ORDER BY "id"
) TO STDOUT (FORMAT json, FORCE_ARRAY);
```

Be careful with user input here. `COPY` doesn't accept bind parameters (`$1`, `$2`), so a filter that comes from the user has to be written into the statement, and that can lead to SQL injection if it isn't quoted correctly. If you can, use `COPY` only for exports with fixed filters. graphpg quotes the values for you ([source](https://github.com/mihailtd/graphpg/blob/main/crates/graphpg/src/compiler/sql.rs)).

On PostgreSQL 18 you can get most of the benefit by selecting the JSON as text (`::text`) and passing it to the response as it is, so the application doesn't have to parse every row.

Don't expect a big speed-up from this one. In our [benchmark](https://github.com/mihailtd/graphpg/tree/main/benchmarks/pg19) the export ran at about the same speed on both versions, because most of the time goes into reading and formatting the rows. What you gain is less code in the API.

## 2. Fill gaps with IGNORE NULLS

Sensor readings and event logs often have empty values between measurements. For example, a patient's weight is recorded once, and the next few entries only contain notes. To show the last known weight on every row, you used to need a subquery for each row or a trick with groups.

PostgreSQL 19 adds `IGNORE NULLS` to the [window functions](https://www.postgresql.org/docs/19/functions-window.html) `lag`, `lead`, `first_value`, `last_value` and `nth_value`:

```sql
SELECT
  grp,
  seq,
  val,
  last_value(val) IGNORE NULLS OVER (
    PARTITION BY grp
    ORDER BY seq
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS carried_forward,
  lag(val, 1) IGNORE NULLS OVER (
    PARTITION BY grp
    ORDER BY seq
  ) AS previous_reading
FROM "app"."readings"
ORDER BY grp, seq;
```

`carried_forward` is the last known value including the current row, and `previous_reading` is the last one before it.

PRO Tip #1: Write the `ROWS BETWEEN ...` part yourself. The default uses `RANGE`, which treats rows with the same `ORDER BY` value as one, so a row can pick up a value from a later row with the same timestamp.

In graphpg these are available in GraphQL and REST with an `ignoreNulls` option when the database is on PostgreSQL 19.

## 3. Find out why a query became slow

PostgreSQL can plan a prepared statement again for each set of values (a custom plan) or reuse one plan for all of them (a generic plan). After five runs it may switch to the generic one, which is usually fine, but it can be slow when one customer has far more rows than the others.

Until now this was hard to notice. In PostgreSQL 19, [`pg_stat_statements`](https://www.postgresql.org/docs/19/pgstatstatements.html) counts both kinds:

```sql
SELECT query, calls, generic_plan_calls, custom_plan_calls, mean_exec_time
FROM pg_stat_statements
WHERE generic_plan_calls > 0
ORDER BY mean_exec_time DESC
LIMIT 20;
```

A slow query that runs mostly on generic plans is a good candidate. Compare it with a custom plan before you add an index. If you upgraded an existing database, run `ALTER EXTENSION pg_stat_statements UPDATE` first to get the new columns.

Two more additions help from here:

- [`EXPLAIN (ANALYZE, IO)`](https://www.postgresql.org/docs/19/sql-explain.html) adds details about reads from disk to the plan, such as how far ahead PostgreSQL was prefetching.
- [`pg_stash_advice`](https://www.postgresql.org/docs/19/pgstashadvice.html) lets you attach plan advice to a query ID, so you can fix the plan without changing the application.

If you use graphpg, `graphpg advise --statements` lists the slow operations that are stuck on generic plans.

## Key takeaways

- Parsing every row in the API just to export it as JSON is extra work. Solution: use `COPY ... (FORMAT json)` on PostgreSQL 19, or select the JSON as text on 18.
- Filling gaps with subqueries is hard to read and can be slow. Solution: `IGNORE NULLS` with an explicit `ROWS` frame.
- A query can become slow because PostgreSQL switched to a generic plan. Solution: check `generic_plan_calls` in `pg_stat_statements` before you add an index.

The rest of the changes are in the [graphpg PostgreSQL 19 guide](https://graphpg.com/docs/postgresql-19). If you are planning an upgrade, I also do [software architecture audits](https://innovi.pro/services/software-architecture-audit).
