---
title: The Tag's examples run on Inkline
description: The Tag page's examples and anatomy now show Inkline's Tag, a real component built to follow this standard, in the framework you pick.
date: 2026-12-19T07:00:00Z
category: Components
link:
  label: Read the Tag page
  to: /docs/components/tag
---

The examples and the anatomy on the Tag page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Tag from [Inkline](https://inkline.io), as the Card's, the Popover's and the form controls' do. You see the component in the same framework as its code.

## Improved

- Each example on the Tag's UI and UX pages shows Inkline's Tag in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Tag's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws a large Inkline Tag that's a removable link, as it looks while its link has focus, with five parts: the container, the leading icon, the label, the remove button and the focus ring.
- With Astro picked, every tag renders and its link works, but pressing a remove button does nothing, since Inkline's Astro preview runs no client code.
- The examples follow the site's light or dark mode and grow with what they show.
- The DOM contract says that the root always has the `tag` class. The pages say where Inkline's Tag differs: its `removeLabel` takes the whole name as a string, and its remove button's focus ring takes the text's color.
