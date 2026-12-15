---
title: The Tooltip's examples run on Inkline
description: The Tooltip page's examples and anatomy now show Inkline's Tooltip, a real component built to follow this standard, in the framework you pick.
date: 2026-12-15T18:00:00Z
category: Components
link:
  label: Read the Tooltip page
  to: /docs/components/tooltip
---

The examples and the anatomy on the Tooltip page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Tooltip from [Inkline](https://inkline.io), as the Button's, the Switch's, the Checkbox's, the Textarea's, the Radio Group's, the Input's, the Checkbox Group's, the Spinner's and the Field's do. You see the component in the same framework as its code.

## Improved

- Each example on the Tooltip's UI and UX pages shows Inkline's Tooltip in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Tooltip's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws a large Inkline Tooltip, open above its button, with the same four parts in the same order: the trigger, the tooltip, the offset and the arrow.
- The tooltips stay closed when you pick Astro, since Inkline's Astro preview runs no client code.
- The examples follow the site's light or dark mode and grow with what they show.
- The DOM contract shows Inkline's markup. The tooltip's `id` comes from its trigger's, an implementation can place it by script or with CSS anchor positioning, and the root always has the `tooltip` class.
