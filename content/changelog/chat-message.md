---
title: The Chat Message
description: A new component page, on a chat message that says who wrote it and announces a streamed reply when it starts and when it ends, never in pieces.
date: 2026-12-29T07:15:00Z
category: Components
link:
  label: Read the Chat Message page
  to: /docs/components/chat-message
---

A reply from an assistant grows many times a second, and in many chats a screen reader reads out every piece. Other chats say who's talking with a side and a color alone. The Chat Message page walks you through building a message that works for people and for assistants.

## New

- Every message has its author as text, in a heading, the reader's own messages too.
- A streamed reply is announced when it starts and when it ends. You pick whether people hear the whole message or only that it's finished.
- `status` says in words whether a message is waiting, being written, stopped or failed.
- The page has the code for a conversation around the messages, with Stop, "Try again" and where focus goes after it, in every framework.
- Long words wrap, and code and tables scroll in their own box, down to 320px.
- It comes with its own contract, live examples and a tested reference implementation. We haven't tried it with a screen reader yet.

## Improved

- The [Textarea](/docs/components/textarea), the [Drawer](/docs/components/drawer) and the [Avatar Group](/docs/components/avatar-group) say when to use a Chat Message, and link to it.
