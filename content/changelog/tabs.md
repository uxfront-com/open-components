---
title: The Tabs
description: A new component page, on tabs that open before the script runs, have a link for every panel and keep what people typed.
date: 2026-12-22T16:30:00Z
category: Components
link:
  label: Read the Tabs page
  to: /docs/components/tabs
---

Tabs split one page into panels and show one at a time, like an account's Profile and Billing. They often go wrong where nobody looks: arrow keys that do nothing, a form that forgets what people typed, a page that's empty until its script loads. The Tabs page walks you through building them the right way, and says when navigation or an accordion fits better.

## New

- Each tab is a link to its panel. It opens before the script runs, and people can copy it, share it or open it in a new browser tab.
- The list is one tab stop. The arrow keys, `Home` and `End` move between tabs, follow the reading direction and reach disabled tabs too.
- A tab opens as the arrows reach it, or waits for `Enter` or `Space` with `activation="manual"`, for panels that load.
- Closed panels stay in the page, so they keep what people typed. The browser's find in page looks inside them where it supports `hidden="until-found"`.
- Tabs wrap when they don't fit, and vertical tabs move above their panel, so nothing scrolls sideways on a phone.
- It comes with 52 rules, its own contract, live examples, a playground and a tested reference implementation.

## Improved

- The prompts for a component that has no page yet, on the Roadmap and in the agent plugin, now use the Slider as their example.
