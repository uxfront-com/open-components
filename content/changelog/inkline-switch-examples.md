---
title: The Switch's examples run on Inkline
description: The Switch page's examples now show Inkline's Switch, a real component built to follow this standard, in the framework you pick.
date: 2026-12-04
category: Components
link:
  label: Read the Switch page
  to: /docs/components/switch
---

Every example on the Switch page used to run on our Vue reference implementation, whatever framework you picked for the code under it. They now run on the Switch from [Inkline](https://inkline.io), the same way the Button's do, so you see the component in the same framework as its code.

## Improved

- Each example on the Switch's UI and UX pages shows Inkline's Switch in the framework you pick in the Framework select, or in React when you pick Vanilla, which Inkline doesn't have.
- The playground on the Switch's Overview is Inkline's, with its controls under the Switch. It shows React when you pick Astro, since Astro's static build can't redraw a Switch whose controls change.
- The examples follow the site's light or dark mode and grow with what they show.
