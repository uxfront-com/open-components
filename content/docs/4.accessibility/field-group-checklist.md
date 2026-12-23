---
title: Accessible Field Group Checklist (WCAG)
description: Every Field Group rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Field Group
---

Here's every rule for the [Field Group](/docs/components/field-group) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Field Group's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Field Group's checklist](/docs/components/field-group#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`field-group/focus-on-top`](/docs/components/field-group/ui#ui-checklist) | Must | The whole ring of a focused control shows over its neighbors, whether it's first, in the middle or last | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA) | WCAG 2.4.7 (AA) |
| [`field-group/focus-contrast`](/docs/components/field-group/ui#ui-checklist) | Must | The ring has 3:1 against what's beside it, on a neighbor of its own color too | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`field-group/error-on-top`](/docs/components/field-group/ui#ui-checklist) | Must | All four sides of an error's border show | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`field-group/line-contrast`](/docs/components/field-group/ui#ui-checklist) | Must | The line between two solid buttons of one color has 3:1 against both fills, at rest and with either one hovered or pressed, and beside a disabled one it has 3:1 against the enabled one's fill | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |
| [`field-group/reflow`](/docs/components/field-group/ui#ui-checklist) | Must | At 320 CSS px every control is on screen and nothing scrolls sideways, so a row that may not fit becomes a column | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`field-group/target-size`](/docs/components/field-group/ui#ui-checklist) | Must | Each control has 24 × 24 CSS px that no neighbor covers | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`field-group/touch-area`](/docs/components/field-group/ui#ui-checklist) | Must | The larger touch area of a control stops at its neighbor | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | Open Components, beyond WCAG 2.5.8 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`field-group/role-with-name`](/docs/components/field-group/ux#ux-checklist) | Must | With a name it's a `group`, and without one it has no role | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A), WAI-ARIA |
| [`field-group/name-when-needed`](/docs/components/field-group/ux#ux-checklist) | Must | It has a name when its controls' own names don't say what they do together | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`field-group/control-names`](/docs/components/field-group/ux#ux-checklist) | Must | Each control has a name that makes sense without the group's | [3.3.2 Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) (A), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 3.3.2, 4.1.2 (A) |
| [`field-group/text-is-extra`](/docs/components/field-group/ux#ux-checklist) | Must | What joined text says is in the control's name or hint too | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A), [3.3.2 Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) (A) | WCAG 1.3.1, 3.3.2 (A) |
| [`field-group/split-button`](/docs/components/field-group/ux#ux-checklist) | Must | In a split button, the menu's button has a name of its own that says what the menu holds | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), APG |
| [`field-group/field-around`](/docs/components/field-group/ux#ux-checklist) | Must | A Field with a label, a hint or an error goes around the group and belongs to its main control, the others name themselves, and a Field inside the group has no text | [3.3.2 Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) (A) | WCAG 3.3.2 (A) |
| [`field-group/error-on-control`](/docs/components/field-group/ux#ux-checklist) | Must | An error is on the control it's about, and two controls that can each be wrong get a Field each | [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) (A) | WCAG 3.3.1 (A) |
| [`field-group/native-keys`](/docs/components/field-group/ux#ux-checklist) | Must | Each control keeps its tab stop and its keys, with no script | None | Open Components, APG |
| [`field-group/reading-order`](/docs/components/field-group/ux#ux-checklist) | Must | Controls show in the order of the code, in a row and in a column | [1.3.2 Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) (A) | WCAG 1.3.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Field Group](/docs/components/field-group), where each rule is explained, with the sources it draws on
