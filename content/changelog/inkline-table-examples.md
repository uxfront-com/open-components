---
title: The Table's examples run on Inkline
description: The Table page's examples and anatomy now show Inkline's Table, a real component built to follow this standard, in the framework you pick.
date: 2026-12-24T11:40:00Z
category: Components
link:
  label: Read the Table page
  to: /docs/components/table
---

The examples and the anatomy on the Table page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Table from [Inkline](https://inkline.io), as the Tabs' and the Alert's do. You see the component in the same framework as its code.

## Improved

- Each example on the Table's UI, UX and DX pages shows Inkline's Table in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws an Inkline Table with the same seven parts as before, and adds the focus ring as the eighth.
- With Astro picked, the examples don't sort, count or load again, since Inkline's Astro preview runs no client code. The menu in each row still opens.
- The pages say where Inkline's Table differs: the `color` and `variant` it adds, its variables and its checkboxes' markup.
- The DOM contract says what a header looks like when it's sorted without a button, and what the script writes on the region.
