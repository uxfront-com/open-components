---
title: Accessible Progress Checklist (WCAG)
description: Every Progress rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Progress
---

Here's every rule for the [Progress](/docs/components/progress) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Progress's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Progress's checklist](/docs/components/progress#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`progress/contrast`](/docs/components/progress/ui#ui-checklist) | Must | The fill has 3:1 against the track, in every color and theme | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`progress/not-color-alone`](/docs/components/progress/ui#ui-checklist) | Must | Words say that a task failed or finished, not the color alone | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`progress/right-tool`](/docs/components/progress/ux#ux-checklist) | Must | It's for a task that moves forward, never for a level like disk usage, which is a `<meter>` | None | HTML, WAI-ARIA |
| [`progress/role`](/docs/components/progress/ux#ux-checklist) | Must | It has `role="progressbar"`, and no `aria-orientation` | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), WAI-ARIA |
| [`progress/accessible-name`](/docs/components/progress/ux#ux-checklist) | Must | It has a name, from visible text or `label` | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`progress/value`](/docs/components/progress/ux#ux-checklist) | Must | It exposes the percentage done as a whole number, rounded down, so 29 of 100 is 29 | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), WAI-ARIA |
| [`progress/value-text`](/docs/components/progress/ux#ux-checklist) | Should | `valueText` is only for words that say more than the percentage, and the page's status message covers the updates NVDA then leaves out | None | WAI-ARIA |
| [`progress/unknown`](/docs/components/progress/ux#ux-checklist) | Must | With no value, it exposes none, in numbers or in words | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), WAI-ARIA |
| [`progress/decorative-fill`](/docs/components/progress/ux#ux-checklist) | Must | The fill is hidden from assistive technologies | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 4.1.2 (A) |
| [`progress/text-outside`](/docs/components/progress/ux#ux-checklist) | Must | Visible text sits outside the bar, whose children aren't exposed | None | WAI-ARIA |
| [`progress/say-what-loads`](/docs/components/progress/ux#ux-checklist) | Must | A status message that's already in the page says what started | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`progress/sparse-updates`](/docs/components/progress/ux#ux-checklist) | Must | A long task announces a few milestones, never each change | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | Open Components, beyond WCAG 4.1.3 (AA) |
| [`progress/announce-outcome`](/docs/components/progress/ux#ux-checklist) | Must | The page says that the task finished or failed, and what to do about a failure | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`progress/busy-region`](/docs/components/progress/ux#ux-checklist) | Should | A loading region has `aria-busy="true"` until it's loaded, and `aria-describedby` points to the bar | None | WAI-ARIA |
| [`progress/busy-not-alone`](/docs/components/progress/ux#ux-checklist) | Must | `aria-busy` is never the only signal, and never sits on the live region | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | Open Components, beyond WCAG 4.1.3 (AA) |
| [`progress/reduced-motion`](/docs/components/progress/ux#ux-checklist) | Must | With reduced motion nothing travels, and an unknown length still doesn't look like a value | [2.2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) (A) | Open Components, beyond WCAG 2.2.2 (A) |
| [`progress/motion-ends`](/docs/components/progress/ux#ux-checklist) | Must | It stops moving when the task ends, and people who keep working meanwhile can hide or cancel it | [2.2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) (A) | WCAG 2.2.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [Progress](/docs/components/progress), where each rule is explained, with the sources it draws on
