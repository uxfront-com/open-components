---
title: Accessible Drawer Checklist (WCAG)
description: Every Drawer rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Drawer
---

Here's every rule for the [Drawer](/docs/components/drawer) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Drawer's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Drawer's checklist](/docs/components/drawer#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`drawer/contrast`](/docs/components/drawer/ui#ui-checklist) | Must | The text and the close icon, in every state, have a contrast of 4.5:1 against the panel, and the focus ring has 3:1, on every color of panel | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.3, 1.4.11 (AA) |
| [`drawer/fits-screen`](/docs/components/drawer/ui#ui-checklist) | Must | At 320 × 256 CSS pixels it fits the screen on every edge, and its content scrolls in one direction only | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`drawer/resizable`](/docs/components/drawer/ui#ui-checklist) | Must | No part has a fixed height that cuts off its text, and long words wrap | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA), [1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) (AA) | Open Components, beyond WCAG 1.4.4, 1.4.12 (AA) |
| [`drawer/opens-at-start`](/docs/components/drawer/ui#ui-checklist) | Must | It opens at the start of its content, and where the first control is further down than the screen, an element at the top of the body has `data-autofocus` | None | APG |
| [`drawer/reduced-motion`](/docs/components/drawer/ui#ui-checklist) | Must | It slides only when `prefers-reduced-motion` is `no-preference` | [2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) (AAA) | WCAG 2.3.3 (AAA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`drawer/native-element`](/docs/components/drawer/ux#ux-checklist) | Must | It's a native `<dialog>`, opened with `showModal()`, and never a `<div>` with `role="dialog"` | [2.1.2 No Keyboard Trap](https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html) (A), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 2.1.2, 4.1.2 (A) |
| [`drawer/modal`](/docs/components/drawer/ux#ux-checklist) | Must | While it's open, it's in the top layer and the rest of the page is inert, so nothing behind it can be focused, pressed or read | None | APG |
| [`drawer/contain-focus`](/docs/components/drawer/ux#ux-checklist) | Must | `Tab` and `Shift+Tab` never move focus to the page behind an open drawer | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A), APG |
| [`drawer/named`](/docs/components/drawer/ux#ux-checklist) | Must | It's named by its title, with `aria-labelledby` | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`drawer/visible-title`](/docs/components/drawer/ux#ux-checklist) | Must | Every drawer has a visible title that says what it's for, like "Filters" | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A), [2.4.6 Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) (AA) | WCAG 1.3.1 (A), 2.4.6 (AA) |
| [`drawer/described`](/docs/components/drawer/ux#ux-checklist) | Should | A short description is linked with `aria-describedby`, and longer content, like a form, isn't | None | APG |
| [`drawer/initial-focus`](/docs/components/drawer/ux#ux-checklist) | Must | Opening it moves focus inside, to the element marked with `data-autofocus`, or else the first control in its body, then its first action | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A), APG |
| [`drawer/return-focus`](/docs/components/drawer/ux#ux-checklist) | Must | Closing it moves focus back to the control that opened it, or to a logical place when that control is gone, and also when a Dialog on top closes with it | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A), APG |
| [`drawer/escape`](/docs/components/drawer/ux#ux-checklist) | Must | `Escape`, and the back gesture on Android, ask to close it, unless a control inside handles `Escape` first | None | APG |
| [`drawer/backdrop-dismiss`](/docs/components/drawer/ux#ux-checklist) | Should | A press that starts and ends on the backdrop asks to close it | [2.5.2 Pointer Cancellation](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html) (A) | Open Components, beyond WCAG 2.5.2 (A) |
| [`drawer/swipe-alternative`](/docs/components/drawer/ux#ux-checklist) | Must | Where a swipe closes it, a single press does too | [2.5.1 Pointer Gestures](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html) (A), [2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) (AA) | WCAG 2.5.1 (A), 2.5.7 (AA) |
| [`drawer/layered`](/docs/components/drawer/ux#ux-checklist) | Must | With a Dialog on top of it, `Escape` closes only the Dialog, and focus goes back into the drawer | None | APG |
| [`drawer/one-dialog-on-top`](/docs/components/drawer/ux#ux-checklist) | Should | At most one Dialog opens from a drawer, and never another drawer | None | Open Components, beyond the APG |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`drawer/role-and-name`](/docs/components/drawer/ax#ax-checklist) | Must | It can be found by its role and title alone, with `getByRole("dialog", { name })` | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Drawer](/docs/components/drawer), where each rule is explained, with the sources it draws on
