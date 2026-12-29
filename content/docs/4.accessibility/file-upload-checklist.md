---
title: Accessible File Upload Checklist (WCAG)
description: Every File Upload rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: File Upload
---

Here's every rule for the [File Upload](/docs/components/file-upload) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the File Upload's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [File Upload's checklist](/docs/components/file-upload#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`file-upload/contrast`](/docs/components/file-upload/ui#ui-checklist) | Must | The words, the files' names and sizes, and the errors have at least 4.5:1 | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`file-upload/boundary-contrast`](/docs/components/file-upload/ui#ui-checklist) | Must | The area's edge, at rest and with files over it, the button's edge, the icons and the bar have at least 3:1 against what's around them | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |
| [`file-upload/focus-visible`](/docs/components/file-upload/ui#ui-checklist) | Must | Each button and link shows a focus ring of its own, with at least 3:1 | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 2.4.7 (AA), 1.4.11 (AA) |
| [`file-upload/state-look`](/docs/components/file-upload/ui#ui-checklist) | Must | An error and a finished file say so in words, and never by a color alone | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`file-upload/drag-look`](/docs/components/file-upload/ui#ui-checklist) | Must | With files over it, the area changes more than its color | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`file-upload/target-size`](/docs/components/file-upload/ui#ui-checklist) | Must | Every button is at least 24 × 24px, at every size | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`file-upload/coarse-target-size`](/docs/components/file-upload/ui#ui-checklist) | Should | With a coarse pointer, each button's hit area grows to 44px | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | Open Components, beyond WCAG 2.5.8 (AA) |
| [`file-upload/fits-screen`](/docs/components/file-upload/ui#ui-checklist) | Must | Nothing scrolls sideways at 320px | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`file-upload/resizable`](/docs/components/file-upload/ui#ui-checklist) | Must | It's sized in `rem`, and larger text or wider text spacing cuts nothing off | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA), [1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) (AA) | Open Components, beyond WCAG 1.4.4 (AA), 1.4.12 (AA) |
| [`file-upload/forced-colors`](/docs/components/file-upload/ui#ui-checklist) | Must | The area, the icons, the bar, the errors and the focus ring stay visible in forced colors | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`file-upload/choose-button`](/docs/components/file-upload/ux#ux-checklist) | Must | A button opens the picker with one press, `Enter` or `Space`, once each | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A), [2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) (AA) | WCAG 2.1.1 (A), 2.5.7 (AA) |
| [`file-upload/focus-after-remove`](/docs/components/file-upload/ux#ux-checklist) | Must | Focus goes to the next file's button, then the one before, then the Choose button | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`file-upload/says-limits`](/docs/components/file-upload/ux#ux-checklist) | Must | The Field's hint gives the types, the size and the count before people choose | [3.3.2 Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) (A) | WCAG 3.3.2 (A) |
| [`file-upload/error-text`](/docs/components/file-upload/ux#ux-checklist) | Must | An error names each file and the limit it broke | [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) (A), [3.3.3 Error Suggestion](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html) (AA) | WCAG 3.3.1 (A), 3.3.3 (AA) |
| [`file-upload/error-place`](/docs/components/file-upload/ux#ux-checklist) | Must | A refused file's error is under the area, a failed upload's in its row, and the field's own in the Field | [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) (A) | WCAG 3.3.1 (A) |
| [`file-upload/required`](/docs/components/file-upload/ux#ux-checklist) | Must | An empty `required` one stops its form, says so and takes focus when it's the first with a problem. A file already on the server counts | [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) (A) | WCAG 3.3.1 (A) |
| [`file-upload/announces-outcomes`](/docs/components/file-upload/ux#ux-checklist) | Must | Files that are added, refused, removed, failed and finished are announced, and a failure has its file's name | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`file-upload/retry`](/docs/components/file-upload/ux#ux-checklist) | Must | A failed file has a Try again button, and focus stays on that file as it starts over | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`file-upload/language`](/docs/components/file-upload/ux#ux-checklist) | Must | Its words come from `labels`, and its numbers and sizes from `locale`, in the page's language | [3.1.2 Language of Parts](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html) (AA) | WCAG 3.1.2 (AA) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`file-upload/button-name`](/docs/components/file-upload/ax#ax-checklist) | Must | The button's name starts with its visible words, then has the field's label, and never changes with the files | [2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) (A), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 2.5.3 (A), 4.1.2 (A) |
| [`file-upload/described`](/docs/components/file-upload/ax#ax-checklist) | Must | The button's `aria-describedby` has the Field's hint and error, then the component's message | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`file-upload/invalid-state`](/docs/components/file-upload/ax#ax-checklist) | Must | `aria-invalid` is on the native input, never on the button | None | WAI-ARIA |
| [`file-upload/list-semantics`](/docs/components/file-upload/ax#ax-checklist) | Must | The files are a named list, with one item each | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`file-upload/row-names`](/docs/components/file-upload/ax#ax-checklist) | Must | Each button in a row has its file's name in its own | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`file-upload/progress-named`](/docs/components/file-upload/ax#ax-checklist) | Must | Each bar has a name with its file's name in it | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`file-upload/picture-alt`](/docs/components/file-upload/ax#ax-checklist) | Must | A file's picture has an empty `alt`, since its name is beside it | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`file-upload/heard-well`](/docs/components/file-upload/ax#ax-checklist) | Should | NVDA, JAWS, Narrator, VoiceOver and TalkBack say the button, the list and each message | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | Open Components, beyond WCAG 4.1.3 (AA) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [File Upload](/docs/components/file-upload), where each rule is explained, with the sources it draws on
