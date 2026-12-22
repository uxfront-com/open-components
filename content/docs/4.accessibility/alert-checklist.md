---
title: Accessible Alert Checklist (WCAG)
description: Every Alert rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Alert
---

Here's every rule for the [Alert](/docs/components/alert) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Alert's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Alert's checklist](/docs/components/alert#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`alert/type-not-color`](/docs/components/alert/ui#ui-checklist) | Must | Each type has an icon of its own shape, so it never rests on color alone | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`alert/contrast`](/docs/components/alert/ui#ui-checklist) | Must | Its text has 4.5:1 against its background, and its icon and its close button have 3:1 | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.3, 1.4.11 (AA) |
| [`alert/target-size`](/docs/components/alert/ui#ui-checklist) | Must | Its close button is at least 24 × 24px | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`alert/reflow`](/docs/components/alert/ui#ui-checklist) | Must | It fits a page 320px wide, long words wrap, and wider text spacing clips nothing | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA), [1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) (AA) | WCAG 1.4.10, 1.4.12 (AA) |
| [`alert/forced-colors`](/docs/components/alert/ui#ui-checklist) | Must | Its border, its icon and its close button stay visible in forced colors mode | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`alert/quiet-by-default`](/docs/components/alert/ux#ux-checklist) | Must | With no `announce`, it has no live role and announces nothing, whatever its type | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`alert/static-on-load`](/docs/components/alert/ux#ux-checklist) | Should | An alert that's there when the page loads has no `announce` | None | APG |
| [`alert/announce-later`](/docs/components/alert/ux#ux-checklist) | Must | An alert that appears after the page loads is announced with `announce`, or takes focus | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`alert/assertive-only-urgent`](/docs/components/alert/ux#ux-checklist) | Must | Only a message that's important and can't wait is `assertive` | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`alert/announce-polite`](/docs/components/alert/ux#ux-checklist) | Must | `polite` says its type, heading and message once, as it appears, through a region that's been in the page long enough to be heard, and never its buttons | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`alert/announce-assertive`](/docs/components/alert/ux#ux-checklist) | Must | `assertive` puts `role="alert"` on its text, and leaves its actions and its close button out of it | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA), WAI-ARIA |
| [`alert/type-said`](/docs/components/alert/ux#ux-checklist) | Must | Every type but `info` is said in a word before the text, and its icon is hidden from assistive technologies | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`alert/no-focus`](/docs/components/alert/ux#ux-checklist) | Must | It never moves focus as it appears | None | APG |
| [`alert/no-timeout`](/docs/components/alert/ux#ux-checklist) | Must | It never closes on its own | None | APG |
| [`alert/heading-level`](/docs/components/alert/ux#ux-checklist) | Must | A heading that introduces content of its own, like a list of errors, has the level that fits the page's outline | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`alert/close-button`](/docs/components/alert/ux#ux-checklist) | Must | A closable alert has a close button that's reached with `Tab`, after its actions, and works with `Enter` and `Space` | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`alert/close-name`](/docs/components/alert/ux#ux-checklist) | Must | The close button's label says what it closes when a page shows several alerts | [2.4.6 Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) (AA) | WCAG 2.4.6 (AA) |
| [`alert/focus-after-close`](/docs/components/alert/ux#ux-checklist) | Should | After a close, focus goes to what comes next on the page | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | Open Components, beyond WCAG 2.4.3 (A) |
| [`alert/error-summary`](/docs/components/alert/ux#ux-checklist) | Should | A summary of a form's errors links to each field, takes focus after a failed submit, has a role and a name, and isn't announced as well | [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) (A) | Open Components, beyond WCAG 3.3.1 (A) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`alert/role-and-name`](/docs/components/alert/ax#ax-checklist) | Must | Its close button and its actions are native buttons or links, found by their role and name | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Alert](/docs/components/alert), where each rule is explained, with the sources it draws on
