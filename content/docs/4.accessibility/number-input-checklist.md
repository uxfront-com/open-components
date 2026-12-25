---
title: Accessible Number Input Checklist (WCAG)
description: Every Number Input rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Number Input
---

Here's every rule for the [Number Input](/docs/components/number-input) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Number Input's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Number Input's checklist](/docs/components/number-input#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`number-input/contrast`](/docs/components/number-input/ui#ui-checklist) | Must | The number, the unit and the error have at least 4.5:1 | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`number-input/boundary-contrast`](/docs/components/number-input/ui#ui-checklist) | Must | The field's border and the buttons' icons have at least 3:1 against what's around them, with an error too | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`number-input/focus-visible`](/docs/components/number-input/ui#ui-checklist) | Must | The field shows when it has focus, with at least 3:1 | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 2.4.7 (AA), 1.4.11 (AA) |
| [`number-input/error-look`](/docs/components/number-input/ui#ui-checklist) | Must | An error is in words, and never a color alone | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`number-input/target-size`](/docs/components/number-input/ui#ui-checklist) | Must | Each button is at least 24 × 24px, at every size | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`number-input/coarse-target-size`](/docs/components/number-input/ui#ui-checklist) | Should | With a coarse pointer, each button's hit area grows to 44px | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | Open Components, beyond WCAG 2.5.8 (AA) |
| [`number-input/fits-screen`](/docs/components/number-input/ui#ui-checklist) | Must | Nothing scrolls sideways at 320px | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`number-input/resizable`](/docs/components/number-input/ui#ui-checklist) | Must | It's sized in `rem`, and larger text or wider text spacing cuts nothing off | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA), [1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) (AA) | Open Components, beyond WCAG 1.4.4 (AA), 1.4.12 (AA) |
| [`number-input/forced-colors`](/docs/components/number-input/ui#ui-checklist) | Must | The border, the icons, the error and the focus ring stay visible in forced colors | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`number-input/typing-works`](/docs/components/number-input/ux#ux-checklist) | Must | Every allowed number can be typed or pasted, with no need for the buttons | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`number-input/leaves-text-alone`](/docs/components/number-input/ux#ux-checklist) | Must | Nothing changes or drops what people type while they type it | [3.2.2 On Input](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html) (A) | Open Components, beyond WCAG 3.2.2 (A) |
| [`number-input/error-text`](/docs/components/number-input/ux#ux-checklist) | Must | An error says what's wrong and how to fix it, and never suggests a number that's refused | [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) (A), [3.3.3 Error Suggestion](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html) (AA) | WCAG 3.3.1 (A), 3.3.3 (AA) |
| [`number-input/says-limits`](/docs/components/number-input/ux#ux-checklist) | Should | The hint says the limits before people type | [3.3.2 Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) (A) | WCAG 3.3.2 (A) |
| [`number-input/acts-on-release`](/docs/components/number-input/ux#ux-checklist) | Must | A button acts on release, and a scroll or leaving the button calls it off | [2.5.2 Pointer Cancellation](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html) (A) | WCAG 2.5.2 (A) |
| [`number-input/says-unit`](/docs/components/number-input/ux#ux-checklist) | Must | The unit is in the label or the hint, and not only beside the number | [3.3.2 Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) (A), [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 3.3.2 (A), 1.3.1 (A) |
| [`number-input/language`](/docs/components/number-input/ux#ux-checklist) | Must | The error has `lang`, and `labels` are in that language | [3.1.2 Language of Parts](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html) (AA) | WCAG 3.1.2 (AA) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`number-input/named`](/docs/components/number-input/ax#ax-checklist) | Must | The field has a name | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A), [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 4.1.2 (A), 1.3.1 (A) |
| [`number-input/described`](/docs/components/number-input/ax#ax-checklist) | Must | The error is in the input's `aria-describedby`, after the app's own description | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A), WAI-ARIA |
| [`number-input/invalid-state`](/docs/components/number-input/ax#ax-checklist) | Must | `aria-invalid` is there only while an error shows | None | WAI-ARIA |
| [`number-input/step-keys`](/docs/components/number-input/ax#ax-checklist) | Must | Up, Down, `Page Up` and `Page Down` step | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A), APG |
| [`number-input/caret-keys`](/docs/components/number-input/ax#ax-checklist) | Must | Every other key, `Home` and `End` too, stays the browser's | None | APG |
| [`number-input/says-steps`](/docs/components/number-input/ax#ax-checklist) | Must | The new number is announced once stepping pauses, and typing isn't | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`number-input/button-names`](/docs/components/number-input/ax#ax-checklist) | Must | Each button's name says what it does and to which field | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), APG |
| [`number-input/buttons-not-stops`](/docs/components/number-input/ax#ax-checklist) | Should | The buttons are native, and out of the Tab order | None | WAI-ARIA |
| [`number-input/button-at-limit`](/docs/components/number-input/ax#ax-checklist) | Must | A button that can't go further has `aria-disabled` | None | WAI-ARIA |
| [`number-input/heard-well`](/docs/components/number-input/ax#ax-checklist) | Should | NVDA, JAWS, Narrator, VoiceOver and TalkBack say the field, its error and each new number | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 4.1.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Number Input](/docs/components/number-input), where each rule is explained, with the sources it draws on
