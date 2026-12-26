---
title: The Sidebar's examples run on Inkline
description: The Sidebar page's examples and anatomy now show Inkline's Sidebar, built to follow this standard, in the framework you pick.
date: 2026-12-26T20:50:00Z
category: Components
link:
  label: Read the Sidebar page
  to: /docs/components/sidebar
---

The examples and the anatomy on the Sidebar page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Sidebar from [Inkline](https://inkline.io), as the File Upload's and the Carousel's do. You see the component in the same framework as its code.

## Improved

- Each example on the Sidebar's UI, UX and DX pages shows Inkline's Sidebar in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The pages say what doesn't work with Astro picked, where no script runs.
- The pages say where Inkline's Sidebar differs: its sizes, its colors, its variables and its markup.
- The DOM contract shows only what every implementation renders. The Tooltips and the Drawer's inner `<div>` are in the text under it.

## Fixed

- The Astro code now marks the current page on a built site. Astro ends a built page's path in a slash, so before, it matched no link.
- The Astro code for a saved fold now runs for each request. Before, Astro built the page ahead of time and never read the cookie.
- The Astro code with a header and a footer no longer leaves `<fragment>` tags in the page.
- The Astro code with icons or actions now passes `astro check`.
