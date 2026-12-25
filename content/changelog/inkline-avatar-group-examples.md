---
title: The Avatar Group's examples run on Inkline
description: The Avatar Group page's examples and anatomy now show Inkline's Avatar Group, built to follow this standard, in the framework you pick.
date: 2026-12-25T20:30:00Z
category: Components
link:
  label: Read the Avatar Group page
  to: /docs/components/avatar-group
---

The examples and the anatomy on the Avatar Group page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Avatar Group from [Inkline](https://inkline.io), as the Avatar's and the Tag Group's do. You see the component in the same framework as its code.

## Improved

- Each example on the Avatar Group's UI and UX pages shows Inkline's Avatar Group in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws a large Inkline Avatar Group with its panel, and adds the focus ring to the seven parts it had before.
- With Astro picked, the count opens the hidden names and focus stays on it. In the example where people join and leave, nobody does, since Inkline's Astro preview runs no client code.
- The UI page says where Inkline's colors and contrast differ from our reference implementation's.
- The DOM contract leaves out the attributes that mark each Avatar's look, since no rule reads them.
