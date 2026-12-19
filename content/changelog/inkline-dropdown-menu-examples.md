---
title: Dropdown Menu examples run on Inkline
description: The Dropdown Menu page's examples and anatomy now show Inkline's Dropdown Menu, a real component built to follow this standard, in the framework you pick.
date: 2026-12-19T19:00:00Z
category: Components
link:
  label: Read the Dropdown Menu page
  to: /docs/components/dropdown-menu
---

The examples and the anatomy on the Dropdown Menu page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Dropdown Menu from [Inkline](https://inkline.io), as the Popover's, the Dialog's and the Tag Group's do. You see the component in the same framework as its code.

## Improved

- Each example on the Dropdown Menu's UI, UX and DX pages shows Inkline's Dropdown Menu in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Dropdown Menu's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws an Inkline Dropdown Menu, open below an Options button, with nine parts: the trigger, the menu, the item, the mark, the icon, the label, the shortcut, the group label and the separator.
- The menus still open and close when you pick Astro, since the browser does both. Focus doesn't move in, and the dialog example and the anatomy stay closed, since Inkline's Astro preview runs no client code.
- The examples follow the site's light or dark mode and grow with what they show.
- The DOM contract shows Inkline's markup. An implementation can build its ids from a shortcut's keys and a group's heading, or number them. The menu names its trigger with `aria-labelledby` from the start, and a radio item has `data-value`. An implementation can place the menu by script or with CSS anchor positioning, and the root always has the `dropdown-menu` class.
