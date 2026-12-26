---
title: Accessible Navigation Menu Checklist
description: Every Navigation Menu rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Navigation Menu
---

Here's every rule for the [Navigation Menu](/docs/components/navigation-menu) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Navigation Menu's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Navigation Menu's checklist](/docs/components/navigation-menu#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`navigation-menu/current-mark`](/docs/components/navigation-menu/ui#ui-checklist) | Must | The current page and its section have a mark that isn't color or weight alone, like a line | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | Open Components, beyond WCAG 1.4.1 (A) |
| [`navigation-menu/text-contrast`](/docs/components/navigation-menu/ui#ui-checklist) | Must | Every label and description has 4.5:1 in every state | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`navigation-menu/mark-contrast`](/docs/components/navigation-menu/ui#ui-checklist) | Must | The current mark, the arrow and the focus ring have 3:1 against what's around them | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`navigation-menu/wraps`](/docs/components/navigation-menu/ui#ui-checklist) | Must | A row that's too long wraps, and no name is cut off | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | Open Components, beyond WCAG 1.4.10 (AA) |
| [`navigation-menu/panel-fits`](/docs/components/navigation-menu/ui#ui-checklist) | Must | A panel stays inside the screen, and scrolls when it's taller | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`navigation-menu/lists-of-links`](/docs/components/navigation-menu/ux#ux-checklist) | Must | It's a `<nav>` with lists of links, with `role="list"` kept for Safari, and no menu roles | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A), APG |
| [`navigation-menu/section-button`](/docs/components/navigation-menu/ux#ux-checklist) | Must | A section opens from a `<button>` that exposes `aria-expanded`, with its panel right after it | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), APG |
| [`navigation-menu/unique-name`](/docs/components/navigation-menu/ux#ux-checklist) | Must | Each `<nav>` on a page has a name of its own, without the word "navigation" | None | APG |
| [`navigation-menu/skip-link`](/docs/components/navigation-menu/ux#ux-checklist) | Must | The page has a skip link before the navigation | [2.4.1 Bypass Blocks](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html) (A) | Open Components, beyond WCAG 2.4.1 (A) |
| [`navigation-menu/current-page`](/docs/components/navigation-menu/ux#ux-checklist) | Must | In each set of links, only the current page's has `aria-current="page"`, and it keeps its `href` | None | WAI-ARIA |
| [`navigation-menu/press-opens`](/docs/components/navigation-menu/ux#ux-checklist) | Must | One press opens a section, by mouse, touch or keyboard, and it stays open | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`navigation-menu/no-hover`](/docs/components/navigation-menu/ux#ux-checklist) | Must | Hover and focus open nothing | None | Open Components, beyond WCAG 1.4.13 (AA) and 3.2.1 (A) |
| [`navigation-menu/closed-is-hidden`](/docs/components/navigation-menu/ux#ux-checklist) | Must | A closed section's links can't be reached with `Tab` or a screen reader | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`navigation-menu/escape`](/docs/components/navigation-menu/ux#ux-checklist) | Must | `Escape` closes the open section, or in the folded list the one with focus, then the list, and focus goes to the button each time. With no script, the browser decides where focus goes | None | APG |
| [`navigation-menu/focus-visible`](/docs/components/navigation-menu/ux#ux-checklist) | Must | Every link and button shows focus | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA) | WCAG 2.4.7 (AA) |
| [`navigation-menu/leaving-closes`](/docs/components/navigation-menu/ux#ux-checklist) | Must | On a wide screen, an open section closes when focus leaves its button and its panel, even for the next button. The folded list closes when focus leaves the navigation. With no script, both go out of sight instead. Neither ever covers what has focus | [2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) (AA) | Open Components, beyond WCAG 2.4.11 (AA) |
| [`navigation-menu/small-screen`](/docs/components/navigation-menu/ux#ux-checklist) | Must | At 320 CSS pixels every link can be reached, and the page doesn't scroll sideways | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`navigation-menu/target-size`](/docs/components/navigation-menu/ux#ux-checklist) | Must | Every link and button is at least 24 × 24px | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Navigation Menu](/docs/components/navigation-menu), where each rule is explained, with the sources it draws on
