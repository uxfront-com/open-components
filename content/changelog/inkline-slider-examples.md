---
title: Slider examples run on Inkline
description: The Slider page's examples and anatomy now show Inkline's Slider, a real component built to follow this standard, in the framework you pick.
date: 2026-12-23T22:50:00Z
category: Components
link:
  label: Read the Slider page
  to: /docs/components/slider
---

The examples and the anatomy on the Slider page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Slider from [Inkline](https://inkline.io), as the Calendar's and the Toggle Group's do. You see the component in the same framework as its code.

## Improved

- Each example on the Slider's UI, UX and DX pages shows Inkline's Slider in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Slider's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws an Inkline Slider with marks, with its five parts: the control, the track, the fill, the thumb and the marks.
- With Astro picked, the drawn thumb and the text beside it don't follow the value, since Inkline's Astro preview runs no client code.
- The examples follow the site's light or dark mode and grow with what they show.
- The pages say where Inkline's Slider differs: how it spells the four ARIA props, its colors, its thicker tracks at two sizes, its hover and the variables it doesn't take.
