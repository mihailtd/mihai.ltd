---
title: "Read-Your-Writes on PostgreSQL 19 Standbys With WAIT FOR LSN"
description: "Why checking a replica once sends too many reads back to the primary, how WAIT FOR LSN in PostgreSQL 19 fixes it, and how to use it in graphpg or your own service."
date: "2026-12-28"
type: "blog_post"
tags: ["postgres", "postgresql19", "replication", "rust", "graphpg"]
cover_image: "/images/covers/postgresql-19-wait-for-lsn-read-replicas.png"
canonical_url: "https://mihai.ltd/blog/postgresql-19-wait-for-lsn-read-replicas/"
---

# Read-Your-Writes on PostgreSQL 19 Standbys With WAIT FOR LSN

Sending reads to a PostgreSQL replica looks easy until a user updates their profile, refreshes the page and sees the old name. Teams usually handle this by sending the user to the primary for a while after a write, or by checking once if the replica has caught up and using the primary if it hasn't. In this article I show how to replace that check with [`WAIT FOR LSN`](https://www.postgresql.org/docs/19/sql-wait.html) in PostgreSQL 19, and how to turn it on in [graphpg](https://graphpg.com/).

## Why checking once sends too many reads to the primary

Every write in PostgreSQL has a position in the write-ahead log, called the Log Sequence Number (LSN). If the client remembers the LSN of its last write, you can ask the replica whether it has replayed that far:

```sql
SELECT coalesce(pg_last_wal_replay_lsn() >= $1::text::pg_lsn, false);
```

The problem is that a replica is often just a few milliseconds behind, so right after a write this usually returns `false` and the read goes to the primary. You could repeat the check in a loop, but then each waiting request keeps sending queries to the replica.

## How WAIT FOR LSN works

With PostgreSQL 19 the replica can do the waiting. You send the position and a timeout, and the command returns as soon as the replica has caught up or the time runs out:

```sql
WAIT FOR LSN '0/0306EE20' WITH (
  MODE 'standby_replay',
  TIMEOUT '50ms',
  NO_THROW
);
```

`standby_replay` waits until the change is visible to queries, which is what you need here. The other modes wait for the WAL to be written or flushed to disk.

With `NO_THROW` you get a status back instead of an error: `success`, `timeout`, or `not in recovery` when the server was promoted and isn't a replica anymore. Your code can read the status and send the query to the primary when it isn't `success`.

PRO Tip #1: Keep the timeout short, around `20ms` to `100ms`. Each waiting request holds a connection, so a long timeout can use up the pool when a replica falls behind.

## Turn it on in graphpg

Set how long a request is allowed to wait in `graphpg.yaml` ([configuration](https://graphpg.com/docs/configuration)):

```yaml
database:
  replica_wait_timeout: 50ms
```

When a request comes in with the `X-Min-WAL-Position` header, graphpg waits on the replica for up to 50 ms. If the replica catches up, the read runs there, otherwise it goes to the primary and the client doesn't see an error.

During a rolling upgrade some replicas can still be on PostgreSQL 18. graphpg checks the version of each one, so those keep the old check and the PostgreSQL 19 ones wait.

## Use it in your own service

You can build the same thing in Go, Node.js or Rust, and a few things are worth knowing before you start:

- Check that the LSN looks like `<hex>/<hex>` before you use it. It goes into the statement as text, and it comes from the client, so skipping this can lead to SQL injection.
- Check the server version for each replica, and keep the old check for the ones on PostgreSQL 18.
- If you use PgBouncer in transaction mode, put the wait and the query in the same `BEGIN READ ONLY ... COMMIT` block, otherwise they can run on different connections. Put `WAIT FOR LSN` first, because under `REPEATABLE READ` it can't run after another query.

## How long should you wait?

It depends on your network and on how fast your replicas replay changes. I tested the configuration, the LSN validation and the fallback to the primary on a single PostgreSQL 19.0 server, not on a real cluster with lag, so I can't tell you how many reads will stay on the replica.

Try `25ms`, `50ms` and `100ms` with your own traffic, and compare how many reads still end up on the primary.

## Key takeaways

- Checking the replica only once sends reads to the primary even when it's a few milliseconds behind. Solution: use `WAIT FOR LSN` with a short timeout.
- A slow replica or a failover shouldn't turn into an error for the user. Solution: use `NO_THROW` and send the query to the primary when the status isn't `success` (graceful degradation).
- During an upgrade your replicas can be on different versions. Solution: check the version of each replica instead of once per cluster.

The details are in the [graphpg PostgreSQL 19 guide](https://graphpg.com/docs/postgresql-19). If you are working on replica routing or failover, I also do [software architecture audits](https://innovi.pro/services/software-architecture-audit).
