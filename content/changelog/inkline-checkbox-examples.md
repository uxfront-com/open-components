---
title: The Checkbox's examples run on Inkline
description: The Checkbox page's examples now show Inkline's Checkbox, a real component built to follow this standard, in the framework you pick.
date: 2026-12-08
category: Components
link:
  label: Read the Checkbox page
  to: /docs/components/checkbox
---

Every example on the Checkbox page used to run on our Vue reference implementation, whatever framework you picked for the code under it. They now run on the Checkbox from [Inkline](https://inkline.io), the same way the Button's and the Switch's do, so you see the component in the same framework as its code.

## Improved

- Each example on the Checkbox's UI, UX and DX pages shows Inkline's Checkbox in the framework you pick in the Framework select, or in React when you pick Vanilla, which Inkline doesn't have.
- The playground on the Checkbox's Overview is Inkline's, with its controls under the Checkbox. It shows React when you pick Astro, since Astro's static build can't redraw a Checkbox whose controls change.
- The Indeterminate example on the UX page is a "Select all" over three options. It goes mixed once you check some of them, and checks or unchecks all three when you check or uncheck it.
- The examples follow the site's light or dark mode and grow with what they show.
