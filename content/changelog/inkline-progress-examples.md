---
title: Progress examples run on Inkline
description: The Progress page's examples and anatomy now show Inkline's Progress, a real component built to follow this standard, in the framework you pick.
date: 2026-12-23T12:55:00Z
category: Components
link:
  label: Read the Progress page
  to: /docs/components/progress
---

The examples and the anatomy on the Progress page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Progress from [Inkline](https://inkline.io), as the Accordion's and the Avatar's do. You see the component in the same framework as its code.

## Improved

- Each example on the Progress's UI and UX pages shows Inkline's Progress in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Progress's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws an Inkline Progress that's half done, with its two parts: the track and the fill.
- With Astro picked, the bars look the same, and pressing a button in an example does nothing, since Inkline's Astro preview runs no client code.
- The examples follow the site's light or dark mode and grow with what they show.
- The pages say where Inkline's Progress differs: how it spells the two ARIA props, and the variables it doesn't have.
