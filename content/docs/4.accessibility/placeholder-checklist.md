---
title: Accessible Placeholder Checklist (WCAG)
description: Every Placeholder rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Placeholder
---

Here's every rule for the [Placeholder](/docs/components/placeholder) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Placeholder's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Placeholder's checklist](/docs/components/placeholder#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`placeholder/contrast`](/docs/components/placeholder/ui#ui-checklist) | Must | The label has at least 4.5:1 as people see it, over the pattern and with any opacity applied | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`placeholder/edge-contrast`](/docs/components/placeholder/ui#ui-checklist) | Should | The edge has at least 3:1 against the page, in light and dark mode | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |
| [`placeholder/fits-screen`](/docs/components/placeholder/ui#ui-checklist) | Must | At 320px wide, a long word wraps, none of the label is cut and nothing scrolls sideways | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`placeholder/failed-image`](/docs/components/placeholder/ux#ux-checklist) | Must | An image that failed to load keeps its own alt text, and isn't swapped for a Placeholder | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`placeholder/label-is-text`](/docs/components/placeholder/ax#ax-checklist) | Must | The label is text in the page, with no role and no `aria-label` on the box | None | WAI-ARIA |
| [`placeholder/pattern-is-css`](/docs/components/placeholder/ax#ax-checklist) | Must | The pattern and the edge are styles, so assistive technologies skip them | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [Placeholder](/docs/components/placeholder), where each rule is explained, with the sources it draws on
