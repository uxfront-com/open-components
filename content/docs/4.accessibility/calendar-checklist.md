---
title: Accessible Calendar Checklist (WCAG)
description: Every Calendar rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Calendar
---

Here's every rule for the [Calendar](/docs/components/calendar) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Calendar's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Calendar's checklist](/docs/components/calendar#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`calendar/contrast`](/docs/components/calendar/ui#ui-checklist) | Must | Day numbers, weekday names, the title and the message have at least 4.5:1, in every state people can pick, hovered too | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`calendar/selected-mark`](/docs/components/calendar/ui#ui-checklist) | Must | A picked day has a mark with at least 3:1 against what's around it, so color never says it alone | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.1 (A), 1.4.11 (AA) |
| [`calendar/today-mark`](/docs/components/calendar/ui#ui-checklist) | Must | Today has a mark of its own with at least 3:1, which still shows when the day is picked too | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.1 (A), 1.4.11 (AA) |
| [`calendar/range-mark`](/docs/components/calendar/ui#ui-checklist) | Must | A mark with at least 3:1 joins the days of a range, and its ends look different from its middle | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.1 (A), 1.4.11 (AA) |
| [`calendar/unavailable-look`](/docs/components/calendar/ui#ui-checklist) | Must | An unavailable day looks different without color, and a booked one looks different from the rest | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`calendar/focus-visible`](/docs/components/calendar/ui#ui-checklist) | Must | Days, buttons and selects show a focus ring with at least 3:1 | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 2.4.7 (AA), 1.4.11 (AA) |
| [`calendar/forced-colors`](/docs/components/calendar/ui#ui-checklist) | Must | Every state's mark and the focus ring stay visible in forced colors | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |
| [`calendar/fits-screen`](/docs/components/calendar/ui#ui-checklist) | Must | Nothing scrolls sideways at 320px, and two months stack when there's no room for both | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`calendar/target-size`](/docs/components/calendar/ui#ui-checklist) | Must | Each day and each button is at least 24 × 24px | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`calendar/coarse-target-size`](/docs/components/calendar/ui#ui-checklist) | Should | With a coarse pointer, days grow toward 44px, as far as the screen has room | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | Open Components, beyond WCAG 2.5.8 (AA) |
| [`calendar/resizable`](/docs/components/calendar/ui#ui-checklist) | Must | It's sized in `rem`, and larger text or wider text spacing cuts nothing off | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA), [1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) (AA) | Open Components, beyond WCAG 1.4.4 (AA), 1.4.12 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`calendar/one-tab-stop`](/docs/components/calendar/ux#ux-checklist) | Must | The days always have one tab stop: the picked day, past a limit too, or today, or the first one people can reach | None | APG |
| [`calendar/arrow-keys`](/docs/components/calendar/ux#ux-checklist) | Must | The arrow keys move by a day and by a week | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A), APG |
| [`calendar/home-end`](/docs/components/calendar/ux#ux-checklist) | Should | `Home` and `End` go to the first and the last day of the week | None | APG |
| [`calendar/page-keys`](/docs/components/calendar/ux#ux-checklist) | Must | `PageUp` and `PageDown` move a month, and a year with `Shift`, to the same day or the month's last | None | APG |
| [`calendar/unavailable-reachable`](/docs/components/calendar/ux#ux-checklist) | Must | The keys reach unavailable days | None | APG |
| [`calendar/unavailable-inert`](/docs/components/calendar/ux#ux-checklist) | Must | An unavailable day has `aria-disabled="true"`, and pressing it picks nothing | None | WAI-ARIA |
| [`calendar/range-presses`](/docs/components/calendar/ux#ux-checklist) | Must | Two presses pick a range in either order, with no dragging | [2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) (AA) | WCAG 2.5.7 (AA) |
| [`calendar/range-hint`](/docs/components/calendar/ux#ux-checklist) | Must | After the first press, people see and hear that the range wants an end date | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`calendar/announces-pick`](/docs/components/calendar/ux#ux-checklist) | Must | The picked date or range is announced | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`calendar/announces-month`](/docs/components/calendar/ux#ux-checklist) | Must | A button or a select that changes the month announces it, and a key doesn't | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`calendar/language`](/docs/components/calendar/ux#ux-checklist) | Must | The root has `lang`, and `labels` and each `reason` are in that language | [3.1.2 Language of Parts](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html) (AA) | WCAG 3.1.2 (AA) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`calendar/grid-role`](/docs/components/calendar/ax#ax-checklist) | Must | Each month is a native table with `role="grid"`, and each day is a `<button>` in its cell | None | WAI-ARIA, APG |
| [`calendar/grid-named`](/docs/components/calendar/ax#ax-checklist) | Must | Each grid is named by its month and year | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), APG |
| [`calendar/group-named`](/docs/components/calendar/ax#ax-checklist) | Must | The root is a group, named for what the date is | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`calendar/day-name`](/docs/components/calendar/ax#ax-checklist) | Must | A day's name is its weekday and full date, then today, picked or its place in the range, then why it's unavailable | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`calendar/selected-state`](/docs/components/calendar/ax#ax-checklist) | Must | Every day's cell has `aria-selected`, and a grid for ranges has `aria-multiselectable` | None | WAI-ARIA |
| [`calendar/today-state`](/docs/components/calendar/ax#ax-checklist) | Must | Today's cell has `aria-current="date"` | None | WAI-ARIA |
| [`calendar/heard-well`](/docs/components/calendar/ax#ax-checklist) | Should | NVDA, JAWS, Narrator, VoiceOver and TalkBack say each day's date and state, and the month | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 4.1.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Calendar](/docs/components/calendar), where each rule is explained, with the sources it draws on
