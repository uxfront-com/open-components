---
title: Accessible Pagination Checklist (WCAG)
description: Every Pagination rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Pagination
---

Here's every rule for the [Pagination](/docs/components/pagination) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Pagination's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Pagination's checklist](/docs/components/pagination#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`pagination/current-visible`](/docs/components/pagination/ui#ui-checklist) | Must | The current page differs from the others by a lightness of 3:1, and not by color or weight alone | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.1 (A), 1.4.11 (AA) |
| [`pagination/text-contrast`](/docs/components/pagination/ui#ui-checklist) | Must | Text has 4.5:1 at rest, on hover, on focus, when pressed and as the current page | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`pagination/focus-ring`](/docs/components/pagination/ui#ui-checklist) | Must | Every control shows a focus ring at least 2px thick | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA), [2.4.13 Focus Appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html) (AAA) | WCAG 2.4.7 (AA), 2.4.13 (AAA) |
| [`pagination/target-size`](/docs/components/pagination/ui#ui-checklist) | Must | Every control is at least 24 by 24px | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`pagination/touch-target`](/docs/components/pagination/ui#ui-checklist) | Should | Every control is at least 44 by 44px on touch screens | [2.5.5 Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) (AAA) | WCAG 2.5.5 (AAA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`pagination/keyboard`](/docs/components/pagination/ux#ux-checklist) | Must | Every control works with a keyboard, in the order it's shown | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A), [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.1.1 (A), 2.4.3 (A) |
| [`pagination/landmark`](/docs/components/pagination/ux#ux-checklist) | Must | It's a navigation landmark with a name | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WAI-ARIA, WCAG 1.3.1 (A) |
| [`pagination/unique-label`](/docs/components/pagination/ux#ux-checklist) | Must | Two for different lists on one page have different names, and neither says "navigation" | None | APG |
| [`pagination/list`](/docs/components/pagination/ux#ux-checklist) | Must | The controls are items of one list, even with its bullets removed | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`pagination/page-names`](/docs/components/pagination/ux#ux-checklist) | Must | Each page is named "Page 3", with the number people see inside the name | [2.4.4 Link Purpose (In Context)](https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html) (A), [2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) (A) | WCAG 2.4.4 (A), 2.5.3 (A) |
| [`pagination/visible-words`](/docs/components/pagination/ux#ux-checklist) | Should | Previous and Next show their words, and not only an arrow | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | Open Components, beyond WCAG 1.1.1 (A) |
| [`pagination/decorative-icons`](/docs/components/pagination/ux#ux-checklist) | Must | Arrows and ellipses are hidden from assistive technologies | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`pagination/aria-current`](/docs/components/pagination/ux#ux-checklist) | Must | Exactly one page has `aria-current="page"`, and it can still be used | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WAI-ARIA, WCAG 4.1.2 (A) |
| [`pagination/announces-page`](/docs/components/pagination/ux#ux-checklist) | Must | A change in place is announced once, when someone asked for that page with a press, wherever focus is | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`pagination/ends-keep-focus`](/docs/components/pagination/ux#ux-checklist) | Must | Previous and Next stay in place and focusable at the ends, marked `aria-disabled`, and a click on them lands on them and does nothing | None | WAI-ARIA, APG |
| [`pagination/focus-stays`](/docs/components/pagination/ux#ux-checklist) | Must | Changing the page never moves focus, and never removes the control that has it | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`pagination/wraps`](/docs/components/pagination/ux#ux-checklist) | Must | At 320px, the row wraps, with nothing dropped and no sideways scroll | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`pagination/forced-colors`](/docs/components/pagination/ux#ux-checklist) | Must | The current page is still told apart in forced colors mode | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Pagination](/docs/components/pagination), where each rule is explained, with the sources it draws on
