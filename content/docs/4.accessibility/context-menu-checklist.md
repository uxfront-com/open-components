---
title: Accessible Context Menu Checklist (WCAG)
description: Every Context Menu rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Context Menu
---

Here's every rule for the [Context Menu](/docs/components/context-menu) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Context Menu's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Context Menu's checklist](/docs/components/context-menu#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`context-menu/contrast`](/docs/components/context-menu/ui#ui-checklist) | Must | Item, label, shortcut and destructive text have 4.5:1 against the panel and against the highlighted item, in every color | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`context-menu/highlight-visible`](/docs/components/context-menu/ui#ui-checklist) | Must | The focused item has a ring or a fill with 3:1 against the panel | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA), [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA) | WCAG 1.4.11, 2.4.7 (AA) |
| [`context-menu/fits-screen`](/docs/components/context-menu/ui#ui-checklist) | Must | It's never wider or taller than the viewport, down to 320 × 256, and its items scroll inside it | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`context-menu/visible-way`](/docs/components/context-menu/ux#ux-checklist) | Must | Every action in it can be reached from a control people can see, like a "More actions" button | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | Open Components, beyond WCAG 2.1.1 (A) |
| [`context-menu/same-words`](/docs/components/context-menu/ux#ux-checklist) | Must | An action has the same words in the menu and on the visible control | [3.2.4 Consistent Identification](https://www.w3.org/WAI/WCAG22/Understanding/consistent-identification.html) (AA) | WCAG 3.2.4 (AA) |
| [`context-menu/keyboard-opens`](/docs/components/context-menu/ux#ux-checklist) | Must | `Shift+F10` and the Menu key open it, once for each press, even where the browser sends no event | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A), APG |
| [`context-menu/focusable-things`](/docs/components/context-menu/ux#ux-checklist) | Must | Each thing can take focus, or holds something that can | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`context-menu/lift-does-nothing`](/docs/components/context-menu/ux#ux-checklist) | Must | Lifting the button or finger that opened it runs no item, follows no link and leaves it open | [2.5.2 Pointer Cancellation](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html) (A) | WCAG 2.5.2 (A) |
| [`context-menu/focus-first-item`](/docs/components/context-menu/ux#ux-checklist) | Must | However it opens, focus moves to its first item, and stays on the first one as the items change, until people press a key or point at an item | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A), APG |
| [`context-menu/focus-return`](/docs/components/context-menu/ux#ux-checklist) | Must | `Escape`, `Tab` and running an item give focus back to the thing or a control in it, before the item's action runs. Only a thing with nothing to focus gives it back to what had it before | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A), APG |
| [`context-menu/one-level`](/docs/components/context-menu/ux#ux-checklist) | Should | It holds one level of items | [1.4.13 Content on Hover or Focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html) (AA) | Open Components, beyond WCAG 1.4.13 (AA) |
| [`context-menu/screen-reader-modes`](/docs/components/context-menu/ux#ux-checklist) | Should | With NVDA and JAWS, opening it announces its name and first item, and the arrows reach the rest without switching modes by hand | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 4.1.2 (A) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`context-menu/menu-role`](/docs/components/context-menu/ax#ax-checklist) | Must | It's `role="menu"`, and its only accessibility children are items, groups and separators | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A), [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WAI-ARIA, WCAG 4.1.2, 1.3.1 (A) |
| [`context-menu/named`](/docs/components/context-menu/ax#ax-checklist) | Must | `label` names it, through `aria-label` | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), APG |
| [`context-menu/claims-nothing`](/docs/components/context-menu/ax#ax-checklist) | Must | It adds no role, name or `aria-haspopup` to its area or its things | None | WAI-ARIA |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Context Menu](/docs/components/context-menu), where each rule is explained, with the sources it draws on
