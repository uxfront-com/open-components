---
title: Accessible Color Picker Checklist (WCAG)
description: Every Color Picker rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Color Picker
---

Here's every rule for the [Color Picker](/docs/components/color-picker) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Color Picker's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Color Picker's checklist](/docs/components/color-picker#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`color-picker/contrast`](/docs/components/color-picker/ui#ui-checklist) | Must | The typed color, the line and the error have at least 4.5:1 | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`color-picker/boundary-contrast`](/docs/components/color-picker/ui#ui-checklist) | Must | The field's border, the edges of the button and of each swatch, and the eyedropper's icon have at least 3:1, whatever color they show | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`color-picker/thumb-contrast`](/docs/components/color-picker/ui#ui-checklist) | Must | Each thumb has a light and a dark ring, so one of them has at least 3:1 on any color | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`color-picker/focus-visible`](/docs/components/color-picker/ui#ui-checklist) | Must | Each control shows when it has focus, and the square's thumb shows it for both of its sliders | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 2.4.7 (AA), 1.4.11 (AA) |
| [`color-picker/error-look`](/docs/components/color-picker/ui#ui-checklist) | Must | An error is in words, and never a color alone | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`color-picker/target-size`](/docs/components/color-picker/ui#ui-checklist) | Must | The square, each track, each swatch and each button are at least 24 × 24px, however thin a track looks, and none covers another at any size | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`color-picker/coarse-target-size`](/docs/components/color-picker/ui#ui-checklist) | Should | With a coarse pointer, the buttons and the swatches have a hit area of 44px, and none covers another | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | Open Components, beyond WCAG 2.5.8 (AA) |
| [`color-picker/fits-screen`](/docs/components/color-picker/ui#ui-checklist) | Must | Nothing scrolls sideways at 320px, with the panel open or in the page | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`color-picker/resizable`](/docs/components/color-picker/ui#ui-checklist) | Must | It's sized in `rem`, and larger text or wider text spacing cuts nothing off | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA), [1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) (AA) | Open Components, beyond WCAG 1.4.4 (AA), 1.4.12 (AA) |
| [`color-picker/forced-colors`](/docs/components/color-picker/ui#ui-checklist) | Must | In forced colors, the square, the tracks, the swatches and the preview keep their colors, and the thumbs and the focus rings stay visible | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`color-picker/typing-works`](/docs/components/color-picker/ux#ux-checklist) | Must | Every color can be typed or pasted, with no need for the panel | [2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) (AA) | Open Components, beyond WCAG 2.5.7 (AA) |
| [`color-picker/shows-example`](/docs/components/color-picker/ux#ux-checklist) | Must | An empty field shows an example under it, and never as a placeholder | [3.3.2 Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) (A) | WCAG 3.3.2 (A) |
| [`color-picker/error-text`](/docs/components/color-picker/ux#ux-checklist) | Must | An error says what's wrong, with an example that works | [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) (A), [3.3.3 Error Suggestion](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html) (AA) | WCAG 3.3.1 (A), 3.3.3 (AA) |
| [`color-picker/in-words`](/docs/components/color-picker/ux#ux-checklist) | Must | The color shows in words under the field, and the words follow it | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`color-picker/keyboard`](/docs/components/color-picker/ux#ux-checklist) | Must | Real keys reach every point of the square, the hue and the opacity | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`color-picker/no-drag`](/docs/components/color-picker/ux#ux-checklist) | Must | One press on the square or a track moves the thumb there, with no drag | [2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) (AA) | WCAG 2.5.7 (AA) |
| [`color-picker/opens-by-button`](/docs/components/color-picker/ux#ux-checklist) | Must | Only the button opens the panel, and focus never does | [3.2.1 On Focus](https://www.w3.org/WAI/WCAG22/Understanding/on-focus.html) (A) | WCAG 3.2.1 (A) |
| [`color-picker/opens-on-square`](/docs/components/color-picker/ux#ux-checklist) | Must | Opening the panel puts focus on the square | None | APG |
| [`color-picker/returns-focus`](/docs/components/color-picker/ux#ux-checklist) | Must | After `Escape` or Close, focus is on the button | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A), APG |
| [`color-picker/says-picked`](/docs/components/color-picker/ux#ux-checklist) | Must | A color from the eyedropper is announced politely, in words | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`color-picker/language`](/docs/components/color-picker/ux#ux-checklist) | Must | The words, the percentages and the degrees follow `locale` and `labels`, and the line has `lang` | [3.1.2 Language of Parts](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html) (AA) | WCAG 3.1.2 (AA) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`color-picker/two-sliders`](/docs/components/color-picker/ax#ax-checklist) | Must | The square is two native range inputs in a named group, with no made-up role | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 1.3.1 (A), 4.1.2 (A), WAI-ARIA |
| [`color-picker/value-text`](/docs/components/color-picker/ax#ax-checklist) | Must | Each slider's `aria-valuetext` has its number, and the color or the hue in words | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), WAI-ARIA |
| [`color-picker/named`](/docs/components/color-picker/ax#ax-checklist) | Must | The field, each slider, each swatch and each button has a name | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`color-picker/described`](/docs/components/color-picker/ax#ax-checklist) | Must | The line is in the field's `aria-describedby`, after the Field's own, and isn't a live region | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A), WAI-ARIA |
| [`color-picker/invalid-state`](/docs/components/color-picker/ax#ax-checklist) | Must | `aria-invalid` is on the field only while its error shows | None | WAI-ARIA |
| [`color-picker/button-name`](/docs/components/color-picker/ax#ax-checklist) | Must | The button's name says what it does, then the color in words, and it has `aria-haspopup="dialog"` | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), WAI-ARIA |
| [`color-picker/popup-named`](/docs/components/color-picker/ax#ax-checklist) | Must | The popup is a dialog with a name | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`color-picker/heard-well`](/docs/components/color-picker/ax#ax-checklist) | Should | NVDA, JAWS, Narrator, VoiceOver and TalkBack say the field, its line, both sliders of the square and each track | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 4.1.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Color Picker](/docs/components/color-picker), where each rule is explained, with the sources it draws on
