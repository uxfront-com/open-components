---
title: Pagination examples run on Inkline
description: The Pagination page's examples and anatomy now show Inkline's Pagination, built to follow this standard, in the framework you pick.
date: 2026-12-24T13:10:00Z
category: Components
link:
  label: Read the Pagination page
  to: /docs/components/pagination
---

The examples and the anatomy on the Pagination page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Pagination from [Inkline](https://inkline.io), as the Link's and the Alert's do. You see the component in the same framework as its code.

## Improved

- Each example on the Pagination's UI and UX pages shows Inkline's Pagination in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Pagination's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws an Inkline Pagination with the same seven parts as before.
- With Astro picked, the examples stay on the page they start on, since Inkline's Astro preview runs no client code.
- The pages say where Inkline's Pagination looks different: its `solid` variant, its sizes, its disabled controls, and the variables it doesn't have.
- The DOM contract says which part Inkline adds inside each control.
