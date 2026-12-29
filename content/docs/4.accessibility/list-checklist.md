---
title: Accessible List Checklist (WCAG)
description: Every List rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: List
---

Here's every rule for the [List](/docs/components/list) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the List's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [List's checklist](/docs/components/list#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`list/contrast`](/docs/components/list/ui#ui-checklist) | Must | The label, the description and the detail have at least 4.5:1 against the background, on a hovered or pressed row too | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`list/current-visible`](/docs/components/list/ui#ui-checklist) | Must | The current row has a mark that isn't only a color, with at least 3:1 against the background | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.1 (A), 1.4.11 (AA) |
| [`list/focus-visible`](/docs/components/list/ui#ui-checklist) | Must | A row's link or button shows its focus around the whole row, with at least 3:1 against the background | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 2.4.7, 1.4.11 (AA) |
| [`list/fits-screen`](/docs/components/list/ui#ui-checklist) | Must | At 320px wide, long words wrap, the picture and the actions keep their size, and nothing scrolls sideways | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`list/target-size`](/docs/components/list/ui#ui-checklist) | Must | Everything people can press is at least 24 × 24px, or has the space around it | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`list/no-selection`](/docs/components/list/ux#ux-checklist) | Must | People don't select its rows, and none has `aria-selected` | None | WAI-ARIA |
| [`list/keyboard`](/docs/components/list/ux#ux-checklist) | Must | `Tab` reaches a row's link or button, then its actions, and the list adds no keys of its own | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`list/label-says-it`](/docs/components/list/ux#ux-checklist) | Must | A row's label alone says what the row opens | [2.4.4 Link Purpose (In Context)](https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html) (A) | Open Components, beyond WCAG 2.4.4 (A) |
| [`list/action-names`](/docs/components/list/ux#ux-checklist) | Must | Each action's name says which row it's for, like "Remove Ada Lovelace" | [2.4.6 Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) (AA) | Open Components, beyond WCAG 2.4.6 (AA) |
| [`list/load-more-focus`](/docs/components/list/ux#ux-checklist) | Must | After a load, focus is on the first new row's link or button. When rows have neither, it stays on the button, or goes to the list's heading once the button is gone | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`list/load-more-announced`](/docs/components/list/ux#ux-checklist) | Must | Each load says how many rows there are, once and politely | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`list/focus-after-removal`](/docs/components/list/ux#ux-checklist) | Must | When a row goes with the focus in it, focus goes to a row beside it, or to what replaced the list | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`list/reorder`](/docs/components/list/ux#ux-checklist) | Must | An app that lets people drag rows also has buttons that move them | [2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) (AA) | WCAG 2.5.7 (AA) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`list/list-role`](/docs/components/list/ax#ax-checklist) | Must | It's a `<ul>` or an `<ol>`, and it always has `role="list"` | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | Open Components, beyond WCAG 1.3.1 (A) |
| [`list/items`](/docs/components/list/ax#ax-checklist) | Must | Its only children are `<li>`s, one for each row | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`list/ordered`](/docs/components/list/ax#ax-checklist) | Should | It's an `<ol>` when another order would mean something else | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`list/named`](/docs/components/list/ax#ax-checklist) | Should | It takes its name from a heading or a `label`, and the page gives it one | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | Open Components, beyond WCAG 1.3.1 (A) |
| [`list/groups`](/docs/components/list/ax#ax-checklist) | Must | Each group of rows is a list of its own, named by a real heading | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`list/current-attribute`](/docs/components/list/ax#ax-checklist) | Must | The current row's link has `aria-current="page"`, a button there has `aria-current="true"`, and the `<li>` never has it | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`list/picture-decorative`](/docs/components/list/ax#ax-checklist) | Must | A picture that repeats the label is hidden from screen readers | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`list/reading-order`](/docs/components/list/ax#ax-checklist) | Must | A row's parts are in the DOM in the order they show | [1.3.2 Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) (A) | WCAG 1.3.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [List](/docs/components/list), where each rule is explained, with the sources it draws on
