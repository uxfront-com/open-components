---
title: Accessible Tabs Checklist (WCAG)
description: Every Tabs rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Tabs
---

Here's every rule for the [Tabs](/docs/components/tabs) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Tabs's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Tabs's checklist](/docs/components/tabs#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`tabs/contrast`](/docs/components/tabs/ui#ui-checklist) | Must | The text of open, closed and hovered tabs has at least 4.5:1 against its background | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`tabs/open-mark`](/docs/components/tabs/ui#ui-checklist) | Must | A mark with at least 3:1 against what's around it shows which tab is open, so its text color never does it alone | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.1 (A), 1.4.11 (AA) |
| [`tabs/focus-visible`](/docs/components/tabs/ui#ui-checklist) | Must | Tabs and panels show a focus ring with at least 3:1, and the ring doesn't cover the open tab's mark | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 2.4.7, 1.4.11 (AA) |
| [`tabs/fits-screen`](/docs/components/tabs/ui#ui-checklist) | Must | Tabs wrap onto more rows and long labels wrap inside their tab, so nothing scrolls sideways at 320px | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`tabs/vertical-stacks`](/docs/components/tabs/ui#ui-checklist) | Must | Vertical tabs move above their panel, still in a column, when there's no room beside it | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`tabs/resizable`](/docs/components/tabs/ui#ui-checklist) | Must | It's sized in `rem`, and larger text or wider text spacing cuts nothing off | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA), [1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) (AA) | Open Components, beyond WCAG 1.4.4, 1.4.12 (AA) |
| [`tabs/target-size`](/docs/components/tabs/ui#ui-checklist) | Must | Each tab is at least 24 × 24px | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`tabs/coarse-target-size`](/docs/components/tabs/ui#ui-checklist) | Should | With a coarse pointer, each tab is at least 44px tall | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | Open Components, beyond WCAG 2.5.8 (AA) |
| [`tabs/forced-colors`](/docs/components/tabs/ui#ui-checklist) | Must | The open tab's mark and the focus ring stay visible in forced colors, and closed tabs show no mark | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |
| [`tabs/reduced-motion`](/docs/components/tabs/ui#ui-checklist) | Should | Nothing slides when people ask for less motion | [2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) (AAA) | WCAG 2.3.3 (AAA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`tabs/same-page`](/docs/components/tabs/ux#ux-checklist) | Must | Every tab opens a panel on the same page, and links to other pages are a `<nav>` with `aria-current="page"`, like the [Navigation Menu](/docs/components/navigation-menu) | None | WAI-ARIA |
| [`tabs/icon-hidden`](/docs/components/tabs/ux#ux-checklist) | Must | An icon in the `leading` slot is hidden from assistive technologies | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`tabs/badge-in-name`](/docs/components/tabs/ux#ux-checklist) | Must | A count in a tab makes sense when it's read as part of the tab's name | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 4.1.2 (A) |
| [`tabs/no-close-button`](/docs/components/tabs/ux#ux-checklist) | Must | A tab holds no button, link or field | None | WAI-ARIA |
| [`tabs/one-tab-stop`](/docs/components/tabs/ux#ux-checklist) | Must | `Tab` stops once in the list, on the open tab, and then goes to the panel | None | APG |
| [`tabs/arrow-keys`](/docs/components/tabs/ux#ux-checklist) | Must | `ArrowLeft` and `ArrowRight` move between horizontal tabs, and swap in right-to-left languages | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A), APG |
| [`tabs/vertical-keys`](/docs/components/tabs/ux#ux-checklist) | Must | `ArrowUp` and `ArrowDown` move between vertical tabs, and a horizontal list leaves them to the page | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A), APG |
| [`tabs/wraps`](/docs/components/tabs/ux#ux-checklist) | Should | The arrow keys wrap, from the last tab to the first and back | None | APG |
| [`tabs/home-end`](/docs/components/tabs/ux#ux-checklist) | Should | `Home` and `End` move to the first and the last tab | None | APG |
| [`tabs/activation`](/docs/components/tabs/ux#ux-checklist) | Must | A tab opens as the arrow keys reach it by default, and only on a press, `Enter` or `Space` when `activation` is `manual` | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A), APG |
| [`tabs/slow-panels`](/docs/components/tabs/ux#ux-checklist) | Must | Tabs whose panels take time to load set `activation` to `manual` | None | APG |
| [`tabs/keeps-focus`](/docs/components/tabs/ux#ux-checklist) | Must | Opening a tab leaves focus on the tab | [3.2.1 On Focus](https://www.w3.org/WAI/WCAG22/Understanding/on-focus.html) (A) | WCAG 3.2.1 (A) |
| [`tabs/disabled-reachable`](/docs/components/tabs/ux#ux-checklist) | Should | The arrow keys reach a disabled tab | None | APG |
| [`tabs/disabled-inert`](/docs/components/tabs/ux#ux-checklist) | Must | A disabled tab has `aria-disabled="true"` and no `href`, and nothing but `value` opens it | None | WAI-ARIA |
| [`tabs/panel-focus`](/docs/components/tabs/ux#ux-checklist) | Must | Every panel has a tab stop, so `Tab` goes from a tab to its panel | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | Open Components, beyond WCAG 2.1.1 (A), APG |
| [`tabs/before-script`](/docs/components/tabs/ux#ux-checklist) | Must | Before the script runs, the open panel shows and every other enabled tab opens its panel, from the keyboard too | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | Open Components, beyond WCAG 2.1.1 (A) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`tabs/roles`](/docs/components/tabs/ax#ax-checklist) | Must | The list is a `tablist` that holds only `tab`s, and each panel is a `tabpanel` | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WAI-ARIA, WCAG 4.1.2 (A) |
| [`tabs/list-named`](/docs/components/tabs/ax#ax-checklist) | Must | The list has a name that says what its tabs are for | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), APG |
| [`tabs/selected-state`](/docs/components/tabs/ax#ax-checklist) | Must | Every tab has `aria-selected`, and it's `"true"` on the open one alone | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WAI-ARIA, WCAG 4.1.2 (A) |
| [`tabs/panel-named`](/docs/components/tabs/ax#ax-checklist) | Must | Each tab points at its panel with `aria-controls`, and each panel is named by its tab with `aria-labelledby` | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WAI-ARIA, WCAG 4.1.2 (A) |
| [`tabs/orientation`](/docs/components/tabs/ax#ax-checklist) | Must | A vertical list has `aria-orientation="vertical"` | None | WAI-ARIA |
| [`tabs/one-panel-exposed`](/docs/components/tabs/ax#ax-checklist) | Must | Once the script runs, closed panels are out of the tab order and the accessibility tree | None | WAI-ARIA |
| [`tabs/role-and-name`](/docs/components/tabs/ax#ax-checklist) | Must | The list, each tab and the open panel can be found by role and name | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`tabs/heard-as-tabs`](/docs/components/tabs/ax#ax-checklist) | Should | NVDA, JAWS, Narrator, VoiceOver and TalkBack say each tab's role, state and position | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 4.1.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Tabs](/docs/components/tabs), where each rule is explained, with the sources it draws on
