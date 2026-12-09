---
title: The Input's examples run on Inkline
description: The Input page's examples now show Inkline's Input, a real component built to follow this standard, in the framework you pick.
date: 2026-12-09T12:00:00Z
category: Components
link:
  label: Read the Input page
  to: /docs/components/input
---

Every example on the Input page used to run on our Vue reference implementation, whatever framework you picked for the code under it. They now run on the Input from [Inkline](https://inkline.io), as the Button's, the Switch's, the Checkbox's, the Textarea's and the Radio Group's do. You see the component in the same framework as its code.

## Improved

- Each example on the Input's UI and UX pages shows Inkline's Input in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Input's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro. Astro's static build can't redraw an Input whose controls change.
- The examples follow the site's light or dark mode and grow with what they show.
