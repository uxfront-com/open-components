---
title: Accessible Hamburger Menu Checklist (WCAG)
description: Every Hamburger Menu rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Hamburger Menu
---

Here's every rule for the [Hamburger Menu](/docs/components/hamburger-menu) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Hamburger Menu's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Hamburger Menu's checklist](/docs/components/hamburger-menu#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`hamburger-menu/bars-contrast`](/docs/components/hamburger-menu/ui#ui-checklist) | Must | The bars and the focus ring have 3:1 against the surface the color is for, in every state, also with the pointer on a focused button | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`hamburger-menu/text-contrast`](/docs/components/hamburger-menu/ui#ui-checklist) | Must | A visible word has 4.5:1 in every state | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`hamburger-menu/target-size`](/docs/components/hamburger-menu/ui#ui-checklist) | Must | The button is at least 24 × 24px at every size | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`hamburger-menu/touch-target`](/docs/components/hamburger-menu/ui#ui-checklist) | Must | On touch screens the hit area is at least 44 × 44px | [2.5.5 Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) (AAA) | Open Components, beyond AA: WCAG 2.5.5 (AAA) |
| [`hamburger-menu/reduced-motion`](/docs/components/hamburger-menu/ui#ui-checklist) | Must | The bars change shape with no transition when `prefers-reduced-motion: reduce` is set | [2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) (AAA) | Open Components, beyond AA: WCAG 2.3.3 (AAA) |
| [`hamburger-menu/resizable`](/docs/components/hamburger-menu/ui#ui-checklist) | Must | A visible word stays whole with text at 200% | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA) | WCAG 1.4.4 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`hamburger-menu/one-name`](/docs/components/hamburger-menu/ux#ux-checklist) | Must | It has a name, "Menu" by default, and the same name open and closed | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), APG |
| [`hamburger-menu/label-in-name`](/docs/components/hamburger-menu/ux#ux-checklist) | Must | A visible word is the button's name | [2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) (A) | WCAG 2.5.3 (A) |
| [`hamburger-menu/expanded`](/docs/components/hamburger-menu/ux#ux-checklist) | Must | It's a `<button>`, and `aria-expanded` says whether it's open | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), APG |
| [`hamburger-menu/keyboard`](/docs/components/hamburger-menu/ux#ux-checklist) | Must | `Enter` and `Space` press it | None | APG |
| [`hamburger-menu/no-menu-role`](/docs/components/hamburger-menu/ux#ux-checklist) | Must | It never has `aria-haspopup="menu"` or `"true"`, since it opens a list of links | None | WAI-ARIA |
| [`hamburger-menu/opens-dialog`](/docs/components/hamburger-menu/ux#ux-checklist) | Should | When it opens a Drawer, it has `aria-haspopup="dialog"` | None | WAI-ARIA |
| [`hamburger-menu/beside-the-list`](/docs/components/hamburger-menu/ux#ux-checklist) | Must | A list in place comes right after the button, and both are inside the `<nav>` | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`hamburger-menu/way-out`](/docs/components/hamburger-menu/ux#ux-checklist) | Must | A Drawer it opens has a visible close button of its own | None | APG |
| [`hamburger-menu/return-focus`](/docs/components/hamburger-menu/ux#ux-checklist) | Must | Focus comes back to the button when what it opened closes | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A), APG |
| [`hamburger-menu/focus-visible`](/docs/components/hamburger-menu/ux#ux-checklist) | Must | The button shows focus | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA) | WCAG 2.4.7 (AA) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Hamburger Menu](/docs/components/hamburger-menu), where each rule is explained, with the sources it draws on
