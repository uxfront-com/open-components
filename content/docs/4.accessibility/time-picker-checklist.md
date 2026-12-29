---
title: Accessible Time Picker Checklist (WCAG)
description: Every Time Picker rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Time Picker
---

Here's every rule for the [Time Picker](/docs/components/time-picker) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Time Picker's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Time Picker's checklist](/docs/components/time-picker#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`time-picker/contrast`](/docs/components/time-picker/ui#ui-checklist) | Must | The typed time, the list's times, the line and the error have at least 4.5:1 | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`time-picker/boundary-contrast`](/docs/components/time-picker/ui#ui-checklist) | Must | The field's border and the button's icon have at least 3:1 against what's around them, with an error too | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`time-picker/focus-visible`](/docs/components/time-picker/ui#ui-checklist) | Must | The field shows that it has focus, with at least 3:1 | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 2.4.7 (AA), 1.4.11 (AA) |
| [`time-picker/error-look`](/docs/components/time-picker/ui#ui-checklist) | Must | An error is in words, and never a color alone | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`time-picker/taken-look`](/docs/components/time-picker/ui#ui-checklist) | Must | A taken time has its reason in words beside it, and both have at least 4.5:1 | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | Open Components, beyond WCAG 1.4.3 (AA) |
| [`time-picker/highlight-look`](/docs/components/time-picker/ui#ui-checklist) | Must | The picked time has a check mark and the highlighted one an outline, each with at least 3:1 | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`time-picker/target-size`](/docs/components/time-picker/ui#ui-checklist) | Must | The input, the button and each time are at least 24 × 24px, at every size | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`time-picker/coarse-target-size`](/docs/components/time-picker/ui#ui-checklist) | Should | With a coarse pointer, the button's hit area and each time grow to 44px | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | Open Components, beyond WCAG 2.5.8 (AA) |
| [`time-picker/fits-screen`](/docs/components/time-picker/ui#ui-checklist) | Must | Nothing scrolls sideways at 320px, and the list fits the room there is | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`time-picker/resizable`](/docs/components/time-picker/ui#ui-checklist) | Must | It's sized in `rem`, and larger text or wider text spacing cuts nothing off | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA), [1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) (AA) | Open Components, beyond WCAG 1.4.4 (AA), 1.4.12 (AA) |
| [`time-picker/forced-colors`](/docs/components/time-picker/ui#ui-checklist) | Must | The border, the icon, the error, the highlight and the focus ring stay visible in forced colors | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`time-picker/typing-works`](/docs/components/time-picker/ux#ux-checklist) | Must | Every time can be typed, with no need for the list | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`time-picker/any-minute`](/docs/components/time-picker/ux#ux-checklist) | Must | The list suggests, and a time that isn't in it is as good | None | APG |
| [`time-picker/says-format`](/docs/components/time-picker/ux#ux-checklist) | Must | An example time shows under the field before people type, never as a placeholder, and it's one the field takes | [3.3.2 Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) (A) | WCAG 3.3.2 (A) |
| [`time-picker/leaves-text-alone`](/docs/components/time-picker/ux#ux-checklist) | Must | Nothing changes the text while people type, and focus never moves on by itself | [3.2.2 On Input](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html) (A) | Open Components, beyond WCAG 3.2.2 (A) |
| [`time-picker/error-text`](/docs/components/time-picker/ux#ux-checklist) | Must | An error says what's wrong and how to fix it, with the limit, the reason or a time the field takes | [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) (A), [3.3.3 Error Suggestion](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html) (AA) | WCAG 3.3.1 (A), 3.3.3 (AA) |
| [`time-picker/opens-on-request`](/docs/components/time-picker/ux#ux-checklist) | Must | The arrow keys, the button and typing open the list, and focus never does | [3.2.1 On Focus](https://www.w3.org/WAI/WCAG22/Understanding/on-focus.html) (A) | WCAG 3.2.1 (A) |
| [`time-picker/keys`](/docs/components/time-picker/ux#ux-checklist) | Must | Down, Up, `Alt` with either, `Enter`, `Tab` and `Escape` work as in a combobox | None | APG |
| [`time-picker/keeps-focus`](/docs/components/time-picker/ux#ux-checklist) | Must | Focus stays in the field as the list opens, after a pick and after `Escape` | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A), APG |
| [`time-picker/taken-times`](/docs/components/time-picker/ux#ux-checklist) | Must | A taken time stays in the list, can be reached and can't be picked | None | APG |
| [`time-picker/ranges`](/docs/components/time-picker/ux#ux-checklist) | Must | A range is two Time Pickers in a named group, and the app says when the end is on the next day | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`time-picker/language`](/docs/components/time-picker/ux#ux-checklist) | Must | The line and the list have `lang`, and `labels` and each `reason` are in that language | [3.1.2 Language of Parts](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html) (AA) | WCAG 3.1.2 (AA) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`time-picker/combobox`](/docs/components/time-picker/ax#ax-checklist) | Must | With the script, it's one native text input with the `combobox` role | None | APG |
| [`time-picker/named`](/docs/components/time-picker/ax#ax-checklist) | Must | The input, the list, the button and each time have a name | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`time-picker/described`](/docs/components/time-picker/ax#ax-checklist) | Must | The line is in the input's `aria-describedby`, after the app's own description | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A), WAI-ARIA |
| [`time-picker/invalid-state`](/docs/components/time-picker/ax#ax-checklist) | Must | `aria-invalid` is there only while an error shows | None | WAI-ARIA |
| [`time-picker/active-option`](/docs/components/time-picker/ax#ax-checklist) | Must | `aria-activedescendant` names the highlighted time, and is gone with the highlight | None | WAI-ARIA, APG |
| [`time-picker/option-state`](/docs/components/time-picker/ax#ax-checklist) | Must | `aria-selected` is on the field's time, and `aria-disabled` on each taken one | None | WAI-ARIA |
| [`time-picker/count-announced`](/docs/components/time-picker/ax#ax-checklist) | Should | Once typing pauses, the number of times left is announced | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`time-picker/heard-well`](/docs/components/time-picker/ax#ax-checklist) | Should | NVDA, JAWS, Narrator, VoiceOver and TalkBack say the field, its line, the highlighted time and a taken time's reason | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 4.1.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Time Picker](/docs/components/time-picker), where each rule is explained, with the sources it draws on
