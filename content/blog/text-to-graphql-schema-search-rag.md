---
title: "How to Build a Text-to-GraphQL Agent With Schema Search"
description: "Our GraphQL schema is about 350,000 tokens, too much for a prompt. How BM25 schema search, read-only execution and useful errors let an AI agent answer questions from PostgreSQL."
date: "2026-12-28"
type: "blog_post"
tags: ["graphql", "rag", "ai-agents", "postgres", "mcp", "graphpg"]
cover_image: "/images/covers/text-to-graphql-schema-search-rag.png"
canonical_url: "https://mihai.ltd/blog/text-to-graphql-schema-search-rag"
---

# How to Build a Text-to-GraphQL Agent With Schema Search

Text-to-GraphQL means that a person asks a question in their own words, and an AI agent writes the query that answers it. To do that, the model has to know which fields and filters exist, and the usual shortcut is to put the full GraphQL schema in the prompt. This works for a small API, but a schema grows quickly. The one behind [Innovi Care](https://innovi.care), a healthcare platform, has 389 query fields and over a thousand types, which is roughly 350k tokens before anyone asks a question.

In this article we give the agent a search over the schema instead. It looks up the fields it needs, writes a query, and uses the error message to fix it if something is wrong. The API is generated from PostgreSQL by [GraphPG](https://graphpg.com), which includes the search, but the same pattern works for any GraphQL API.

## Retrieve the schema, not the data

Most RAG (retrieval-augmented generation) setups split documents into chunks, embed them, and put the closest ones into the prompt. That works well for text, but a medical record is mostly structured data, and "which results are waiting for review?" needs a filter and a count. Retrieving paragraphs that look similar won't give you either of them.

![The agent searches the schema for matching fields, runs a read-only query and fixes it from the error, and PostgreSQL returns only the rows this person may see](/images/blog/schema-search-flow.png)

So what we retrieve is the part of the schema that describes the data. The model then writes the query, and the database gives the exact answer. The model gets two tools:

- `search_schema` takes a few keywords and returns the matching query fields.
- `execute_query` runs a read-only GraphQL query.

Both come with GraphPG's built-in MCP server. I described how to turn it on, and how the access token decides what an agent may read, in [safe access to PostgreSQL with MCP](/blog/postgresql-mcp-server-ai-agents/). Here I look at why the search works.

## What one search result contains

Each query field is one document in the index. Its text includes the field name, the arguments, the types it refers to and the comments from the database. What comes back is a self-contained piece of schema. Shortened, a search for "immunization" gives something like this:

```graphql
type Query {
  immunizationsConnection(
    first: Int
    filter: ImmunizationFilter
    orderBy: [ImmunizationOrderBy!]
  ): ImmunizationConnection!
}
input ImmunizationFilter {
  patientId: UUIDFilter
  status: StringFilter
  occurrenceDateTime: DatetimeFilter
}
type Immunization {
  patientId: UUID!
  occurrenceDateTime: Datetime
}
```

The field, its filter and its return type arrive together, which is the main difference from cutting a schema file into equal chunks. A chunk that holds the type without its filter leaves the model guessing at the filter's name. Each result also has a size limit, so one large type can't fill the context.

## Why keyword search is enough here

The index uses BM25, a ranking method from classic text search, and it lives in memory. You don't need an embedding model or a vector table. Field names score extra: a search for `appointments` puts the field with that exact name first.

This works for two reasons:

- **A schema is made of names.** They are short, consistent and chosen by you. `immunizationsConnection` is a better search target than a paragraph about vaccines.
- **The model translates.** The person says "tetanus shot", in English or Romanian, and the model searches for `immunization vaccine`. It does the part that embeddings usually do.

It has limits too. If your tables are called `tbl_047`, keywords won't help, and neither will much else. On larger graphs, many types share the same field names, and graphql.org describes [an embedding model for schema search](https://graphql.org/blog/2026-06-19-graphql-embedding-model-for-agents/) for that case. I haven't needed it at 389 query fields.

PRO Tip #1: Write comments on your tables and columns. They end up in the GraphQL descriptions, so they are part of what the agent searches. This is probably the cheapest prompt engineering you can do.

## Why GraphQL and not SQL

Models write SQL well, so this is a fair question. What GraphQL adds is a check before anything runs:

- **A wrong query fails early.** A field that doesn't exist is refused by validation, with a message that names the field. The database never sees it.
- **The endpoint is read-only.** A mutation is refused, whatever the model writes.
- **Size is limited up front.** Page size, depth and cost are checked on the plan.

It also returns nested data in one request, such as a patient with their medicines and latest results. In SQL the model would have to get the joins right.

## How the agent recovers from a wrong query

The first query is sometimes wrong. The instructions the server sends to the model say what to do about it: read the error, search the schema again if needed, fix the query and retry. In the app, a failed call returns a hint along with the error:

```ts
return {
  ok: false,
  error: message,
  hint: "Check parameter formats (UUIDs, YYYY-MM-DD dates) or call search_schema and retry.",
};
```

Large answers need care as well. I cut long texts at 600 characters and lists at 60 items, and tell the model the real count. When the whole answer is still too long, it gets a preview and the advice to narrow the filters. Without the count, the model can't tell that 60 appointments were really 212.

## The database decides who sees what

The query runs with the access token of the person who asked. PostgreSQL's Row-Level Security filters the rows, so a doctor sees the patients in their care, and a patient sees their own record and those of the people they look after. Doctors and patients use the same two tools, and the token is the only difference.

One case still needs an instruction. A parent who manages a child's record may read both, so the permissions allow a query that mixes them. We tell the model which profile is open and to filter by it. That is a rule for the model to follow, and weaker than one the database enforces. If a mix-up like that would be serious in your app, put the open profile into the token or the session and let the policy filter by it.

## What I would check before you build this

- **Collect real questions first.** Write down 20 of them with the right answers, and run them again after each change to the prompt or the model.
- **Watch the "nothing found" answers.** A wrong filter returns an empty list, which looks the same as a real "no". Ours is told to say that it found nothing and never to fill the gap, however it still can't tell a bad filter from an empty record.
- **Give frequent questions their own function.** A SQL function marked as a tool is faster than a search followed by a query, and the answer is consistent.

## Key takeaways

- A large schema doesn't fit in a prompt. Solution: index each query field with its filters and types, and let the model search.
- Similar text is a poor answer to "how many" and "when". Solution: retrieve the schema, then query the data.
- The model will get some queries wrong. Solution: validate before running, and return errors it can act on.

The search settings are in the [GraphPG guide for AI agents](https://graphpg.com/docs/ai-agents). The same assistant can also use the page for you, which I explain in [generic WebMCP page tools](/blog/webmcp-generic-page-tools-react-agent/). For the architecture, read [one assistant for two portals](https://innovi.pro/blog/one-ai-assistant-two-portals-database-permissions) on Innovi Pro.
