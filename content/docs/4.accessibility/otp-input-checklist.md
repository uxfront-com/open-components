---
title: Accessible OTP Input Checklist (WCAG)
description: Every OTP Input rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: OTP Input
---

Here's every rule for the [OTP Input](/docs/components/otp-input) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the OTP Input's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [OTP Input's checklist](/docs/components/otp-input#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`otp-input/contrast`](/docs/components/otp-input/ui#ui-checklist) | Must | The characters have a contrast of 4.5:1 against their cell, in every color and theme | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`otp-input/boundary-contrast`](/docs/components/otp-input/ui#ui-checklist) | Must | The cells' borders, a group's dash and the focus ring have a contrast of 3:1 | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`otp-input/focus-visible`](/docs/components/otp-input/ui#ui-checklist) | Must | With focus, it shows an `outline` at least 2px thick around the whole row, and the caret shows where the next character goes | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA) | WCAG 2.4.7 (AA) |
| [`otp-input/digits-in-cells`](/docs/components/otp-input/ui#ui-checklist) | Must | Each character sits in its own cell at every length and size, and stays there when people set their own text spacing | [1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) (AA) | Open Components, beyond WCAG 1.4.12 (AA) |
| [`otp-input/resizable`](/docs/components/otp-input/ui#ui-checklist) | Must | Cells and text are sized in `rem`, and grow with people's text size | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA) | Open Components, beyond WCAG 1.4.4 (AA) |
| [`otp-input/fits-narrow`](/docs/components/otp-input/ui#ui-checklist) | Must | At 320px wide, the cells shrink to fit and nothing scrolls sideways | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`otp-input/target-size`](/docs/components/otp-input/ui#ui-checklist) | Must | The field is at least 24px tall, and at least 44px on touch screens | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | Open Components, beyond WCAG 2.5.8 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`otp-input/one-input`](/docs/components/otp-input/ux#ux-checklist) | Must | One native `<input>` holds the whole code, whatever the number of cells | [3.3.8 Accessible Authentication (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html) (AA), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 3.3.8 (AA), 4.1.2 (A) |
| [`otp-input/cells-hidden`](/docs/components/otp-input/ux#ux-checklist) | Must | The cells and a group's dash are hidden from assistive technologies | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`otp-input/visible-label`](/docs/components/otp-input/ux#ux-checklist) | Must | It has a visible `<label>`, linked with `for` | [3.3.2 Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) (A), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 3.3.2, 4.1.2 (A) |
| [`otp-input/says-length`](/docs/components/otp-input/ux#ux-checklist) | Must | The hint says how many characters there are, and where the code was sent | [3.3.2 Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) (A) | WCAG 3.3.2 (A) |
| [`otp-input/allow-paste`](/docs/components/otp-input/ux#ux-checklist) | Must | Pasting, autofill and password managers are never blocked | [3.3.8 Accessible Authentication (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html) (AA) | WCAG 3.3.8 (AA) |
| [`otp-input/cleans-code`](/docs/components/otp-input/ux#ux-checklist) | Must | Spaces, dashes and anything else a code can't hold are taken out as it goes in | [3.3.8 Accessible Authentication (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html) (AA) | Open Components, beyond WCAG 3.3.8 (AA) |
| [`otp-input/replaces-whole`](/docs/components/otp-input/ux#ux-checklist) | Must | A whole code that's pasted, filled in or put in by a keyboard replaces what's there | [3.3.8 Accessible Authentication (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html) (AA) | Open Components, beyond WCAG 3.3.8 (AA) |
| [`otp-input/native-editing`](/docs/components/otp-input/ux#ux-checklist) | Must | The caret, the selection and the arrow keys are the browser's own | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`otp-input/never-submits`](/docs/components/otp-input/ux#ux-checklist) | Must | It never submits its form, moves focus or leaves the page by itself | [3.2.2 On Input](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html) (A) | Open Components, beyond WCAG 3.2.2 (A) |
| [`otp-input/says-before-submit`](/docs/components/otp-input/ux#ux-checklist) | Must | An app that checks or submits a code once it's complete says so before the field, and keeps a submit button | [3.2.2 On Input](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html) (A) | WCAG 3.2.2 (A) |
| [`otp-input/error-message`](/docs/components/otp-input/ux#ux-checklist) | Must | An error is text, linked with `aria-describedby`, and says whether the code is short, wrong or expired | [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) (A), [3.3.3 Error Suggestion](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html) (AA) | WCAG 3.3.1 (A), 3.3.3 (AA) |
| [`otp-input/invalid-state`](/docs/components/otp-input/ux#ux-checklist) | Must | It has `aria-invalid="true"` while its error shows, and only looks invalid when it does | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`otp-input/says-expiry`](/docs/components/otp-input/ux#ux-checklist) | Should | The page says how long a code lasts, and an expired one gets a message of its own | [2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) (A) | Open Components, beyond WCAG 2.2.1 (A) |
| [`otp-input/new-code`](/docs/components/otp-input/ux#ux-checklist) | Must | People can ask for a new code without starting again | [2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) (A) | Open Components, beyond WCAG 2.2.1 (A) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`otp-input/role-and-name`](/docs/components/otp-input/ax#ax-checklist) | Must | It can be found with `getByRole("textbox", { name })`, and it's the only field there | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [OTP Input](/docs/components/otp-input), where each rule is explained, with the sources it draws on
