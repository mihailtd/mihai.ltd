---
title: "How to Run Background Jobs With PostgreSQL Instead of Redis"
description: "Use graphpg-worker to queue emails, cleanup and scheduled jobs inside your PostgreSQL transactions, with retries, debouncing, pausing and a replayable dead-letter queue."
date: "2026-12-28"
type: "blog_post"
tags: ["postgres", "background-jobs", "rust", "webhooks", "graphpg"]
cover_image: "/images/covers/postgresql-background-jobs-graphpg-worker.png"
canonical_url: "https://mihai.ltd/blog/postgresql-background-jobs-graphpg-worker/"
---

# How to Run Background Jobs With PostgreSQL Instead of Redis

Most applications have work that should happen after the response is sent, like a confirmation email or a nightly cleanup. The usual way to handle it is a queue on Redis or RabbitMQ, which works well, but it means running another service, and your data and your jobs now live in two systems that can disagree. In this article I show how to keep the queue in PostgreSQL with `graphpg-worker`, a small Rust binary that ships with [graphpg](https://graphpg.com/) since version 1.6.

You don't have to use the graphpg API server for this. The worker only needs a PostgreSQL database, so it can sit next to an application written in any language that can run SQL.

## Why a separate queue can disagree with your database

Let's say a customer places an order. Your code inserts the order, then adds a "send confirmation" job to Redis. If the job is added before the transaction commits and the transaction then rolls back, the customer gets an email about an order that doesn't exist. If you add it after the commit and the process crashes in between, the order exists but the email is never sent.

The usual solution is the transactional outbox: write the job to a table in the same transaction as the order, and have something else deliver it. `graphpg-worker` gives you that table together with the process that reads it.

![An order and its job are saved in one PostgreSQL transaction, then graphpg-worker picks up the job and calls your endpoint or runs a SQL function](/images/blog/graphpg-worker-flow.png)

## Step 1: configure the worker

The worker reads one YAML file. A queue decides how many jobs run at once and how they are retried, and a target says what a job does. A target is either an HTTP endpoint in your application or a SQL statement.

```yaml
# graphpg-worker.yaml
worker:
  queues:
    emails:
      concurrency: 8
      timeout: 15s
      retry:
        max_attempts: 3
        backoff: 1s
    maintenance:
      concurrency: 1
  targets:
    order_confirmation:
      kind: http
      queue: emails
      url: ${APP_URL}/jobs/order-confirmation
      secret: ${WORKER_WEBHOOK_SECRET}
    expire_orders:
      kind: sql
      queue: maintenance
      role: shop_jobs
      statement: "SELECT shop.expire_unpaid_orders()"
      statement_timeout: 10s
```

Give it a login role of its own. It creates its schemas on the first start, so the role needs `CREATE` on the database, and it also has to be a member of any role a SQL target runs as:

```sql
CREATE ROLE background_worker LOGIN PASSWORD '...';
GRANT CREATE ON DATABASE app TO background_worker;
GRANT shop_jobs TO background_worker;
```

Then start the container:

```bash
docker run --rm \
  -e DATABASE_URL -e APP_URL -e WORKER_WEBHOOK_SECRET \
  -v "$PWD/graphpg-worker.yaml:/app/graphpg-worker.yaml:ro" \
  ghcr.io/mihailtd/graphpg-worker:1
```

## Step 2: add the job in the same transaction

Jobs are added with a SQL function, `graphpg_worker.enqueue()`. You can call it from your application code, right after the insert and on the same connection, or from a trigger if you want the job created wherever the order comes from:

```sql
CREATE FUNCTION shop.queue_confirmation() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM graphpg_worker.enqueue(
    p_queue           => 'emails',
    p_target          => 'order_confirmation',
    p_payload         => jsonb_build_object('order_id', NEW.id),
    p_idempotency_key => 'confirm:' || NEW.id
  );
  RETURN NEW;
END $$;

CREATE TRIGGER queue_confirmation
AFTER INSERT ON shop.orders
FOR EACH ROW EXECUTE FUNCTION shop.queue_confirmation();
```

The role your application connects with usually can't write to the queue tables, and it's better to keep it that way. With `SECURITY DEFINER` the function runs with the rights of its owner, so the owner has to be a role that can write to the queue.

If the order is rolled back, the job disappears with it. Once it's committed, your endpoint receives this:

```json
{
  "id": "01MAYE3VXCVX6CW3Z015T0T1YR",
  "queue": "emails",
  "target": "order_confirmation",
  "attempt": 1,
  "payload": { "order_id": 2 }
}
```

The request is signed following the [Standard Webhooks](https://www.standardwebhooks.com/) format, so your endpoint can check that it came from your worker and wasn't sent by someone who found the URL.

PRO Tip #1: Make the endpoint safe to call twice. If it sends the email and then the connection drops, the worker has to assume it failed and will try again. The `id` stays the same on every attempt, so you can store it and skip the ones you already handled.

## Step 3: handle failures, retries and replays

When the endpoint returns a 5xx, a 408 or a 429, the worker waits and tries again, and the wait doubles each time. Other 4xx responses are not retried by default, as sending the same bad request again rarely helps. After the last attempt the job is marked `Killed` and stays in the table with the error, which is your dead-letter queue.

Once the problem is fixed, you can send one job again or a whole queue:

```sql
SELECT graphpg_worker.replay('01MAYE45T5X6H376JKYDBMZQC8');
SELECT graphpg_worker.replay_queue('emails', 100);
```

## Debounce, delay and cancel jobs

Jobs can run later by setting `p_run_at`, and the idempotency key lets you change them until then. For example, if a user edits their profile five times in a minute, you probably want to update the search index once, after the last edit:

```sql
SELECT graphpg_worker.enqueue(
  p_queue           => 'search',
  p_target          => 'reindex_profile',
  p_payload         => jsonb_build_object('user_id', 42),
  p_run_at          => now() + interval '30 seconds',
  p_idempotency_key => 'reindex:42',
  p_job_key_mode    => 'replace'
);
```

With `replace`, each call overwrites the waiting job and moves its time forward (debouncing). The default, `dedupe`, keeps the first job and ignores the rest, and `preserve_run_at` updates the payload but keeps the original time, which fits a daily digest.

An appointment reminder works the same way: `graphpg_worker.reschedule()` moves it when the appointment moves, and `graphpg_worker.cancel()` stops it when the appointment is cancelled. Both are part of your transaction too.

## Run scheduled jobs without a separate cron

Schedules go in the same YAML file, under `worker`:

```yaml
schedules:
  expire_orders_hourly:
    cron: "0 * * * *"
    timezone: Europe/Bucharest
    target: expire_orders
    catch_up: latest
```

`catch_up` decides what happens when the worker was down at the scheduled time. With `latest`, a worker that missed five hourly runs does the job once when it's back, instead of five times, which is usually what you want for a cleanup job. If a missed run should simply be skipped, use `none`.

## Pause one customer without stopping the queue

Jobs can carry flags, for example `p_flags => ARRAY['tenant:42']`. If that customer's integration starts failing, you can pause only their jobs:

```sql
SELECT graphpg_worker.pause_flag('tenant:42', 'their API is down');
SELECT graphpg_worker.resume_flag('tenant:42');
```

The paused jobs wait without using up their retries, while everyone else's keep running. You can also pause a target or a full queue. A pause set from SQL can take about two seconds to be noticed, so a job added right after it may still go out.

## When is this the right choice?

If you only need a webhook when a row changes, graphpg already has [event triggers](https://graphpg.com/docs/events) built in and you don't need the worker. If you use graphpg only for its API and your jobs are already happy in BullMQ or Celery, moving them just to remove Redis is probably not worth it.

The worker makes sense when a job must match the data it belongs to, or when you would add Redis only for the queue. Keep in mind that jobs now use the same database as your application, so a busy queue adds load there. I haven't benchmarked it, so test with your own volume before you move something large.

The worker also comes with a dashboard where you can look through queues and jobs. It's on in dev mode and off in production until you set up authentication for it. The [worker guide](https://graphpg.com/docs/worker) covers that, along with metrics and rate limits.

## Key takeaways

- Adding a job to a separate queue next to a database write can leave the two out of sync. Solution: save the job in the same transaction (transactional outbox).
- A retry can deliver the same job twice. Solution: store the job ID and make the endpoint idempotent.

The code is on [GitHub](https://github.com/mihailtd/graphpg). If you are deciding between a queue and your database, I also do [software architecture audits](https://innovi.pro/services/software-architecture-audit).
