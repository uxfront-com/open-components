---
title: Accessible App Layout Checklist (WCAG)
description: Every App Layout rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: App Layout
---

Here's every rule for the [App Layout](/docs/components/app-layout) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the App Layout's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [App Layout's checklist](/docs/components/app-layout#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`app-layout/contrast`](/docs/components/app-layout/ui#ui-checklist) | Must | The skip link's text has 4.5:1 on its background, and its focus ring and the ring on `<main>` have 3:1 | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.3, 1.4.11 (AA) |
| [`app-layout/edges`](/docs/components/app-layout/ui#ui-checklist) | Should | A line the frame draws between two parts has 3:1, and stays in forced colors | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`app-layout/mirrors`](/docs/components/app-layout/ui#ui-checklist) | Must | The sidebar is at the start and the end panel at the far side, in a right-to-left page too | [1.3.2 Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) (A) | Open Components, beyond WCAG 1.3.2 (A) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`app-layout/banner-outside`](/docs/components/app-layout/ux#ux-checklist) | Must | The header and the footer are outside `<main>` and every sectioning element, so they're the page's banner and its content information | None | HTML, WAI-ARIA |
| [`app-layout/one-banner`](/docs/components/app-layout/ux#ux-checklist) | Must | The `header` slot holds the page's one banner, and the `sidebar` slot a `<nav>` | None | APG |
| [`app-layout/named-twice`](/docs/components/app-layout/ux#ux-checklist) | Must | Two landmarks with one role each have a name of their own, without the role's word in it | None | APG |
| [`app-layout/in-a-landmark`](/docs/components/app-layout/ux#ux-checklist) | Should | Everything people read is in a landmark, but for the skip link | None | APG |
| [`app-layout/skip-link`](/docs/components/app-layout/ux#ux-checklist) | Must | The first press of `Tab` reaches a link to the content, which shows while it has focus | [2.4.1 Bypass Blocks](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html) (A) | Open Components, beyond WCAG 2.4.1 (A) |
| [`app-layout/skip-target`](/docs/components/app-layout/ux#ux-checklist) | Must | Using the link moves focus to `<main>`, and the next `Tab` goes to the first control in it. A click in the page never sends `Tab` back to the top | [2.4.1 Bypass Blocks](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html) (A), [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.1, 2.4.3 (A) |
| [`app-layout/source-order`](/docs/components/app-layout/ux#ux-checklist) | Must | The parts are in the code in the order people see them, and no style moves one | [1.3.2 Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) (A), [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 1.3.2, 2.4.3 (A) |
| [`app-layout/scroller-focusable`](/docs/components/app-layout/ux#ux-checklist) | Must | A region that scrolls takes focus from the keyboard, so the arrow keys scroll it | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`app-layout/focus-not-covered`](/docs/components/app-layout/ux#ux-checklist) | Must | No part that stays fully covers what has focus, with `Tab` or `Shift+Tab`, and a heading people follow a link to is in view | [2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) (AA) | Open Components, beyond WCAG 2.4.11 (AA) |
| [`app-layout/short-screen`](/docs/components/app-layout/ux#ux-checklist) | Must | On a screen 256 CSS pixels tall, nothing stays | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | Open Components, beyond WCAG 1.4.10 (AA) |
| [`app-layout/reflow`](/docs/components/app-layout/ux#ux-checklist) | Must | At 320 CSS pixels wide it's one column, every part is in reach and the page doesn't scroll sideways | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`app-layout/end-panel-below`](/docs/components/app-layout/ux#ux-checklist) | Should | On a small screen the end panel is under the content, in the same order in the code | [1.3.2 Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) (A) | WCAG 1.3.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [App Layout](/docs/components/app-layout), where each rule is explained, with the sources it draws on
