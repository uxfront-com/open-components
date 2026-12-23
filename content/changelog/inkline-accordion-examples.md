---
title: Accordion examples run on Inkline
description: The Accordion page's examples and anatomy now show Inkline's Accordion, a real component built to follow this standard, in the framework you pick.
date: 2026-12-23T10:20:00Z
category: Components
link:
  label: Read the Accordion page
  to: /docs/components/accordion
---

The examples and the anatomy on the Accordion page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Accordion from [Inkline](https://inkline.io), as the Tabs' and the Avatar's do. You see the component in the same framework as its code.

## Improved

- Each example on the Accordion's UI and UX pages shows Inkline's Accordion in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Accordion's Overview is Inkline's, with a panel of its controls. You can change the color, the variant and the size, which Inkline adds to the standard's props. It shows React when you pick Astro.
- The anatomy draws Inkline's Accordion with six parts: the container, the header, the heading, the icon, the content and the focus ring.
- The examples follow the site's light or dark mode and grow with what they show.
- The DOM contract says that an implementation can add its own classes, and attributes for its look, since no rule reads them.
