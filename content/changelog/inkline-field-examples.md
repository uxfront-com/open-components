---
title: The Field's examples run on Inkline
description: The Field page's examples and anatomy now show Inkline's Field, a real component built to follow this standard, in the framework you pick.
date: 2026-12-12
category: Components
link:
  label: Read the Field page
  to: /docs/components/field
---

The examples and the anatomy on the Field page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Field from [Inkline](https://inkline.io), as the Button's, the Switch's, the Checkbox's, the Textarea's, the Radio Group's, the Input's, the Checkbox Group's and the Spinner's do. You see the component in the same framework as its code.

## Improved

- Each example on the Field's UI and UX pages shows Inkline's Field in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Field's Overview is Inkline's, with a panel of its controls. It holds an email Input, and it shows React when you pick Astro.
- The anatomy draws Inkline's Field around a large Input, with the same five parts in the same order: the container, the label, the hint, the control and the error.
- The form example on the UX page isn't checked when you pick Astro, since Inkline's Astro preview runs no client code.
- The examples follow the site's light or dark mode and grow with what they show.
- The DOM contract shows Inkline's markup. Around a Radio Group, the Field renders a root `<div>` with `data-control="radio-group"`, and the root always has the `field` class.
