---
title: Avatar examples run on Inkline
description: The Avatar page's examples and anatomy now show Inkline's Avatar, a real component built to follow this standard, in the framework you pick.
date: 2026-12-23T08:00:00Z
category: Components
link:
  label: Read the Avatar page
  to: /docs/components/avatar
---

The examples and the anatomy on the Avatar page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Avatar from [Inkline](https://inkline.io), as the Combobox's and the Select's do. You see the component in the same framework as its code.

## Improved

- Each example on the Avatar's UI, UX and DX pages shows Inkline's Avatar in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Avatar's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws three large Inkline Avatars and numbers five parts: the container, the initials, the photo, the icon and the status.
- With Astro picked, a photo that fails shows its initials in Chrome and Edge. Firefox and Safari draw a frame over them, since Inkline's Astro preview runs no client code.
- The examples follow the site's light or dark mode and grow with what they show.
- The DOM contract shows only what an implementation has to render. It leaves out the attributes that mark an avatar's color, variant, shape and size, since no rule reads them.
