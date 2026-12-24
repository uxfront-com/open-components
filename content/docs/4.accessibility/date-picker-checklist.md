---
title: Accessible Date Picker Checklist (WCAG)
description: Every Date Picker rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Date Picker
---

Here's every rule for the [Date Picker](/docs/components/date-picker) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Date Picker's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Date Picker's checklist](/docs/components/date-picker#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`date-picker/contrast`](/docs/components/date-picker/ui#ui-checklist) | Must | The typed date, the labels of the two ends, the line and the error have at least 4.5:1 | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`date-picker/boundary-contrast`](/docs/components/date-picker/ui#ui-checklist) | Must | The field's border and the button's icon have at least 3:1 against what's around them, with an error too | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`date-picker/focus-visible`](/docs/components/date-picker/ui#ui-checklist) | Must | Each input and the button show a focus ring of their own, with at least 3:1 | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 2.4.7 (AA), 1.4.11 (AA) |
| [`date-picker/error-look`](/docs/components/date-picker/ui#ui-checklist) | Must | An error is in words, and never a color alone | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`date-picker/target-size`](/docs/components/date-picker/ui#ui-checklist) | Must | The inputs and the button are at least 24 × 24px, at every size | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`date-picker/coarse-target-size`](/docs/components/date-picker/ui#ui-checklist) | Should | With a coarse pointer, the button's hit area grows to 44px | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | Open Components, beyond WCAG 2.5.8 (AA) |
| [`date-picker/fits-screen`](/docs/components/date-picker/ui#ui-checklist) | Must | Nothing scrolls sideways at 320px, and the two ends of a range stack when there's no room for both | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`date-picker/resizable`](/docs/components/date-picker/ui#ui-checklist) | Must | It's sized in `rem`, and larger text or wider text spacing cuts nothing off | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA), [1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) (AA) | Open Components, beyond WCAG 1.4.4 (AA), 1.4.12 (AA) |
| [`date-picker/forced-colors`](/docs/components/date-picker/ui#ui-checklist) | Must | The border, the icon, the error and the focus ring stay visible in forced colors | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`date-picker/typing-works`](/docs/components/date-picker/ux#ux-checklist) | Must | Every date can be typed, with no need for the calendar | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`date-picker/says-format`](/docs/components/date-picker/ux#ux-checklist) | Must | An example date shows under the field before people type, and never as a placeholder | [3.3.2 Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) (A) | WCAG 3.3.2 (A) |
| [`date-picker/leaves-text-alone`](/docs/components/date-picker/ux#ux-checklist) | Must | Nothing changes the text while people type, and focus never moves on by itself | [3.2.2 On Input](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html) (A) | Open Components, beyond WCAG 3.2.2 (A) |
| [`date-picker/error-text`](/docs/components/date-picker/ux#ux-checklist) | Must | An error says what's wrong and how to fix it, with the limit or the reason | [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) (A), [3.3.3 Error Suggestion](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html) (AA) | WCAG 3.3.1 (A), 3.3.3 (AA) |
| [`date-picker/opens-by-button`](/docs/components/date-picker/ux#ux-checklist) | Must | Only the button opens the calendar, and focus never does | [3.2.1 On Focus](https://www.w3.org/WAI/WCAG22/Understanding/on-focus.html) (A) | WCAG 3.2.1 (A) |
| [`date-picker/opens-on-day`](/docs/components/date-picker/ux#ux-checklist) | Must | Opening puts focus on the picked day, or else on today, and a range that isn't right yet opens on the month of an end that is | None | APG |
| [`date-picker/closes-on-pick`](/docs/components/date-picker/ux#ux-checklist) | Must | Picking a day closes the popup, the day that's already picked too, and with `range` the second press does | None | APG |
| [`date-picker/returns-focus`](/docs/components/date-picker/ux#ux-checklist) | Must | After a pick, `Escape` or Close, focus is on the button | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A), APG |
| [`date-picker/range-labels`](/docs/components/date-picker/ux#ux-checklist) | Must | Each end of a range has its own input, with a visible label | [3.3.2 Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) (A) | WCAG 3.3.2 (A) |
| [`date-picker/range-order`](/docs/components/date-picker/ux#ux-checklist) | Must | A typed end before its start is an error on the end, and the two are never swapped | [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) (A) | WCAG 3.3.1 (A) |
| [`date-picker/range-missing`](/docs/components/date-picker/ux#ux-checklist) | Must | A range with one end stops the form, and says which end is missing once the form is checked | [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) (A) | WCAG 3.3.1 (A) |
| [`date-picker/language`](/docs/components/date-picker/ux#ux-checklist) | Must | The line has `lang`, `labels` and each `reason` are in that language, and a new `locale` writes the same date again | [3.1.2 Language of Parts](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html) (AA) | WCAG 3.1.2 (AA) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`date-picker/named`](/docs/components/date-picker/ax#ax-checklist) | Must | Each input has a name, and a range is a named group | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A), [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 4.1.2 (A), 1.3.1 (A) |
| [`date-picker/described`](/docs/components/date-picker/ax#ax-checklist) | Must | The line is in each input's `aria-describedby`, after the app's own description | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A), WAI-ARIA |
| [`date-picker/invalid-state`](/docs/components/date-picker/ax#ax-checklist) | Must | `aria-invalid` is on the input that's wrong, and only while its error shows | None | WAI-ARIA |
| [`date-picker/button-name`](/docs/components/date-picker/ax#ax-checklist) | Must | The button's name says what it does, then the picked date in full | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), APG |
| [`date-picker/button-popup`](/docs/components/date-picker/ax#ax-checklist) | Must | The button is native, comes after the inputs and has `aria-haspopup="dialog"` | None | WAI-ARIA |
| [`date-picker/popup-named`](/docs/components/date-picker/ax#ax-checklist) | Must | The popup is a dialog with a name | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`date-picker/heard-well`](/docs/components/date-picker/ax#ax-checklist) | Should | NVDA, JAWS, Narrator, VoiceOver and TalkBack say the field, its line and the picked date | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 4.1.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Date Picker](/docs/components/date-picker), where each rule is explained, with the sources it draws on
