---
title: Accessible Table Checklist (WCAG)
description: Every Table rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Table
---

Here's every rule for the [Table](/docs/components/table) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Table's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Table's checklist](/docs/components/table#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`table/contrast`](/docs/components/table/ui#ui-checklist) | Must | Text has at least 4.5:1 in headers, in messages, and in plain, striped, hovered and selected rows | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`table/sort-mark`](/docs/components/table/ui#ui-checklist) | Must | The sorted header has an arrow with at least 3:1, whose shape shows the direction without relying on color | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.1 (A), 1.4.11 (AA) |
| [`table/selected-mark`](/docs/components/table/ui#ui-checklist) | Must | A selected row shows a checked box with at least 3:1, and never a tint alone | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.1 (A), 1.4.11 (AA) |
| [`table/focus-visible`](/docs/components/table/ui#ui-checklist) | Must | Sort buttons, checkboxes, the region and the table itself show a focus ring with at least 3:1 | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 2.4.7, 1.4.11 (AA) |
| [`table/fits-screen`](/docs/components/table/ui#ui-checklist) | Must | At 320px wide the page never scrolls sideways, and a wide table scrolls in its own region, in a flex or grid parent too | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`table/cells-wrap`](/docs/components/table/ui#ui-checklist) | Must | Text in a cell wraps, so no cell is wider than a 320px screen | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`table/resizable`](/docs/components/table/ui#ui-checklist) | Must | It's sized in `rem`, and larger text or wider spacing clips nothing | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA), [1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) (AA) | Open Components, beyond WCAG 1.4.4, 1.4.12 (AA) |
| [`table/target-size`](/docs/components/table/ui#ui-checklist) | Must | Sort buttons and checkboxes are at least 24 × 24px | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`table/coarse-target-size`](/docs/components/table/ui#ui-checklist) | Should | With a coarse pointer, sort buttons and checkboxes are at least 44px tall | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | Open Components, beyond WCAG 2.5.8 (AA) |
| [`table/sticky-short-screens`](/docs/components/table/ui#ui-checklist) | Should | On a short screen, the header stops sticking | [2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) (AA) | Open Components, beyond WCAG 2.4.11 (AA) |
| [`table/forced-colors`](/docs/components/table/ui#ui-checklist) | Must | The arrow, the checkboxes, the lines and the focus ring stay visible in forced colors mode | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`table/tab-order`](/docs/components/table/ux#ux-checklist) | Must | Each control in a cell is its own tab stop, in reading order, and cells take no focus | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A), APG |
| [`table/scrolls-by-keyboard`](/docs/components/table/ux#ux-checklist) | Must | A region that scrolls takes focus, so the arrow keys reach every cell | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`table/focus-not-hidden`](/docs/components/table/ux#ux-checklist) | Must | No focused control is entirely hidden behind a sticky header or a sticky column | [2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) (AA) | WCAG 2.4.11 (AA) |
| [`table/sort-button`](/docs/components/table/ux#ux-checklist) | Must | A sortable header holds a button, named by the header's text | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A), APG |
| [`table/sort-announced`](/docs/components/table/ux#ux-checklist) | Must | A change of sort is announced politely, once the rows are there | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`table/select-named`](/docs/components/table/ux#ux-checklist) | Must | Each checkbox is named by its row, like "Select Ada Lovelace" | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`table/select-all-shown`](/docs/components/table/ux#ux-checklist) | Must | The header's checkbox selects the rows shown and no others, and is mixed when only some of them are selected | None | APG |
| [`table/selection-count`](/docs/components/table/ux#ux-checklist) | Must | The app shows how many rows are selected, and announces it | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`table/loading`](/docs/components/table/ux#ux-checklist) | Must | The start of loading and its end are announced, and with no rows yet, a row says it's loading | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`table/empty`](/docs/components/table/ux#ux-checklist) | Must | An empty table keeps its headers, and says it's empty in a row and out loud, with or without loading first | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`table/error`](/docs/components/table/ux#ux-checklist) | Must | A failure is shown in words in a row, and announced each time, a retry that fails again included | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`table/focus-after-removal`](/docs/components/table/ux#ux-checklist) | Must | When the control with focus goes with its row, focus moves to the table, unless the app moved it first | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`table/no-row-click`](/docs/components/table/ux#ux-checklist) | Must | No row has a click handler. A link or a button in it does the work | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`table/actions-named`](/docs/components/table/ux#ux-checklist) | Must | Each action's name says its row, like "Edit Ada Lovelace" | [2.4.6 Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) (AA) | Open Components, beyond WCAG 2.4.6 (AA) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`table/native-table`](/docs/components/table/ax#ax-checklist) | Must | It's a `<table>` with `<thead>`, `<tbody>`, `<tr>`, `<th>` and `<td>`, with no `grid` role, and no style changes their `display` | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`table/named`](/docs/components/table/ax#ax-checklist) | Must | A `<caption>` names the table | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`table/column-headers`](/docs/components/table/ax#ax-checklist) | Must | Every column has a header with text and `scope="col"`, even one hidden from sight | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`table/row-headers`](/docs/components/table/ax#ax-checklist) | Must | The first column is `<th scope="row">` | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`table/no-empty-header`](/docs/components/table/ax#ax-checklist) | Must | The cell above the checkboxes is a `<td>`, so no header is empty | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | Open Components, beyond WCAG 1.3.1 (A) |
| [`table/aria-sort`](/docs/components/table/ax#ax-checklist) | Must | Only the sorted header has `aria-sort` | None | WAI-ARIA |
| [`table/region-named`](/docs/components/table/ax#ax-checklist) | Must | While it scrolls, the region has a role and the caption's name | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 4.1.2 (A) |
| [`table/no-aria-selected`](/docs/components/table/ax#ax-checklist) | Must | Rows have no `aria-selected`, since the checkbox says it | None | WAI-ARIA |
| [`table/no-aria-busy`](/docs/components/table/ax#ax-checklist) | Should | It never sets `aria-busy`, which may hide the rows people are reading | None | WAI-ARIA |
| [`table/heard-as-table`](/docs/components/table/ax#ax-checklist) | Should | NVDA, JAWS, Narrator, VoiceOver and TalkBack say the table's name, its headers and the position in it | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 4.1.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Table](/docs/components/table), where each rule is explained, with the sources it draws on
