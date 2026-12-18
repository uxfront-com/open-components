---
title: The Card's examples run on Inkline
description: The Card page's examples and anatomy now show Inkline's Card, a real component built to follow this standard, in the framework you pick.
date: 2026-12-18T12:00:00Z
category: Components
link:
  label: Read the Card page
  to: /docs/components/card
---

The examples and the anatomy on the Card page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Card from [Inkline](https://inkline.io), as the Dialog's, the Popover's and the form controls' do. You see the component in the same framework as its code.

## Improved

- Each example on the Card's UI and UX pages shows Inkline's Card in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Card's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws an Inkline Card that's a link, as it looks while its link has focus, with eight parts: the container, the media, the eyebrow, the heading, the body, the actions, the footer and the focus ring.
- The Card needs no script, so every example works the same with Astro picked.
- The examples follow the site's light or dark mode and grow with what they show.
- The DOM contract says that the root always has the `card` class, and that an implementation with sizes can mark the size with `data-size`. Inkline's Card is never an `<li>`, so in a list each one sits in an `<li>` of the page's own.
