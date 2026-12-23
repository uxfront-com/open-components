---
title: Accessible Breadcrumb Checklist (WCAG)
description: Every Breadcrumb rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Breadcrumb
---

Here's every rule for the [Breadcrumb](/docs/components/breadcrumb) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Breadcrumb's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Breadcrumb's checklist](/docs/components/breadcrumb#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`breadcrumb/current-look`](/docs/components/breadcrumb/ui#ui-checklist) | Must | The current page differs from the other steps by more than color | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`breadcrumb/contrast`](/docs/components/breadcrumb/ui#ui-checklist) | Must | Every step and the button for collapsed steps have at least 4.5:1 against the background, in every state | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`breadcrumb/focus-visible`](/docs/components/breadcrumb/ui#ui-checklist) | Must | Keyboard focus shows an outline at least 2px thick on each step and on the button for collapsed steps | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA), [2.4.13 Focus Appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html) (AAA) | WCAG 2.4.7 (AA), 2.4.13 (AAA) |
| [`breadcrumb/target-size`](/docs/components/breadcrumb/ui#ui-checklist) | Must | Each step and the button for collapsed steps are at least 24 × 24px | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`breadcrumb/wraps`](/docs/components/breadcrumb/ui#ui-checklist) | Must | The trail wraps, and never scrolls sideways on a 320px wide screen | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`breadcrumb/whole-names`](/docs/components/breadcrumb/ui#ui-checklist) | Must | A step's name wraps and is never cut off | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | Open Components, beyond WCAG 1.4.10 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`breadcrumb/named-landmark`](/docs/components/breadcrumb/ux#ux-checklist) | Must | The root is a `<nav>` with a name, "Breadcrumb" by default | None | APG |
| [`breadcrumb/unique-name`](/docs/components/breadcrumb/ux#ux-checklist) | Must | Each navigation on a page has its own name, without the word "navigation" | None | APG |
| [`breadcrumb/ordered-list`](/docs/components/breadcrumb/ux#ux-checklist) | Must | The steps are an ordered list, with `role="list"` so Safari keeps it one | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A), APG |
| [`breadcrumb/steps-are-links`](/docs/components/breadcrumb/ux#ux-checklist) | Must | Every step is the Link with an `href` | None | APG |
| [`breadcrumb/current-page`](/docs/components/breadcrumb/ux#ux-checklist) | Must | The last step is the current page: it keeps its `href`, and it alone has `aria-current="page"` | None | WAI-ARIA, APG |
| [`breadcrumb/silent-separators`](/docs/components/breadcrumb/ux#ux-checklist) | Must | Separators are hidden from assistive technologies with `aria-hidden` | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A), APG |
| [`breadcrumb/keyboard`](/docs/components/breadcrumb/ux#ux-checklist) | Must | `Tab` reaches each visible step once, in order, and `Enter` follows it | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`breadcrumb/collapsed-steps`](/docs/components/breadcrumb/ux#ux-checklist) | Must | Collapsed steps open from a named button, with any input and before any script runs | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 2.1.1, 4.1.2 (A) |
| [`breadcrumb/collapsed-focus`](/docs/components/breadcrumb/ux#ux-checklist) | Must | Opening the collapsed steps keeps focus on their button, and they come right after it | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`breadcrumb/same-place`](/docs/components/breadcrumb/ux#ux-checklist) | Must | The trail is in the same place on every page, before the main content | [3.2.3 Consistent Navigation](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html) (AA) | Open Components, beyond WCAG 3.2.3 (AA) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`breadcrumb/role-and-name`](/docs/components/breadcrumb/ax#ax-checklist) | Must | `getByRole("navigation", { name })` finds the trail, and its links are found by name | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Breadcrumb](/docs/components/breadcrumb), where each rule is explained, with the sources it draws on
