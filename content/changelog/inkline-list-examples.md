---
title: List examples run on Inkline
description: The List page's examples and anatomy now show Inkline's List, built to follow this standard, in the framework you pick.
date: 2026-12-29T14:45:00Z
category: Components
link:
  label: Read the List page
  to: /docs/components/list
---

The examples and the anatomy on the List page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the List from [Inkline](https://inkline.io), as the Card's and the Empty State's do. You see the component in the same framework as its code.

## Improved

- Each example on the List's UI, UX and AX pages shows Inkline's List in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy names a ninth part, the focus ring.
- With Astro picked, the links in the examples work and the buttons do nothing, since Inkline's Astro preview runs no client code.
- The pages say where Inkline's List differs: its colors, its text sizes, its types, its markup and the `item` slot of its headless version.
- The three tests on loading more and removing a row now bring their own pages, so you can copy `List.test.ts` and run it as it is.
- The UX page links to the [Chat Message](/docs/components/chat-message) for conversations.
