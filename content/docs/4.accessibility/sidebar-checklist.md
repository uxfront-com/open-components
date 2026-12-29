---
title: Accessible Sidebar Checklist (WCAG)
description: Every Sidebar rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Sidebar
---

Here's every rule for the [Sidebar](/docs/components/sidebar) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Sidebar's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Sidebar's checklist](/docs/components/sidebar#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`sidebar/current-mark`](/docs/components/sidebar/ui#ui-checklist) | Must | The current page's link has a mark that isn't color or weight alone, like a bar, and its group's button has it while that link is out of sight | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | Open Components, beyond WCAG 1.4.1 (A) |
| [`sidebar/text-contrast`](/docs/components/sidebar/ui#ui-checklist) | Must | Every label, badge and heading has 4.5:1 on every panel, in every state | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`sidebar/mark-contrast`](/docs/components/sidebar/ui#ui-checklist) | Must | The current mark, the focus ring and every icon have 3:1 against what's around them, the fold button's, "Menu"'s and a group's arrow included | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`sidebar/long-names`](/docs/components/sidebar/ui#ui-checklist) | Must | A long name wraps or is cut off with its whole name still in reach, and never widens the panel | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`sidebar/landmark`](/docs/components/sidebar/ux#ux-checklist) | Must | The root is a `<nav>` with lists of links in it, and no menu roles | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A), APG |
| [`sidebar/unique-name`](/docs/components/sidebar/ux#ux-checklist) | Must | Each `<nav>` on a page has a name of its own, without the word "navigation" | None | APG |
| [`sidebar/same-place`](/docs/components/sidebar/ux#ux-checklist) | Must | It's in the same place, with its items in the same order, on every page | [3.2.3 Consistent Navigation](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html) (AA) | Open Components, beyond WCAG 3.2.3 (AA) |
| [`sidebar/badge-in-words`](/docs/components/sidebar/ux#ux-checklist) | Must | A badge's meaning is in its link's name, like "3 unread" | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`sidebar/toggle-button`](/docs/components/sidebar/ux#ux-checklist) | Must | A `<button>` in the panel folds it. Its name stays the same, and `aria-expanded` says which way it is | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), APG |
| [`sidebar/keep-focus`](/docs/components/sidebar/ux#ux-checklist) | Must | When a fold hides what has focus, focus goes to the fold button | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`sidebar/rail-names`](/docs/components/sidebar/ux#ux-checklist) | Must | On the rail, every item keeps the name it has when open | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`sidebar/rail-tooltips`](/docs/components/sidebar/ux#ux-checklist) | Must | On the rail, each item shows its name on hover and focus, and `Escape` hides it | [1.4.13 Content on Hover or Focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html) (AA) | Open Components, beyond WCAG 1.4.13 (AA) |
| [`sidebar/rail-groups`](/docs/components/sidebar/ux#ux-checklist) | Must | On the rail, a press on a group opens the sidebar with that group open, by keyboard and by touch. So does the browser when find in page opens the group | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | Open Components, beyond WCAG 2.1.1 (A) |
| [`sidebar/group-button`](/docs/components/sidebar/ux#ux-checklist) | Must | A group opens from a `<summary>` that's only a button, with its links right after it | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`sidebar/closed-is-hidden`](/docs/components/sidebar/ux#ux-checklist) | Must | A closed group's links, and a closed Drawer's, can't be reached with `Tab` or a screen reader | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`sidebar/current-page`](/docs/components/sidebar/ux#ux-checklist) | Must | In a set of links, only the current page's has `aria-current="page"`, and it keeps its `href` | None | WAI-ARIA |
| [`sidebar/small-screen`](/docs/components/sidebar/ux#ux-checklist) | Must | At 320 CSS pixels every link can be reached, and the page doesn't scroll sideways | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`sidebar/target-size`](/docs/components/sidebar/ux#ux-checklist) | Must | Every link and button is at least 24 by 24 CSS pixels | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`sidebar/not-covered`](/docs/components/sidebar/ux#ux-checklist) | Must | The header and the footer never cover the link that has focus | [2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) (AA) | Open Components, beyond WCAG 2.4.11 (AA) |
| [`sidebar/skip-link`](/docs/components/sidebar/ux#ux-checklist) | Must | The page has a skip link before the sidebar | [2.4.1 Bypass Blocks](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html) (A) | Open Components, beyond WCAG 2.4.1 (A) |
| [`sidebar/focus-visible`](/docs/components/sidebar/ux#ux-checklist) | Must | Every link and button shows focus | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA) | WCAG 2.4.7 (AA) |
| [`sidebar/reduced-motion`](/docs/components/sidebar/ux#ux-checklist) | Must | With less motion asked for, folding and the Drawer don't animate | [2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) (AAA) | Open Components, beyond WCAG 2.3.3 (AAA) |
| [`sidebar/no-single-key`](/docs/components/sidebar/ux#ux-checklist) | Must | No letter alone folds it | [2.1.4 Character Key Shortcuts](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html) (A) | Open Components, beyond WCAG 2.1.4 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Sidebar](/docs/components/sidebar), where each rule is explained, with the sources it draws on
