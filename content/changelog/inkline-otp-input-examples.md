---
title: The OTP Input's examples run on Inkline
description: The OTP Input page's examples and anatomy now show Inkline's OTP Input, built to follow this standard, in the framework you pick.
date: 2026-12-24T11:10:00Z
category: Components
link:
  label: Read the OTP Input page
  to: /docs/components/otp-input
---

The examples and the anatomy on the OTP Input page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the OTP Input from [Inkline](https://inkline.io), as the Context Menu's and the Alert's do. You see the component in the same framework as its code.

## Improved

- Each example on the OTP Input's UI and UX pages shows Inkline's OTP Input in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws a large Inkline OTP Input with half a code in, and adds the focus ring to the four parts it had before.
- With Astro picked, a code keeps its spaces and dashes and the form doesn't check it, since Inkline's Astro preview runs no client code.
- The pages say where Inkline's OTP Input differs: the `color` and `variant` it adds, its larger cells, its colors, and a code typed early in Angular.
- The DOM contract says where the code shows up in the markup, and that an implementation can add its own classes.
