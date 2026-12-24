---
title: The Field Group's examples run on Inkline
description: The Field Group page's examples and anatomy now show Inkline's Field Group, built to follow this standard, in the framework you pick.
date: 2026-12-24T13:40:00Z
category: Components
link:
  label: Read the Field Group page
  to: /docs/components/field-group
---

The examples and the anatomy on the Field Group page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Field Group from [Inkline](https://inkline.io), as the Toggle Group's and the OTP Input's do. You see the component in the same framework as its code.

## Improved

- Each example on the Field Group's UI and UX pages shows Inkline's Field Group in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws an Inkline Field Group with the same four parts as before.
- With Astro picked, a Select is the browser's own and the tooltip doesn't show, since Inkline's Astro preview runs no client code.
- The UI page says which of Inkline's defaults are different.
- The DOM contract says that an implementation can add its own classes.
