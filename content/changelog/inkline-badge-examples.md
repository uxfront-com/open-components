---
title: The Badge's examples run on Inkline
description: The Badge page's examples and anatomy now show Inkline's Badge, a real component built to follow this standard, in the framework you pick.
date: 2026-12-23T07:30:00Z
category: Components
link:
  label: Read the Badge page
  to: /docs/components/badge
---

The examples and the anatomy on the Badge page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Badge from [Inkline](https://inkline.io), as the Tag's do. You see the component in the same framework as its code.

## Improved

- Each example on the Badge's UI and UX pages shows Inkline's Badge in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Badge's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws a large Inkline Badge, a count with an icon. It numbers four parts: the container, the leading icon, the label and the hidden text.
- The examples follow the site's light or dark mode and grow with what they show.
- The DOM contract says that the root always has the `badge` class.
- The pages say where Inkline's Badge differs: its default size is `sm`, it's taller at each size, its corners are less round and it has two more colors.
