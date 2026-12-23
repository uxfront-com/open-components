---
title: Tabs examples run on Inkline
description: The Tabs page's examples and anatomy now show Inkline's Tabs, a real component built to follow this standard, in the framework you pick.
date: 2026-12-23T07:40:00Z
category: Components
link:
  label: Read the Tabs page
  to: /docs/components/tabs
---

The examples and the anatomy on the Tabs page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Tabs from [Inkline](https://inkline.io), as the Select's and the Combobox's do. You see the component in the same framework as its code.

## Improved

- Each example on the Tabs' UI and UX pages shows Inkline's Tabs in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Tabs' Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws Inkline's Tabs with eight parts: the list, the tab, the icon, the label, the mark, the panel, the focus ring and the root.
- With Astro picked, a press or a link shows its panel beside the open one. There are no arrow keys, since Inkline's Astro preview runs no client code.
- The examples follow the site's light or dark mode and grow with what they show.
- The DOM contract shows Inkline's markup. The root always has the `tabs` class, and each tab and `item` has `data-value`. An implementation can always draw the icon's holder, and can hide closed panels with `content-visibility` until the script runs.
