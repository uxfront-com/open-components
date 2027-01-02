---
title: Accessible Chip Checklist (WCAG)
description: Every Chip rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Chip
---

Here's every rule for the [Chip](/docs/components/chip) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Chip's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Chip's checklist](/docs/components/chip#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`chip/contrast`](/docs/components/chip/ui#ui-checklist) | Must | A count has at least 4.5:1 on its fill, in every color and variant | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`chip/edge-contrast`](/docs/components/chip/ui#ui-checklist) | Must | The indicator's fill or its edge has at least 3:1 against the ring, or against the page when there's no ring | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`chip/resizable`](/docs/components/chip/ui#ui-checklist) | Must | At 200% text size, no count is cut off in any size | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA) | WCAG 1.4.4 (AA) |
| [`chip/fits-screen`](/docs/components/chip/ui#ui-checklist) | Must | At 320px wide, it causes no sideways scroll | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`chip/name-says-it`](/docs/components/chip/ux#ux-checklist) | Must | What it marks says the count, or what the dot means, in its own name | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`chip/name-has-the-text`](/docs/components/chip/ux#ux-checklist) | Should | The name uses the text that shows, like "99+ unread" for "99+" | [2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) (A) | Open Components, beyond WCAG 2.5.3 (A) |
| [`chip/not-color-alone`](/docs/components/chip/ux#ux-checklist) | Must | Two meanings never differ by the indicator's color alone | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`chip/announce-changes`](/docs/components/chip/ux#ux-checklist) | Must | When people cause a change in the count, the page says it in a status message | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`chip/focus-visible`](/docs/components/chip/ux#ux-checklist) | Must | The focus ring of what it marks shows on every side, and the Chip clips none of it | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA) | WCAG 2.4.7 (AA) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`chip/hidden-indicator`](/docs/components/chip/ax#ax-checklist) | Must | The indicator is hidden from assistive technologies, and it's never a live region | None | WAI-ARIA |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [Chip](/docs/components/chip), where each rule is explained, with the sources it draws on
