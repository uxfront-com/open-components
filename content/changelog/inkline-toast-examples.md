---
title: The Toast's examples run on Inkline
description: The Toast page's examples and anatomy now show Inkline's Toast, a real component built to follow this standard, in the framework you pick.
date: 2026-12-19T12:00:00Z
category: Components
link:
  label: Read the Toast page
  to: /docs/components/toast
---

The examples and the anatomy on the Toast page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Toast from [Inkline](https://inkline.io), as the Card's, the Dialog's and the Popover's do. You see the component in the same framework as its code.

## Improved

- Each example on the Toast's UI and UX pages shows Inkline's Toast in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Toast's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws a stack of two Inkline toasts, with five parts: the stack, the icon, the message, the action and the close button.
- With Astro picked, each example shows its buttons, and pressing them shows no toast, since Inkline's Astro preview runs no client code. The anatomy looks the same in every framework.
- Each example's toasts show in the corner of its own frame, and the examples follow the site's light or dark mode.
- The DOM contract shows the markup Inkline renders. It says the stack can stay in the page as a closed popover while no toast shows, and can sit in a wrapper where the Toaster is rendered, with only the stack moving into a modal Dialog.
