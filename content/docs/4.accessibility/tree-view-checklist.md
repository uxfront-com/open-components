---
title: Accessible Tree View Checklist (WCAG)
description: Every Tree View rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Tree View
---

Here's every rule for the [Tree View](/docs/components/tree-view) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Tree View's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Tree View's checklist](/docs/components/tree-view#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`tree-view/contrast`](/docs/components/tree-view/ui#ui-checklist) | Must | Names and messages have a contrast of 4.5:1 against their background, at rest, on hover and selected | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`tree-view/parts-contrast`](/docs/components/tree-view/ui#ui-checklist) | Must | The chevron, the box, the selected mark and the focus ring have a contrast of 3:1 against what's around them | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`tree-view/selected-mark`](/docs/components/tree-view/ui#ui-checklist) | Must | A selected item has a mark that isn't color alone, and it looks different from the focused one | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`tree-view/focus-visible`](/docs/components/tree-view/ui#ui-checklist) | Must | The item with keyboard focus shows a ring, and nothing cuts it off | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA) | WCAG 2.4.7 (AA) |
| [`tree-view/names-wrap`](/docs/components/tree-view/ui#ui-checklist) | Must | A long name wraps, and is never cut off | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | Open Components, beyond WCAG 1.4.10 (AA) |
| [`tree-view/fits-screen`](/docs/components/tree-view/ui#ui-checklist) | Must | Five levels fit a screen 320px wide with no sideways scrolling | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`tree-view/target-size`](/docs/components/tree-view/ui#ui-checklist) | Must | Each row, chevron and box is at least 24 × 24px | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`tree-view/resizable`](/docs/components/tree-view/ui#ui-checklist) | Must | It's sized in `rem`, and text at 200% loses nothing | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA) | WCAG 1.4.4 (AA) |
| [`tree-view/reduced-motion`](/docs/components/tree-view/ui#ui-checklist) | Must | With `prefers-reduced-motion: reduce`, the chevron changes without turning | [2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) (AAA) | WCAG 2.3.3 (AAA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`tree-view/not-site-navigation`](/docs/components/tree-view/ux#ux-checklist) | Must | A site's navigation is nested lists of links, like the [Navigation Menu](/docs/components/navigation-menu), not a tree | None | APG |
| [`tree-view/one-tab-stop`](/docs/components/tree-view/ux#ux-checklist) | Must | The tree is one tab stop: the item that last had focus, or the first selected one on screen, or the first | None | APG |
| [`tree-view/arrow-keys`](/docs/components/tree-view/ux#ux-checklist) | Must | `ArrowUp` and `ArrowDown` move through the items on screen, and `Home` and `End` go to the first and the last | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A), APG |
| [`tree-view/open-close-keys`](/docs/components/tree-view/ux#ux-checklist) | Must | `ArrowRight` opens a branch, then goes into it, and `ArrowLeft` closes it, then goes to its parent | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A), APG |
| [`tree-view/typeahead`](/docs/components/tree-view/ux#ux-checklist) | Must | Typing the start of a name goes to it, capitals and symbols included. The arrows, `Home`, `End`, `Enter` and `*` end the typing, and `Shift` doesn't | None | APG |
| [`tree-view/open-siblings`](/docs/components/tree-view/ux#ux-checklist) | Should | `*` opens every branch beside the focused item | None | APG |
| [`tree-view/focus-never-selects`](/docs/components/tree-view/ux#ux-checklist) | Must | Moving focus selects nothing | None | APG |
| [`tree-view/select-keys`](/docs/components/tree-view/ux#ux-checklist) | Must | `Space` selects or checks the focused item, and leaves its branch as it was | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A), APG |
| [`tree-view/keeps-focus`](/docs/components/tree-view/ux#ux-checklist) | Must | Focus stays where it is as branches open. When its item leaves, it goes to the nearest branch above it that's still shown, or at the top level to the item now in its place, or the last | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | Open Components, beyond WCAG 2.4.3 (A) |
| [`tree-view/load-announced`](/docs/components/tree-view/ux#ux-checklist) | Must | How a load ended is announced, with the branch's name | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`tree-view/one-action`](/docs/components/tree-view/ux#ux-checklist) | Must | An item holds no link, button or field, and any other action is in a toolbar or a menu | None | APG |
| [`tree-view/drag-alternative`](/docs/components/tree-view/ux#ux-checklist) | Must | An app that lets people drag items also lets them move one without dragging | [2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) (AA) | WCAG 2.5.7 (AA) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`tree-view/tree-role`](/docs/components/tree-view/ax#ax-checklist) | Must | The root is a `tree` that owns every item on screen, with no other role between them | None | WAI-ARIA |
| [`tree-view/named`](/docs/components/tree-view/ax#ax-checklist) | Must | The tree has a name that says what's in it | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`tree-view/item-name`](/docs/components/tree-view/ax#ax-checklist) | Must | An item's name is its `label`, and it holds any text the `item` and `icon` slots show | [2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) (A), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 2.5.3, 4.1.2 (A) |
| [`tree-view/level-position`](/docs/components/tree-view/ax#ax-checklist) | Must | Every item has its `aria-level`, `aria-posinset` and `aria-setsize` | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A), WAI-ARIA |
| [`tree-view/expanded-state`](/docs/components/tree-view/ax#ax-checklist) | Must | Every branch has `aria-expanded`, and no other item does | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), APG |
| [`tree-view/selected-state`](/docs/components/tree-view/ax#ax-checklist) | Must | With `single`, items have `aria-selected`, and a disabled one only when it's selected. With `multiple`, they have `aria-checked`, `mixed` included, and the tree `aria-multiselectable`. Never both | None | APG |
| [`tree-view/heard-well`](/docs/components/tree-view/ax#ax-checklist) | Should | NVDA, JAWS, Narrator, VoiceOver and TalkBack say each item's name, level and state | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 4.1.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Tree View](/docs/components/tree-view), where each rule is explained, with the sources it draws on
