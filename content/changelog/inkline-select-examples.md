---
title: Select examples run on Inkline
description: The Select page's examples and anatomy now show Inkline's Select, a real component built to follow this standard, in the framework you pick.
date: 2026-12-20T07:00:00Z
category: Components
link:
  label: Read the Select page
  to: /docs/components/select
---

The examples and the anatomy on the Select page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Select from [Inkline](https://inkline.io), as the Dropdown Menu's, the Tag's and the Tag Group's do. You see the component in the same framework as its code.

## Improved

- Each example on the Select's UI and UX pages shows Inkline's Select in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Select's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws an Inkline Select with its panel open, beside a multiple Select with a tag, and numbers its ten parts: the trigger, the leading icon, the icon, the tag, the value, the arrow, the panel, the group label, the option and the separator.
- With Astro picked, a single Select is the browser's own `<select>`, where a disabled option can still be picked, and a multiple one shows its tags but doesn't open. The dialog example and the anatomy stay closed, since Inkline's Astro preview runs no client code.
- The examples follow the site's light or dark mode and grow with what they show.
- The DOM contract shows Inkline's markup. An implementation can keep the control on the `<select>` until its script runs, give the placeholder option its text, always draw the icon's holder and place the panel by script. The root always has the `select` class.
