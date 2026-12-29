---
title: Accessible Toolbar Checklist (WCAG)
description: Every Toolbar rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Toolbar
---

Here's every rule for the [Toolbar](/docs/components/toolbar) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Toolbar's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Toolbar's checklist](/docs/components/toolbar#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`toolbar/wraps`](/docs/components/toolbar/ui#ui-checklist) | Must | Tools that don't fit wrap onto more rows, with nothing cut off at 320 CSS pixels | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`toolbar/separator-contrast`](/docs/components/toolbar/ui#ui-checklist) | Should | A separator has 3:1 against the surface | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |
| [`toolbar/target-size`](/docs/components/toolbar/ui#ui-checklist) | Must | Each tool is at least 24 by 24 CSS pixels, or has the space around it | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`toolbar/focus-visible`](/docs/components/toolbar/ui#ui-checklist) | Must | The focused tool shows focus, and the bar doesn't clip the ring | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA) | WCAG 2.4.7 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`toolbar/three-tools`](/docs/components/toolbar/ux#ux-checklist) | Should | It holds three or more tools that act on the same thing | None | APG |
| [`toolbar/named`](/docs/components/toolbar/ux#ux-checklist) | Must | It has a name that says what its tools are for | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WAI-ARIA, APG, WCAG 4.1.2 (A) |
| [`toolbar/one-tab-stop`](/docs/components/toolbar/ux#ux-checklist) | Must | One `Tab` goes in and the next goes out, both ways | None | APG |
| [`toolbar/arrow-keys`](/docs/components/toolbar/ux#ux-checklist) | Must | The arrow keys along the bar move between tools, and wrap at the ends | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A), APG |
| [`toolbar/home-end`](/docs/components/toolbar/ux#ux-checklist) | Should | `Home` and `End` move to the first and the last tool | None | APG |
| [`toolbar/return-focus`](/docs/components/toolbar/ux#ux-checklist) | Must | Coming back lands on the last tool used, or on the radio that's on in its group | None | APG |
| [`toolbar/moving-changes-nothing`](/docs/components/toolbar/ux#ux-checklist) | Must | Moving between tools picks nothing and opens nothing. `Space` or `Enter` picks a radio | [3.2.1 On Focus](https://www.w3.org/WAI/WCAG22/Understanding/on-focus.html) (A) | APG, beyond WCAG 3.2.1 (A) |
| [`toolbar/no-text-fields`](/docs/components/toolbar/ux#ux-checklist) | Should | Text fields and sliders go beside the toolbar, or in a Popover it opens | None | APG |
| [`toolbar/no-trap`](/docs/components/toolbar/ux#ux-checklist) | Must | A control it doesn't support keeps its keys and its own tab stop | [2.1.2 No Keyboard Trap](https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html) (A) | WCAG 2.1.2 (A) |
| [`toolbar/keeps-focus`](/docs/components/toolbar/ux#ux-checklist) | Must | When the focused tool goes, is hidden or gets disabled, focus moves to the tool beside it | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A), WAI-ARIA, APG |
| [`toolbar/disabled-tools`](/docs/components/toolbar/ux#ux-checklist) | Should | A disabled tool people need to know about stays focusable, and says why | None | APG |
| [`toolbar/icon-tools`](/docs/components/toolbar/ux#ux-checklist) | Must | An icon-only tool has a name | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`toolbar/icon-tooltips`](/docs/components/toolbar/ux#ux-checklist) | Should | A tooltip shows an icon-only tool's name | None | APG |
| [`toolbar/groups`](/docs/components/toolbar/ux#ux-checklist) | Must | Tools grouped by sight are a named group in the code | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`toolbar/announce-arrival`](/docs/components/toolbar/ux#ux-checklist) | Must | A bar that appears on a selection is announced, and focus stays where it is | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA), [3.2.2 On Input](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html) (A) | WCAG 4.1.3 (AA), 3.2.2 (A) |
| [`toolbar/before-the-list`](/docs/components/toolbar/ux#ux-checklist) | Should | That bar comes right before the list it acts on, and never covers the focused row | [1.3.2 Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) (A), [2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) (AA) | WCAG 1.3.2 (A), 2.4.11 (AA) |
| [`toolbar/leaving-focus`](/docs/components/toolbar/ux#ux-checklist) | Must | When that bar goes while it has focus, focus moves to the list | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`toolbar/editor-shortcut`](/docs/components/toolbar/ux#ux-checklist) | Should | From a text editor, `Alt+F10` goes to its toolbar and `Escape` goes back, and the help says so | None | APG |
| [`toolbar/before-script`](/docs/components/toolbar/ux#ux-checklist) | Must | Before the script runs, every tool has a tab stop and the bar is a named `group` | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 2.1.1 (A), 4.1.2 (A), WAI-ARIA |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`toolbar/role`](/docs/components/toolbar/ax#ax-checklist) | Must | It has `role="toolbar"` once its keys work, and `aria-orientation="vertical"` in a column | None | WAI-ARIA, APG |
| [`toolbar/separator-role`](/docs/components/toolbar/ax#ax-checklist) | Must | A separator has `role="separator"` with the right `aria-orientation`, and never takes focus | None | WAI-ARIA |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Toolbar](/docs/components/toolbar), where each rule is explained, with the sources it draws on
