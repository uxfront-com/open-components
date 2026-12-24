---
title: Command Palette examples run on Inkline
description: The Command Palette page's examples and anatomy now show Inkline's Command Palette, built to follow this standard, in the framework you pick.
date: 2026-12-24T00:15:00Z
category: Components
link:
  label: Read the Command Palette page
  to: /docs/components/command-palette
---

The examples and the anatomy on the Command Palette page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Command Palette from [Inkline](https://inkline.io), as the Dialog's and the Combobox's do. You see the component in the same framework as its code.

## Improved

- Each example on the Command Palette's UI and UX pages shows Inkline's Command Palette in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- `⌘K` or `Ctrl+K` now opens most of the examples, once focus is in them. It used to be off, since it opens this site's search.
- The playground on the Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws an Inkline Command Palette with the same nine parts as before.
- With Astro picked, each example shows its button and a closed palette, and nothing opens it, since Inkline's Astro preview runs no client code.
- The pages say where Inkline's Command Palette differs: the `color` and `variant` it adds, three stronger default colors, its width and padding, and the title's name on Angular.
- The DOM contract says that an implementation can add classes of its own.
