---
title: Confirm Dialog examples run on Inkline
description: The Confirm Dialog page's examples and anatomy now show Inkline's Confirm Dialog, built to follow this standard, in the framework you pick.
date: 2026-12-29T03:39:00Z
category: Components
link:
  label: Read the Confirm Dialog page
  to: /docs/components/confirm-dialog
---

The examples and the anatomy on the Confirm Dialog page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Confirm Dialog from [Inkline](https://inkline.io), as the Dialog's and the Toast's do. You see the component in the same framework as its code.

## Improved

- Each example on the Confirm Dialog's UI and UX pages shows Inkline's Confirm Dialog in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy has the same seven parts as before.
- With Astro picked, the examples show their buttons and a closed dialog, since Inkline's Astro preview runs no client code. The page that asks looks the same in every framework.
- The pages say where Inkline's Confirm Dialog differs: its variables, its types and its markup, with a `<div>` around the `<dialog>`.
