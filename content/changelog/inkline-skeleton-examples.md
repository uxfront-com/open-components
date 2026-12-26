---
title: The Skeleton's examples run on Inkline
description: The Skeleton page's examples and anatomy now show Inkline's Skeleton, a real component built to follow this standard, in the framework you pick.
date: 2026-12-24T13:20:00Z
category: Components
link:
  label: Read the Skeleton page
  to: /docs/components/skeleton
---

The examples and the anatomy on the Skeleton page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Skeleton from [Inkline](https://inkline.io), as the Alert's and the OTP Input's do. You see the component in the same framework as its code.

## Improved

- Each example on the Skeleton's UI and UX pages shows Inkline's Skeleton in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Skeleton's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws an Inkline Skeleton with three lines, and has the same two parts as before.
- With Astro picked, the two examples with a button keep loading when you press it, since Inkline's Astro preview runs no client code.
- The pages say where Inkline's Skeleton differs: its own grays with their lowest contrast, and how to change its look without the two variables.
