---
title: The Tag Group's examples run on Inkline
description: The Tag Group page's examples and anatomy now show Inkline's Tag Group, a real component built to follow this standard, in the framework you pick.
date: 2026-12-19T17:00:00Z
category: Components
link:
  label: Read the Tag Group page
  to: /docs/components/tag-group
---

The examples and the anatomy on the Tag Group page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Tag Group from [Inkline](https://inkline.io), as the Tag's, the Card's and the form controls' do. You see the component in the same framework as its code.

## Improved

- Each example on the Tag Group's UI and UX pages shows Inkline's Tag Group in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Tag Group's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws two large Inkline Tag Groups, a removable one that wraps onto more rows and an empty one, with four parts: the list, the item, the gap and the empty state.
- With Astro picked, every group renders and its links work, but pressing a remove button does nothing, since Inkline's Astro preview runs no client code.
- The examples follow the site's light or dark mode and grow with what they show.
- The DOM contract says that the root always has the `tag-group` class. The pages say where Inkline's Tag Group differs: its `removeLabel` and `removedLabel` take templates like `"Remove {label}"`, and its `fallbackFocus` takes the element's `id`.
