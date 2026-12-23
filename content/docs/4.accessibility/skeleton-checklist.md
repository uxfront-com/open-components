---
title: Accessible Skeleton Checklist (WCAG)
description: Every Skeleton rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Skeleton
---

Here's every rule for the [Skeleton](/docs/components/skeleton) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Skeleton's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Skeleton's checklist](/docs/components/skeleton#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`skeleton/visible-fill`](/docs/components/skeleton/ui#ui-checklist) | Must | At rest, the fill has at least 1.4:1 against the page and against a card, in light and dark mode | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`skeleton/decorative`](/docs/components/skeleton/ux#ux-checklist) | Must | It's hidden from assistive technologies, with no role and no name | None | WAI-ARIA |
| [`skeleton/say-what-loads`](/docs/components/skeleton/ux#ux-checklist) | Must | One status message outside the region says what's loading, whatever the number of shapes | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`skeleton/visible-words`](/docs/components/skeleton/ux#ux-checklist) | Should | Words on screen say that it's loading, so nobody has to see the shapes | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |
| [`skeleton/announce-outcome`](/docs/components/skeleton/ux#ux-checklist) | Must | The status message says that the content loaded or failed | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`skeleton/no-empty-elements`](/docs/components/skeleton/ux#ux-checklist) | Must | It's never the only content of a heading, a link, a button or a label | [2.4.6 Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) (AA) | Open Components, beyond WCAG 2.4.6 (AA) |
| [`skeleton/keep-focus`](/docs/components/skeleton/ux#ux-checklist) | Must | The swap removes nothing that has focus, and doesn't move focus | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`skeleton/pulse-ends`](/docs/components/skeleton/ux#ux-checklist) | Must | Its animation stops by itself within 5 seconds | [2.2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) (A) | WCAG 2.2.2 (A) |
| [`skeleton/reduced-motion`](/docs/components/skeleton/ux#ux-checklist) | Must | Nothing animates when someone prefers reduced motion | [2.2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) (A) | Open Components, beyond WCAG 2.2.2 (A) |
| [`skeleton/more-contrast`](/docs/components/skeleton/ux#ux-checklist) | Should | The fill has at least 3:1, and doesn't fade, when someone asks for more contrast | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [Skeleton](/docs/components/skeleton), where each rule is explained, with the sources it draws on
