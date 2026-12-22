---
title: Accessible Badge Checklist (WCAG)
description: Every Badge rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Badge
---

Here's every rule for the [Badge](/docs/components/badge) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Badge's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Badge's checklist](/docs/components/badge#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`badge/not-color-alone`](/docs/components/badge/ui#ui-checklist) | Must | Its text, or its icon's shape, says the status, and color only repeats it | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`badge/contrast`](/docs/components/badge/ui#ui-checklist) | Must | The text has at least 4.5:1 in every color and variant, and an icon that stands alone at least 3:1 | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.3, 1.4.11 (AA) |
| [`badge/resizable`](/docs/components/badge/ui#ui-checklist) | Must | It's sized in `rem` with a `min-height`, so it grows with its text | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA) | Open Components, beyond WCAG 1.4.4 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`badge/plain-text`](/docs/components/badge/ux#ux-checklist) | Must | It has no role and isn't focusable | None | WAI-ARIA |
| [`badge/hidden-text`](/docs/components/badge/ux#ux-checklist) | Must | `accessibleLabel` is visually hidden text that's read in place of the visible text, never an `aria-label` | None | WAI-ARIA |
| [`badge/count-says-what`](/docs/components/badge/ux#ux-checklist) | Must | A count says what it counts, in the text around it or in `accessibleLabel` | [2.4.6 Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) (AA) | Open Components, beyond WCAG 2.4.6 (AA) |
| [`badge/visible-text-first`](/docs/components/badge/ux#ux-checklist) | Must | Inside a control, `accessibleLabel` contains the visible text, ideally first, like "99+ unread messages" | [2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) (A) | WCAG 2.5.3 (A) |
| [`badge/inside-the-name`](/docs/components/badge/ux#ux-checklist) | Must | A badge that belongs to a control or a heading sits inside it, and an `aria-label` on that control says the badge's text too | [2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) (A) | WCAG 2.5.3 (A), Open Components |
| [`badge/announce-changes`](/docs/components/badge/ux#ux-checklist) | Must | When a new count is the result of what people did, the page says it in a status message, as a whole sentence | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`badge/decorative-icon`](/docs/components/badge/ux#ux-checklist) | Must | The leading icon is hidden from assistive technologies | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`badge/icon-only`](/docs/components/badge/ux#ux-checklist) | Must | A badge that shows only an icon keeps its label as hidden text | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`badge/found-by-text`](/docs/components/badge/ax#ax-checklist) | Must | A control or a heading that holds it can be found by its role and its full name, with `getByRole("button", { name: "Inbox 3 unread messages" })` | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 4.1.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [Badge](/docs/components/badge), where each rule is explained, with the sources it draws on
