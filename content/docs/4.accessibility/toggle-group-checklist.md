---
title: Accessible Toggle Group Checklist (WCAG)
description: Every Toggle Group rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Toggle Group
---

Here's every rule for the [Toggle Group](/docs/components/toggle-group) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Toggle Group's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Toggle Group's checklist](/docs/components/toggle-group#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`toggle-group/text-contrast`](/docs/components/toggle-group/ui#ui-checklist) | Must | Each label has a contrast of 4.5:1 against its item, on and off, at rest, hovered, focused and held, in every color and variant | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`toggle-group/on-is-visible`](/docs/components/toggle-group/ui#ui-checklist) | Must | An item that's on differs from one that's off by its shape, a border or an icon, or by 3:1 between the two fills | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`toggle-group/state-contrast`](/docs/components/toggle-group/ui#ui-checklist) | Must | Icons, the focus ring and whatever else shows a state have 3:1 against what's beside them | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`toggle-group/on-is-not-hover`](/docs/components/toggle-group/ui#ui-checklist) | Must | An item that's on never looks like one that's off under the pointer | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | Open Components, beyond WCAG 1.4.1 (A) |
| [`toggle-group/focus-visible`](/docs/components/toggle-group/ui#ui-checklist) | Must | When an item has keyboard focus, it shows a ring at least 2px thick outside it, and whether it's on still shows | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA) | WCAG 2.4.7 (AA) |
| [`toggle-group/target-size`](/docs/components/toggle-group/ui#ui-checklist) | Must | Each item is at least 24 × 24 CSS px at every size, icon-only included | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`toggle-group/wraps`](/docs/components/toggle-group/ui#ui-checklist) | Must | A row of items wraps, and at 320 CSS px nothing scrolls sideways | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`toggle-group/long-labels`](/docs/components/toggle-group/ui#ui-checklist) | Must | A long label wraps inside its item and is never cut off | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | Open Components, beyond WCAG 1.4.10 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`toggle-group/one-on`](/docs/components/toggle-group/ux#ux-checklist) | Must | With one on, the group is a `radiogroup` of native radios that share a `name` | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), WAI-ARIA, APG |
| [`toggle-group/several-on`](/docs/components/toggle-group/ux#ux-checklist) | Must | With `multiple`, each item is a `<button type="button">` with `aria-pressed`, in a `group` | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), WAI-ARIA, APG |
| [`toggle-group/label-stays`](/docs/components/toggle-group/ux#ux-checklist) | Must | An item's label is the same on and off | None | APG |
| [`toggle-group/group-name`](/docs/components/toggle-group/ux#ux-checklist) | Must | The group has a name that says what it sets | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 1.3.1, 4.1.2 (A), WAI-ARIA |
| [`toggle-group/item-name`](/docs/components/toggle-group/ux#ux-checklist) | Must | Each item has a text label, icon-only or not, and its name holds the words people see | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A), [2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) (A), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 1.1.1, 2.5.3, 4.1.2 (A) |
| [`toggle-group/icons-hidden`](/docs/components/toggle-group/ux#ux-checklist) | Must | Icons are hidden from assistive technologies | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`toggle-group/tab-stops`](/docs/components/toggle-group/ux#ux-checklist) | Must | With one on, the group is one tab stop, and with `multiple`, each enabled item is one | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A), APG |
| [`toggle-group/arrow-keys`](/docs/components/toggle-group/ux#ux-checklist) | Must | With one on, `ArrowDown` and `ArrowUp` move to the next and previous enabled item and pick it | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A), APG |
| [`toggle-group/space-and-enter`](/docs/components/toggle-group/ux#ux-checklist) | Must | With `multiple`, `Space` and `Enter` turn the focused item on and off | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A), APG |
| [`toggle-group/in-a-toolbar`](/docs/components/toggle-group/ux#ux-checklist) | Must | In a toolbar, the arrow keys only move, and `Space` or `Enter` picks | None | APG |
| [`toggle-group/no-surprises`](/docs/components/toggle-group/ux#ux-checklist) | Must | A change never leaves the page, submits a form or moves focus, unless people were told first | [3.2.2 On Input](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html) (A) | WCAG 3.2.2 (A) |
| [`toggle-group/slow-views`](/docs/components/toggle-group/ux#ux-checklist) | Should | With one on, a view that's slow to load waits until people stop moving | [3.2.2 On Input](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html) (A) | Open Components, beyond WCAG 3.2.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Toggle Group](/docs/components/toggle-group), where each rule is explained, with the sources it draws on
