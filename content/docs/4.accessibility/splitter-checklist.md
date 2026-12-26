---
title: Accessible Splitter Checklist (WCAG)
description: Every Splitter rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Splitter
---

Here's every rule for the [Splitter](/docs/components/splitter) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Splitter's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Splitter's checklist](/docs/components/splitter#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`splitter/handle-contrast`](/docs/components/splitter/ui#ui-checklist) | Must | The grip and the buttons' icons have at least 3:1 against the background, on hover too | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`splitter/focus-visible`](/docs/components/splitter/ui#ui-checklist) | Must | The handle shows a ring when it has focus from the keyboard, with at least 3:1 against the background | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 2.4.7 (AA), 1.4.11 (AA) |
| [`splitter/limit-look`](/docs/components/splitter/ui#ui-checklist) | Should | A button that can't go further looks off by more than its color | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | Open Components, beyond WCAG 1.4.1 (A) |
| [`splitter/target-size`](/docs/components/splitter/ui#ui-checklist) | Must | The area to press on the handle and each button are at least a whole 24 × 24px square, corners included | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`splitter/coarse-target-size`](/docs/components/splitter/ui#ui-checklist) | Should | With a coarse pointer, the area to press on the handle and each button are at least a whole 44 × 44px square | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | Open Components, beyond WCAG 2.5.8 (AA) |
| [`splitter/stays-inside`](/docs/components/splitter/ui#ui-checklist) | Must | The grip, the buttons and the focus ring never pass the Splitter's edge, folded or at any size, from a height of 96px side by side, or 136px with a coarse pointer | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`splitter/panels-scroll`](/docs/components/splitter/ui#ui-checklist) | Must | Each panel scrolls when its content doesn't fit, so larger text cuts nothing off | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA) | WCAG 1.4.4 (AA) |
| [`splitter/fits-screen`](/docs/components/splitter/ui#ui-checklist) | Must | On a screen that's 320px wide, the page never scrolls sideways | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`splitter/stacks`](/docs/components/splitter/ui#ui-checklist) | Must | Side by side panels stack when the Splitter is under 30rem wide, and both show, a folded one too | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`splitter/resizable-text`](/docs/components/splitter/ui#ui-checklist) | Must | It's sized in `rem`, so the handle grows with people's text | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA) | Open Components, beyond WCAG 1.4.4 (AA) |
| [`splitter/forced-colors`](/docs/components/splitter/ui#ui-checklist) | Must | The line, the grip and the focus ring stay visible in forced colors mode | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`splitter/press-steps`](/docs/components/splitter/ux#ux-checklist) | Must | A press on the handle shows two buttons, and each press on one is a step | [2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) (AA) | WCAG 2.5.7 (AA) |
| [`splitter/press-is-not-a-drag`](/docs/components/splitter/ux#ux-checklist) | Must | Pressing down resizes nothing, and neither does a wobble of a few pixels | [2.5.2 Pointer Cancellation](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html) (A) | WCAG 2.5.2 (A) |
| [`splitter/keyboard`](/docs/components/splitter/ux#ux-checklist) | Must | The arrows move by a step, `Page Up` and `Page Down` by four, and `Home` and `End` go to the limits | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A), APG |
| [`splitter/follows-arrow`](/docs/components/splitter/ux#ux-checklist) | Must | The handle goes where the arrow points, right to left and with one panel over the other too | None | Open Components, APG |
| [`splitter/keeps-focus`](/docs/components/splitter/ux#ux-checklist) | Must | Focus stays on the handle through a key, a press on a button and a drag | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`splitter/folds`](/docs/components/splitter/ux#ux-checklist) | Must | With `foldable`, `Enter`, a step past the limit and a drag past half of it fold the panel | None | Open Components, APG |
| [`splitter/way-back`](/docs/components/splitter/ux#ux-checklist) | Must | The handle stays while a panel is folded, and brings it back at its earlier size, by key and by press | None | Open Components, APG |
| [`splitter/folded-focus`](/docs/components/splitter/ux#ux-checklist) | Must | Nothing in a folded panel takes focus, and focus that was in it goes to the handle | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`splitter/language`](/docs/components/splitter/ux#ux-checklist) | Must | Its words come from `labels` and its percentage from `locale`, in the page's language | [3.1.2 Language of Parts](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html) (AA) | WCAG 3.1.2 (AA) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`splitter/native-range`](/docs/components/splitter/ax#ax-checklist) | Must | The handle is a native `<input type="range">`, and not a separator | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`splitter/name`](/docs/components/splitter/ax#ax-checklist) | Must | The handle has a name that says what it sizes, and two on a page have two names | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`splitter/value-text`](/docs/components/splitter/ax#ax-checklist) | Must | The handle says its size as a percentage, or that a panel is folded | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 4.1.2 (A) |
| [`splitter/button-names`](/docs/components/splitter/ax#ax-checklist) | Must | Each button is a native `<button>`, with a name that says what it does and to what | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`splitter/assistive-steps`](/docs/components/splitter/ax#ax-checklist) | Must | A change that assistive technology makes to the range is at least one step that way | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`splitter/heard-well`](/docs/components/splitter/ax#ax-checklist) | Should | NVDA, JAWS, Narrator, VoiceOver and TalkBack say the name and the size, and can change it | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 4.1.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Splitter](/docs/components/splitter), where each rule is explained, with the sources it draws on
