---
title: The Spinner's examples run on Inkline
description: The Spinner page's examples and anatomy now show Inkline's Spinner, a real component built to follow this standard, in the framework you pick.
date: 2026-12-11
category: Components
link:
  label: Read the Spinner page
  to: /docs/components/spinner
---

The examples and the anatomy on the Spinner page used to draw our Vue reference implementation, whatever framework you picked for the code under them. They now show the Spinner from [Inkline](https://inkline.io), as the Button's, the Switch's, the Checkbox's, the Textarea's, the Radio Group's, the Input's and the Checkbox Group's do. You see the component in the same framework as its code.

## Improved

- The size example on the UI page and the loading example on the UX page show Inkline's Spinner in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The anatomy draws Inkline's Spinner, still, with the same three parts in the same order: the container, the track and the indicator.
- The loading example stays still when you pick Astro, since Inkline's Astro preview runs no client code.
- The examples follow the site's light or dark mode and grow with what they show.
- The DOM contract says the root always has the `spinner` class, and that an implementation can add classes of its own.
