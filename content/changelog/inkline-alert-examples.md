---
title: The Alert's examples run on Inkline
description: The Alert page's examples and anatomy now show Inkline's Alert, a real component built to follow this standard, in the framework you pick.
date: 2026-12-24T09:20:00Z
category: Components
link:
  label: Read the Alert page
  to: /docs/components/alert
---

The examples and the anatomy on the Alert page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Alert from [Inkline](https://inkline.io), as the Toast's and the Dialog's do. You see the component in the same framework as its code.

## Improved

- Each example on the Alert's UI and UX pages shows Inkline's Alert in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Alert's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws a large Inkline Alert with the same six parts as before.
- With Astro picked, the examples don't react when you press a button, since Inkline's Astro preview runs no client code. The form in the error summary example is replaced by a message from the preview site.
- The pages say where Inkline's Alert differs: the `variant` and `size` it adds, its solid tints, and that `polite` says nothing on Astro.
- The DOM contract names the attributes Inkline adds to its markup.
