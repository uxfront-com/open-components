---
title: The Dialog's examples run on Inkline
description: The Dialog page's examples and anatomy now show Inkline's Dialog, a real component built to follow this standard, in the framework you pick.
date: 2026-12-18T07:00:00Z
category: Components
link:
  label: Read the Dialog page
  to: /docs/components/dialog
---

The examples and the anatomy on the Dialog page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Dialog from [Inkline](https://inkline.io), as the Popover's, the Tooltip's and the form controls' do. You see the component in the same framework as its code.

## Improved

- Each example on the Dialog's UI and UX pages shows Inkline's Dialog in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Dialog's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws a large Inkline Dialog, with a form in its body, and seven parts: the backdrop, the panel, the title, the close button, the description, the body and the actions.
- With Astro picked, each example shows its button and a closed dialog, and pressing the button does nothing, since Inkline's Astro preview runs no client code. The anatomy looks the same in every framework.
- The examples follow the site's light or dark mode and grow with what they show.
- The DOM contract says that the root always has the `dialog` class, and that an open dialog holds the announcer's live region at its end.
