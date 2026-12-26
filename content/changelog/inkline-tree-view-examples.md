---
title: The Tree View's examples run on Inkline
description: The Tree View page's examples and anatomy now show Inkline's Tree View, built to follow this standard, in the framework you pick.
date: 2026-12-24T14:45:00Z
category: Components
link:
  label: Read the Tree View page
  to: /docs/components/tree-view
---

The examples and the anatomy on the Tree View page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Tree View from [Inkline](https://inkline.io), as the Pagination's and the Field Group's do. You see the component in the same framework as its code.

## Improved

- Each example on the Tree View's UI and UX pages shows Inkline's Tree View in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws a large Inkline Tree View with checkboxes, and adds the focus ring to the eight parts it had before.
- With Astro picked, the links work and the branches stay as they start, since Astro's Tree View runs no script.
- The UI page says which of Inkline's defaults are different.
- The DOM contract shows the `icon` part in each item, and says what happens to it without an icon.
