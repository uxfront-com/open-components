---
title: Accessible Toast Checklist (WCAG)
description: Every Toast rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Toast
---

Here's every rule for the [Toast](/docs/components/toast) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Toast's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Toast's checklist](/docs/components/toast#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`toast/type-not-color`](/docs/components/toast/ui#ui-checklist) | Must | Each type shows by its icon's shape and is said in words, never by color alone | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`toast/contrast`](/docs/components/toast/ui#ui-checklist) | Must | Its text has 4.5:1 against the toast, and its icons, close button and border have 3:1 | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.3, 1.4.11 (AA) |
| [`toast/target-size`](/docs/components/toast/ui#ui-checklist) | Must | Its close button and its action are at least 24 × 24px | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`toast/reflow`](/docs/components/toast/ui#ui-checklist) | Must | It fits a screen 320px wide and 400% zoom, and wider text spacing clips nothing | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA), [1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) (AA) | WCAG 1.4.10, 1.4.12 (AA) |
| [`toast/reduced-motion`](/docs/components/toast/ui#ui-checklist) | Must | Nothing slides when `prefers-reduced-motion` is `reduce`, and a toast only fades in | [2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) (AAA) | Open Components, beyond WCAG 2.3.3 (AAA) |
| [`toast/forced-colors`](/docs/components/toast/ui#ui-checklist) | Must | Each toast's border, icon, close button and focus ring stay visible in forced colors mode | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`toast/persistent-fact`](/docs/components/toast/ux#ux-checklist) | Must | What a toast that closes on its own says also shows somewhere that doesn't go away, like the control's own state | [2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) (A) | WCAG 2.2.1 (A) |
| [`toast/polite`](/docs/components/toast/ux#ux-checklist) | Must | It's announced politely, through a live region that's already in the page, and never as an alert or assertively | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`toast/announce-once`](/docs/components/toast/ux#ux-checklist) | Must | Each toast is announced once, as it shows, with its type, its message and a hint for its action, and never its close button | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA), Open Components |
| [`toast/no-focus`](/docs/components/toast/ux#ux-checklist) | Must | Showing a toast never moves focus | [3.2.1 On Focus](https://www.w3.org/WAI/WCAG22/Understanding/on-focus.html) (A), [3.2.2 On Input](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html) (A) | WCAG 3.2.1, 3.2.2 (A) |
| [`toast/in-modal`](/docs/components/toast/ux#ux-checklist) | Must | While a modal Dialog is open, the stack and the region it announces through are inside the Dialog on top | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A), [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 2.1.1 (A), 4.1.3 (AA) |
| [`toast/landmark`](/docs/components/toast/ux#ux-checklist) | Must | The stack is a `region` named "Notifications", there only while toasts show | None | WAI-ARIA |
| [`toast/keyboard`](/docs/components/toast/ux#ux-checklist) | Must | Its action and close button are reached with `Tab`, and `Escape` closes the toast that has focus and goes no further | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`toast/return-focus`](/docs/components/toast/ux#ux-checklist) | Must | When a toast with focus closes, focus goes to the next toast, or else back where it was | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`toast/close-button`](/docs/components/toast/ux#ux-checklist) | Must | Every toast has a close button that's always visible | [2.2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) (A), [2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) (AA) | WCAG 2.2.2 (A), 2.5.7 (AA) |
| [`toast/persist-actions`](/docs/components/toast/ux#ux-checklist) | Must | A toast with an action, or of type `warning` or `error`, never closes on its own | [2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) (A) | WCAG 2.2.1 (A), Open Components |
| [`toast/action-elsewhere`](/docs/components/toast/ux#ux-checklist) | Must | Every action in a toast can still be done once the toast has gone, in the page, in a history or with a shortcut | [2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) (A) | WCAG 2.2.1 (A) |
| [`toast/adjustable-time`](/docs/components/toast/ux#ux-checklist) | Must | People can turn auto-dismiss off, or make it at least ten times longer, from a setting the app gives them | [2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) (A) | WCAG 2.2.1 (A) |
| [`toast/reading-time`](/docs/components/toast/ux#ux-checklist) | Should | A toast that closes on its own shows for at least 6 seconds, and longer for longer text | [2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) (A) | Open Components, beyond WCAG 2.2.1 (A) |
| [`toast/pause-on-hover-focus`](/docs/components/toast/ux#ux-checklist) | Must | No toast closes while the pointer is over the stack or focus is in it, and each gets its full time again after | [2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) (A) | Open Components, beyond WCAG 2.2.1 (A) |
| [`toast/pause-in-background`](/docs/components/toast/ux#ux-checklist) | Should | No toast closes while the page is hidden or the window doesn't have focus | [2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) (A) | Open Components, beyond WCAG 2.2.1 (A) |
| [`toast/swipe-alternative`](/docs/components/toast/ux#ux-checklist) | Must | A toast people can swipe away can also be closed with a single press | [2.5.1 Pointer Gestures](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html) (A), [2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) (AA) | WCAG 2.5.1 (A), 2.5.7 (AA) |
| [`toast/not-obscure-focus`](/docs/components/toast/ux#ux-checklist) | Must | A toast never entirely covers what has focus, and stays above the on-screen keyboard, safe areas and the app's sticky footer | [2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) (AA) | WCAG 2.4.11 (AA) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`toast/role-and-name`](/docs/components/toast/ax#ax-checklist) | Must | The stack can be found by its role and name alone, with `getByRole("region", { name })`, and each toast is a list item that holds its message | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [Toast](/docs/components/toast), where each rule is explained, with the sources it draws on
