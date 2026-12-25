---
title: Accessible Avatar Group Checklist (WCAG)
description: Every Avatar Group rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Avatar Group
---

Here's every rule for the [Avatar Group](/docs/components/avatar-group) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Avatar Group's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Avatar Group's checklist](/docs/components/avatar-group#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`avatar-group/count-contrast`](/docs/components/avatar-group/ui#ui-checklist) | Must | The count's text has at least 4.5:1 in every state | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`avatar-group/focus-contrast`](/docs/components/avatar-group/ui#ui-checklist) | Must | The focus ring has at least 3:1 against what's around it | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`avatar-group/reflow`](/docs/components/avatar-group/ui#ui-checklist) | Must | The faces wrap at 320 CSS pixels, and every row starts and ends inside the group, in both text directions | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`avatar-group/list`](/docs/components/avatar-group/ux#ux-checklist) | Must | The faces are a list, with `role="list"` kept for Safari, and one item for each face shown | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A), WAI-ARIA |
| [`avatar-group/face-name`](/docs/components/avatar-group/ux#ux-checklist) | Must | Each face is named by the person's name, and by the status's word when it has one | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`avatar-group/name`](/docs/components/avatar-group/ux#ux-checklist) | Must | The list has a name that says who the people are, from `label` or `aria-labelledby` | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 4.1.2 (A) |
| [`avatar-group/count-name`](/docs/components/avatar-group/ux#ux-checklist) | Must | The count shows "+3", and its name says it in words, like "+3 more people" | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A), [2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) (A) | WCAG 1.1.1, 2.5.3 (A) |
| [`avatar-group/hidden-names`](/docs/components/avatar-group/ux#ux-checklist) | Must | The count opens a list of the hidden people's names, by mouse, touch and keyboard, and never by hover alone, unless it's a link to a page with everyone or plain text | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`avatar-group/order`](/docs/components/avatar-group/ux#ux-checklist) | Must | The markup, the faces on screen and `Tab` have the same order | [1.3.2 Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) (A), [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 1.3.2, 2.4.3 (A) |
| [`avatar-group/target-size`](/docs/components/avatar-group/ux#ux-checklist) | Must | Every link and the count keep 24 by 24 CSS pixels that no other face covers | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`avatar-group/focus-on-top`](/docs/components/avatar-group/ux#ux-checklist) | Must | The face with focus is in front, so no other face covers it or its ring | [2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) (AA) | Open Components, beyond WCAG 2.4.11 (AA) |
| [`avatar-group/focus-kept`](/docs/components/avatar-group/ux#ux-checklist) | Must | When the face, name or count with focus goes away, focus moves to the one in its place, then to the nearest left, and otherwise stays | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | Open Components, beyond WCAG 2.4.3 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [Avatar Group](/docs/components/avatar-group), where each rule is explained, with the sources it draws on
