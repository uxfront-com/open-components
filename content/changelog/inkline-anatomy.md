---
title: Anatomy diagrams come from Inkline
description: The anatomy on seven component pages now draws Inkline's component, numbered part by part, with the same parts in the list below it.
date: 2026-12-10
category: Components
link:
  label: Read the Button's anatomy
  to: /docs/components/button/ui#anatomy
---

The anatomy on the Button, Switch, Checkbox, Checkbox Group, Radio Group, Input and Textarea pages used to draw our Vue reference implementation. It now draws the component from [Inkline](https://inkline.io), as it really renders, in the framework you pick. Inkline names the parts, and the list under each diagram follows its names and its order.

## Improved

- Each diagram is Inkline's own anatomy example, with a numbered marker on each part and its focus ring drawn around the part that shows it.
- The Switch lists its control, drawn as the track with the thumb on it, in place of a separate track and thumb. Inkline paints them on the control.
- The Checkbox lists its box with the check painted on it, in place of a separate indicator and hit area. The box still sits in a hit area of at least 24 × 24px.
- The Button, the Checkbox, the Input and the Textarea call their outer element the root, and the Radio Group calls its native radio the control.
- The Radio Group lists its error and its focus ring too. The Checkbox Group no longer lists the hint and the error, since they sit outside the group, in the page.
- Each page says where our reference implementation's markup, and its DOM contract, differ from Inkline's parts.
- The other components keep their own diagrams until Inkline ships them.
