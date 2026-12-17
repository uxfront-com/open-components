---
title: The Popover's examples run on Inkline
description: The Popover page's examples and anatomy now show Inkline's Popover, a real component built to follow this standard, in the framework you pick.
date: 2026-12-17T15:00:00Z
category: Components
link:
  label: Read the Popover page
  to: /docs/components/popover
---

The examples and the anatomy on the Popover page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Popover from [Inkline](https://inkline.io), as the Tooltip's, the Field's and the form controls' do. You see the component in the same framework as its code.

## Improved

- Each example on the Popover's UI, UX and DX pages shows Inkline's Popover in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Popover's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws a large Inkline Popover, open below its button, with six parts: the trigger, the panel, the title, the close button, the body and the arrow.
- The popovers still open and close when you pick Astro, since the browser does both. Focus doesn't move in, and the dialog example and the anatomy stay closed, since Inkline's Astro preview runs no client code.
- The examples follow the site's light or dark mode and grow with what they show.
- The DOM contract shows Inkline's markup. The close button has `popovertarget`, so it works before any script loads, an implementation can place the popover by script or with CSS anchor positioning, and the root always has the `popover` class.
