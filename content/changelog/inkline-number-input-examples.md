---
title: The Number Input's examples run on Inkline
description: The Number Input page's examples and anatomy now show Inkline's Number Input, built to follow this standard, in the framework you pick.
date: 2026-12-25T20:20:00Z
category: Components
link:
  label: Read the Number Input page
  to: /docs/components/number-input
---

The examples and the anatomy on the Number Input page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Number Input from [Inkline](https://inkline.io), as the Slider's and the Input's do. You see the component in the same framework as its code.

## Improved

- Each example on the Number Input's UI, UX and DX pages shows Inkline's Number Input in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws a large Inkline Number Input with an error, and names the same six parts.
- With Astro picked, the other examples show the browser's own number field, since an Astro component runs no script.
- The pages say where Inkline's Number Input differs: how Vue binds its number, its heights and text sizes, how it draws the border of an error, its variables and its classes.
