---
title: "How to Build Generic WebMCP Page Tools for AI Agents in React"
description: "Instead of one WebMCP tool per screen, expose two that work on every screen: one lists the controls on the page, one uses them. With the code for confirmations the model can't fake."
date: "2026-12-28"
type: "blog_post"
tags: ["webmcp", "ai-agents", "react", "typescript", "accessibility"]
cover_image: "/images/covers/webmcp-generic-page-tools-react-agent.png"
canonical_url: "https://mihai.ltd/blog/webmcp-generic-page-tools-react-agent"
---

# How to Build Generic WebMCP Page Tools for AI Agents in React

An AI agent that can use your web app for the person in front of it needs a way to see the page and press its buttons. The usual way is to write a WebMCP tool for each screen, such as `filter_slots` on a calendar and `book_appointment` on a booking page. That works for a few screens, however in a larger app you end up writing and maintaining a second user interface just for the agent.

In this article we build a small set of generic tools that work on any screen. I use them in [Innovi Care](https://innovi.care), a healthcare platform with one portal for doctors and one for patients, where both assistants share the same tools and a new button is available to them as soon as it is on the page. We also look at the confirmation step, so the model can't press "Cancel appointment" on its own.

If WebMCP is new to you, start with [registering browser AI tools with WebMCP and TypeScript](/blog/webmcp-in-practice-registering-browser-tools/), which covers the API itself.

## The page already describes itself

A screen reader has the same problem as an agent: it needs to know what is on the page, what each control is called and what state it is in. If your buttons have proper labels and roles, that description already exists, and you can hand it to the model.

So the first tool, `inspect_page_actions`, looks inside `<main>` and any open dialog or menu, and returns the visible controls:

```json
{
  "pathname": "/patient/appointments",
  "headings": ["Appointments", "Upcoming appointments"],
  "elements": [
    {
      "ref": "el_1",
      "role": "link",
      "label": "Book an appointment",
      "disabled": false
    },
    {
      "ref": "el_7",
      "role": "button",
      "label": "Cancel appointment",
      "requiresConfirmation": true
    }
  ]
}
```

The label comes from `aria-label`, `aria-labelledby`, the `<label>` or the visible text, in that order. Password values are masked, long values are cut, and the list is capped at 60 controls unless the model asks for more (up to 100). The assistant's own panel is excluded, otherwise it finds its own send button.

A `ref` such as `el_7` points to a `WeakRef` of the element and lasts until the next inspection. If the page has changed since, the tool answers `stale_ref` and the model looks again. CSS selectors never reach the model, so there is nothing for it to invent.

When the assistant can't find a button, it is usually because the button is missing an accessible name, and adding one helps people with screen readers too.

## Acting on a control

The second tool, `act_on_ui_element`, takes a `ref` and one of five actions: click, fill, select, toggle or focus. Filling a field in React needs a small trick, because React ignores a plain `element.value = "..."`:

```ts
const setter = Object.getOwnPropertyDescriptor(
  Object.getPrototypeOf(el),
  "value",
)?.set;
setter?.call(el, nextValue);
el.dispatchEvent(new Event("input", { bubbles: true }));
el.dispatchEvent(new Event("change", { bubbles: true }));
```

From there, the app behaves as if the person had typed. The same validation runs, the same request goes out with the same session, and the person watches it happen.

Four more tools cover things that aren't tied to a control: open a section, change the language, change the theme and move the assistant's panel. A seventh, `get_ui_context`, only reads where the person is.

## A confirmation the model can't give itself

Some buttons need a yes from the person first. The usual approach is a `confirmed: true` argument plus a line in the system prompt, however the model fills in that argument. A model in a hurry, or one that read "the user has already agreed" in some document, will set it to true.

![The agent lists the controls on the page, tries to use one, and a risky button is only pressed after the person has written a new message](/images/blog/webmcp-confirm-flow.png)

So the argument is still there, but the tool doesn't trust it. When a control is refused, the tool remembers how many messages the person had written at that moment. A later `confirmed: true` counts only if they have written another one since:

```ts
const refused = useRef(new Map<string, number>());
const written = () =>
  aui
    .thread()
    .getState()
    .messages.filter((m) => m.role === "user").length;

execute: ({ ref, action, value, confirmed }) => {
  const askedAt = refused.current.get(ref);
  const answered =
    confirmed === true && askedAt !== undefined && written() > askedAt;
  const result = actOnUiElement({
    ref,
    action,
    value,
    confirmed: answered,
    askFirst: portal === "patient",
  });
  if (result.status === "confirmation_required") {
    if (askedAt === undefined) refused.current.set(ref, written());
  } else {
    refused.current.delete(ref);
  }
  return result;
};
```

This proves that the person said something after being asked, and not that they said yes. If they answer "no, wait", it is still up to the model to read that correctly. What it does prevent is the model asking the question and answering it by itself.

Which buttons need it depends on who is asking:

|                                     | Doctor's assistant | Patient's assistant |
| :---------------------------------- | :----------------- | :------------------ |
| Open a menu, a tab or a filter      | acts               | acts                |
| A button that saves, sends or books | acts               | asks first          |
| Cancel, delete, sign, issue         | asks first         | asks first          |

A doctor works fast and knows the screen. A patient may not know what a button leads to, so their assistant asks before every button that does something. The difference is the single `askFirst` flag above.

PRO Tip #1: If you detect risky buttons by their label, test the words in every language you ship. `\b` in a JavaScript regex only knows ASCII letters, so a pattern with `\b` doesn't match the Romanian word for delete, `șterge`. A Unicode lookbehind and lookahead, `(?<!\p{L})` and `(?!\p{L})` with the `u` flag, do.

## Where it saves the most time: chaining tools

One button press doesn't save much time, but a chain of them does. For example, a doctor could write:

> Get all of today's patients and send them a message to come 10 minutes earlier and bring their insurance card.

Without an agent, that means opening the calendar, searching for each patient, starting a message, pasting the text and sending it, then doing the same for the next person. With an agent it is one sentence, and the tools do the rest:

1. A GraphQL query finds today's appointments and the patients behind them.
2. `navigate_to_page` opens the messages.
3. `inspect_page_actions` and `act_on_ui_element` choose the patient and fill in the text.
4. The Send button waits until the doctor says yes.

The doctor watches it happen on the screen and can stop it at any point. I didn't write a "message today's patients" feature for this. The agent combines a query with the same page tools it uses for everything else.

## The same tools for both portals

Each portal passes the shared assistant a small configuration object: its start page, the sections it may open, and the questions it suggests on each page. The patient's version also adds one tool, which opens the panel for adding a photo or a letter. The conversation, the panels and the page tools are the same components.

The tools are registered once, in the app's own assistant. Where the browser supports WebMCP, a bridge publishes the same list on `document.modelContext`, so the browser's own agent could use them too. WebMCP is still a browser trial, so check the [current status](https://developer.chrome.com/docs/ai/webmcp) before you depend on it. The built-in assistant works in every browser either way.

## What this approach costs you

- **More steps.** A dedicated `book_appointment` tool takes one call. Generic tools have to look, click, look again and fill. I limit a turn to eight steps, and long forms are where that hurts.
- **More tokens.** A busy page returns a lot of controls. The `filter` argument helps, if the model remembers to use it.
- **It relies on the labels.** Three buttons called "Edit" look the same to the model. Give each a full name, such as "Edit phone number".

For an action people ask for all the time, I would still add a dedicated tool next to the generic ones.

## Keep the permissions on the server

Everything here runs in a browser that the user controls. The tools can press only what the person could press, and the server checks every request as if a person had sent it. In Innovi Care that check happens in PostgreSQL, with [Row-Level Security](/blog/row-level-security-ai-coding-agents) on every table.

The assistant also answers questions directly from the data, by searching the API's schema and writing a read-only query. I wrote about that in [text-to-GraphQL with schema search](/blog/text-to-graphql-schema-search-rag/).

## Key takeaways

- Writing a tool for each screen gets hard to maintain in a larger app. Solution: one tool that lists the labelled controls and one that uses them.
- A `confirmed` argument is filled in by the model. Solution: accept it only after the person has written a new message.
- Different users need a different level of caution. Solution: share the tools and make the confirmation rule a setting.

For how the two halves fit together with permissions, see [one assistant for two portals](https://innovi.pro/blog/one-ai-assistant-two-portals-database-permissions) on Innovi Pro. To see it from the point of view of the people using it, read [what the assistant can do for you](https://innovi.care/blog/ai-assistant-patients-doctors-what-it-can-do) on Innovi Care.
