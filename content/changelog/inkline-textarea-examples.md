---
title: The Textarea's examples run on Inkline
description: The Textarea page's examples now show Inkline's Textarea, a real component built to follow this standard, in the framework you pick.
date: 2026-12-09
category: Components
link:
  label: Read the Textarea page
  to: /docs/components/textarea
---

Every example on the Textarea page used to run on our Vue reference implementation, whatever framework you picked for the code under it. They now run on the Textarea from [Inkline](https://inkline.io), the same way the Button's, the Switch's and the Checkbox's do. You see the component in the same framework as its code.

## Improved

- Each example on the Textarea's UI and UX pages shows Inkline's Textarea in the framework you pick in the Framework select, or in React when you pick Vanilla, which Inkline doesn't have.
- The playground on the Textarea's Overview is Inkline's, with its controls under the Textarea. It shows React when you pick Astro, since Astro's static build can't redraw a Textarea whose controls change.
- The examples follow the site's light or dark mode and grow with what they show.
