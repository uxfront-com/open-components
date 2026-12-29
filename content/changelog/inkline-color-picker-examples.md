---
title: The Color Picker's examples run on Inkline
description: The Color Picker page's examples and anatomy now show Inkline's Color Picker, built to follow this standard, in the framework you pick.
date: 2026-12-25T23:45:00Z
category: Components
link:
  label: Read the Color Picker page
  to: /docs/components/color-picker
---

The examples and the anatomy on the Color Picker page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Color Picker from [Inkline](https://inkline.io), as the Number Input's and the Slider's do. You see the component in the same framework as its code.

## Improved

- Each example on the Color Picker's UI, UX and DX pages shows Inkline's Color Picker in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws an Inkline Color Picker with its panel in the page, and names the same seven parts.
- With Astro picked, the other examples show a field from the browser, since an Astro component runs no script.
- The pages say where Inkline's Color Picker differs: how Vue binds its color, its sizes, how it draws the border of an error, its variables and its markup.
