---
title: Combobox examples run on Inkline
description: The Combobox page's examples and anatomy now show Inkline's Combobox, a real component built to follow this standard, in the framework you pick.
date: 2026-12-22T15:00:00Z
category: Components
link:
  label: Read the Combobox page
  to: /docs/components/combobox
---

The examples and the anatomy on the Combobox page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Combobox from [Inkline](https://inkline.io), as the Select's do. You see the component in the same framework as its code.

## Improved

- Each example on the Combobox's UI and UX pages shows Inkline's Combobox in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Combobox's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws an Inkline Combobox with a tag, "u" typed in it and its panel open. It numbers eleven parts: the field, the leading icon, the icon, the text, the toggle, the tag, the panel, the group label, the option, the separator and the create option.
- With Astro picked, each Combobox shows its value and its tags and doesn't open. The dialog example stays closed too, since Inkline's Astro preview runs no client code.
- The examples follow the site's light or dark mode and grow with what they show.
- The DOM contract shows Inkline's markup. The root always has the `combobox` class, and the text field carries `form` along with the `<select>`, so `Enter` submits the right form. An implementation can always draw the icon's holder and place the panel by script.
