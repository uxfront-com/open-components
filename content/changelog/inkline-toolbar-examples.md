---
title: Toolbar examples run on Inkline
description: The Toolbar page's examples and anatomy now show Inkline's Toolbar, built to follow this standard, in the framework you pick.
date: 2026-12-29T17:20:00Z
category: Components
link:
  label: Read the Toolbar page
  to: /docs/components/toolbar
---

The examples and the anatomy on the Toolbar page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Toolbar from [Inkline](https://inkline.io), as the List's and the Hamburger Menu's do. You see the component in the same framework as its code.

## Improved

- Each example on the Toolbar's UI and UX pages shows Inkline's Toolbar in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- With Astro picked, you can try the toolbar with no script. The pages say what doesn't work there.
- The pages say where Inkline's Toolbar differs: the color of its separators, its Select's height, its types and its markup.
- The DOM contract now shows the button's label in its own element, as the Button renders it.
