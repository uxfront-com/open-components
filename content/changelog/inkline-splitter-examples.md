---
title: Splitter examples run on Inkline
description: The Splitter page's examples and anatomy now show Inkline's Splitter, built to follow this standard, in the framework you pick.
date: 2026-12-27T06:50:00Z
category: Components
link:
  label: Read the Splitter page
  to: /docs/components/splitter
---

The examples and the anatomy on the Splitter page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Splitter from [Inkline](https://inkline.io), as the Slider's and the Sidebar's do. You see the component in the same framework as its code.

## Improved

- Each example on the Splitter's UI, UX and DX pages shows Inkline's Splitter in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy names an eighth part, the focus ring.
- With Astro picked, the examples have no handle, since Inkline's Astro preview runs no client code.
- The pages say where Inkline's Splitter differs: the `color` it adds, its variables, its types and its markup.

## Fixed

- The React and Solid code passes `value` with `onValueChange`, in place of a `defaultValue` that isn't in the contract. If you copied the code that saves a size, change it too, or Inkline's Splitter starts at 50%.
- In forced colors mode, the reference implementation's grip stays visible on hover and while it's dragged. If you copied `splitter.css`, copy the rules at its end again.
- The UI page says where the two buttons are: a pair at the end of the grip.
