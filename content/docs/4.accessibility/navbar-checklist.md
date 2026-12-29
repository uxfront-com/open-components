---
title: Accessible Navbar Checklist (WCAG)
description: Every Navbar rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Navbar
---

Here's every rule for the [Navbar](/docs/components/navbar) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Navbar's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Navbar's checklist](/docs/components/navbar#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`navbar/wraps`](/docs/components/navbar/ui#ui-checklist) | Must | What doesn't fit goes on a row below, with nothing cut off or scrolling sideways at 320 CSS pixels | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`navbar/solid`](/docs/components/navbar/ui#ui-checklist) | Must | It has a solid background of its own | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | Open Components, beyond WCAG 1.4.3 (AA) |
| [`navbar/text-contrast`](/docs/components/navbar/ui#ui-checklist) | Must | Text on it has 4.5:1 in every color and theme | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`navbar/control-contrast`](/docs/components/navbar/ui#ui-checklist) | Must | Icons, field borders and focus rings have 3:1 against it | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`navbar/logo-shows`](/docs/components/navbar/ui#ui-checklist) | Must | The logo can be seen in light, dark and forced colors | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |
| [`navbar/target-size`](/docs/components/navbar/ui#ui-checklist) | Must | Every link and button is at least 24 by 24 CSS pixels | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`navbar/focus-visible`](/docs/components/navbar/ui#ui-checklist) | Must | Whatever has focus shows it, and the bar doesn't clip the ring | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA) | WCAG 2.4.7 (AA) |
| [`navbar/leaves-room`](/docs/components/navbar/ui#ui-checklist) | Must | It scrolls away with the page on a screen less than 480px tall | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | Open Components, beyond WCAG 1.4.10 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`navbar/one-banner`](/docs/components/navbar/ux#ux-checklist) | Must | A page has one, outside its `<main>`, `<article>`, `<section>`, `<aside>` and `<nav>` | None | APG |
| [`navbar/same-order`](/docs/components/navbar/ux#ux-checklist) | Must | Its links and actions are in the same order on every page | [3.2.3 Consistent Navigation](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html) (AA), [3.2.6 Consistent Help](https://www.w3.org/WAI/WCAG22/Understanding/consistent-help.html) (A) | WCAG 3.2.3 (AA), 3.2.6 (A) |
| [`navbar/brand-home`](/docs/components/navbar/ux#ux-checklist) | Must | The brand is a link home, and its name says so | [2.4.4 Link Purpose (In Context)](https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html) (A) | WCAG 2.4.4 (A) |
| [`navbar/skip-link`](/docs/components/navbar/ux#ux-checklist) | Must | A skip link comes before it | [2.4.1 Bypass Blocks](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html) (A) | Open Components, beyond WCAG 2.4.1 (A) |
| [`navbar/order`](/docs/components/navbar/ux#ux-checklist) | Must | The brand, the links, the search and the actions come in that order, on the screen and for `Tab` | [1.3.2 Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) (A), [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | Open Components, beyond WCAG 1.3.2 (A), 2.4.3 (A) |
| [`navbar/focus-not-covered`](/docs/components/navbar/ux#ux-checklist) | Must | While it stays, it never covers what has focus | [2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) (AA) | WCAG 2.4.11 (AA) |
| [`navbar/no-motion`](/docs/components/navbar/ux#ux-checklist) | Must | It never hides, shrinks or animates as people scroll | [2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) (AAA) | Open Components, beyond WCAG 2.3.3 (AAA) |
| [`navbar/search-name`](/docs/components/navbar/ux#ux-checklist) | Must | That button has a name, "Search" when it's the Navbar's own, and the same name open and closed. During development, the Navbar warns about one with no name | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`navbar/landmarks`](/docs/components/navbar/ax#ax-checklist) | Must | It's a `<header>`, and its search is a `search` landmark | None | APG |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Navbar](/docs/components/navbar), where each rule is explained, with the sources it draws on
