---
title: The File Upload's examples run on Inkline
description: The File Upload page's examples and anatomy now show Inkline's File Upload, built to follow this standard, in the framework you pick.
date: 2026-12-26T01:40:00Z
category: Components
link:
  label: Read the File Upload page
  to: /docs/components/file-upload
---

The examples and the anatomy on the File Upload page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the File Upload from [Inkline](https://inkline.io), as the Carousel's and the Stepper's do. You see the component in the same framework as its code.

## Improved

- Each example on the File Upload's UI, UX and DX pages shows Inkline's File Upload in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The pages say what's missing with Astro picked, where people get the browser's own file field.
- The pages say where Inkline's File Upload differs: its text sizes, its colors, its variables and its markup.

## Fixed

- The Astro code for a form that checks its files now runs for each request. Before, Astro built the page ahead of time and never read what people sent.
- The Astro code for files already on your server now passes `astro check`.
