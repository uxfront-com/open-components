---
title: Accessible Command Palette Checklist
description: Every Command Palette rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Command Palette
---

Here's every rule for the [Command Palette](/docs/components/command-palette) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Command Palette's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Command Palette's checklist](/docs/components/command-palette#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`command-palette/contrast`](/docs/components/command-palette/ui#ui-checklist) | Must | Text, the placeholder included, has 4.5:1, plain and on the highlight, in every color and variant | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`command-palette/buttons-visible`](/docs/components/command-palette/ui#ui-checklist) | Must | The close and Back buttons keep 3:1 for an icon and a focus ring, and 4.5:1 for text, on every panel, at rest, on hover and in focus | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.3, 1.4.11 (AA) |
| [`command-palette/highlight-visible`](/docs/components/command-palette/ui#ui-checklist) | Must | The highlight is an outline at least 2px thick, with 3:1 against what's beside it, and never a tint alone | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA), [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA) | WCAG 1.4.1 (A), 1.4.11, 2.4.7 (AA) |
| [`command-palette/fits-screen`](/docs/components/command-palette/ui#ui-checklist) | Must | At 320 × 256 CSS px, only the list scrolls, and the title and the text field stay on screen | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`command-palette/highlight-in-view`](/docs/components/command-palette/ui#ui-checklist) | Must | The highlighted command is in full view after each key | [2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) (AA) | Open Components, beyond WCAG 2.4.11 (AA) |
| [`command-palette/target-size`](/docs/components/command-palette/ui#ui-checklist) | Must | Commands and buttons are at least 24px tall, and at least 44px to press on touch screens | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | Open Components, beyond WCAG 2.5.8 (AA) |
| [`command-palette/resizable`](/docs/components/command-palette/ui#ui-checklist) | Must | Sizes are in `rem`, and nothing is cut off when the reader's text or spacing grows | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA), [1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) (AA) | WCAG 1.4.4, 1.4.12 (AA) |
| [`command-palette/reduced-motion`](/docs/components/command-palette/ui#ui-checklist) | Should | With `prefers-reduced-motion`, nothing moves as it opens or closes | [2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) (AAA) | WCAG 2.3.3 (AAA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`command-palette/dialog-and-combobox`](/docs/components/command-palette/ux#ux-checklist) | Must | It's a modal dialog that holds a text field with the `combobox` role, `aria-autocomplete="list"`, `aria-expanded` and `aria-controls`, which points at a `listbox` | None | WAI-ARIA, APG |
| [`command-palette/focus-in-text`](/docs/components/command-palette/ux#ux-checklist) | Must | Focus stays in the text field while the highlight moves, and a pointer over a command never moves the highlight | None | APG |
| [`command-palette/visible-title`](/docs/components/command-palette/ux#ux-checklist) | Must | A visible heading names it, as the Dialog's rule asks | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A), [2.4.6 Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) (AA) | WCAG 1.3.1 (A), 2.4.6 (AA) |
| [`command-palette/field-name`](/docs/components/command-palette/ux#ux-checklist) | Must | The text field has a name of its own, and not only a placeholder | [3.3.2 Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) (A), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 3.3.2, 4.1.2 (A) |
| [`command-palette/initial-focus`](/docs/components/command-palette/ux#ux-checklist) | Must | Opening it puts focus in the text field | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A), APG |
| [`command-palette/highlight-first`](/docs/components/command-palette/ux#ux-checklist) | Must | Nothing is highlighted on opening. While the palette filters, the best match is as soon as people type | None | APG |
| [`command-palette/hear-typing`](/docs/components/command-palette/ux#ux-checklist) | Should | `aria-activedescendant` waits for a pause in typing, and goes away when people delete or move the caret | None | Open Components, beyond the APG |
| [`command-palette/highlight-selected`](/docs/components/command-palette/ux#ux-checklist) | Must | The highlighted command alone has `aria-selected="true"` | None | WAI-ARIA |
| [`command-palette/keyboard`](/docs/components/command-palette/ux#ux-checklist) | Must | Every key in the contract does what it says, and nothing needs a pointer | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A), APG |
| [`command-palette/typing-edits`](/docs/components/command-palette/ux#ux-checklist) | Must | Letters, `Space`, `Home`, `End` and the side arrows edit the text, and none of them jumps through the list | None | APG |
| [`command-palette/shortcut-with-modifier`](/docs/components/command-palette/ux#ux-checklist) | Must | The shortcut has a modifier key, and is never a single letter | [2.1.4 Character Key Shortcuts](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html) (A) | Open Components, beyond WCAG 2.1.4 (A) |
| [`command-palette/shortcut-off`](/docs/components/command-palette/ux#ux-checklist) | Must | An app can change the shortcut or turn it off | [2.1.4 Character Key Shortcuts](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html) (A) | Open Components, beyond WCAG 2.1.4 (A) |
| [`command-palette/people-change-shortcut`](/docs/components/command-palette/ux#ux-checklist) | Should | People can change the shortcut or turn it off in the app's settings | [2.1.4 Character Key Shortcuts](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html) (A) | Open Components, beyond WCAG 2.1.4 (A) |
| [`command-palette/visible-button`](/docs/components/command-palette/ux#ux-checklist) | Must | A visible button opens the same palette | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | Open Components, beyond WCAG 2.1.1 (A) |
| [`command-palette/no-results`](/docs/components/command-palette/ux#ux-checklist) | Must | With no match it says so, in text that isn't an option, and screen readers hear it | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`command-palette/result-count`](/docs/components/command-palette/ux#ux-checklist) | Must | The number of matches is announced once typing pauses, never on every key | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`command-palette/loading`](/docs/components/command-palette/ux#ux-checklist) | Must | While commands load, it says so in the list and to screen readers, and people can still type | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`command-palette/groups`](/docs/components/command-palette/ux#ux-checklist) | Must | A group's visible name also names its `role="group"` | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A), WAI-ARIA |
| [`command-palette/shortcut-described`](/docs/components/command-palette/ux#ux-checklist) | Must | A command's shortcut is its description, and never part of its name | [2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) (A) | Open Components, beyond WCAG 2.5.3 (A) |
| [`command-palette/option-no-controls`](/docs/components/command-palette/ux#ux-checklist) | Must | A command holds no button, link or field | None | WAI-ARIA |
| [`command-palette/icons-hidden`](/docs/components/command-palette/ux#ux-checklist) | Must | Icons are hidden from assistive technologies | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`command-palette/disabled`](/docs/components/command-palette/ux#ux-checklist) | Must | A disabled command has `aria-disabled`, the keys skip it, and nothing runs it | None | WAI-ARIA |
| [`command-palette/clear-names`](/docs/components/command-palette/ux#ux-checklist) | Must | A name says what the command does and to what, like "Archive project" | [2.4.6 Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) (AA) | WCAG 2.4.6 (AA) |
| [`command-palette/page-announced`](/docs/components/command-palette/ux#ux-checklist) | Must | A new page changes the title, and its name and count are announced at once | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`command-palette/go-back`](/docs/components/command-palette/ux#ux-checklist) | Must | A Back button and `Backspace` in empty text go back a page, to the command people came from, with focus in the text field | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A), [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.1.1, 2.4.3 (A) |
| [`command-palette/escape`](/docs/components/command-palette/ux#ux-checklist) | Must | Wherever focus is in the palette, `Escape` clears the text, then goes back a page, then closes, one step for each press, with focus in the text field until it closes | [2.1.2 No Keyboard Trap](https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html) (A), [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.1.2, 2.4.3 (A), APG |
| [`command-palette/closes-then-runs`](/docs/components/command-palette/ux#ux-checklist) | Must | It closes and gives focus back to what had it, and then the command runs | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A), APG |
| [`command-palette/focus-after`](/docs/components/command-palette/ux#ux-checklist) | Must | A command that removes what had focus, or opens something, moves focus somewhere that makes sense | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`command-palette/say-it-worked`](/docs/components/command-palette/ux#ux-checklist) | Must | The app says that a command worked or failed, where screen readers hear it | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`command-palette/role-and-name`](/docs/components/command-palette/ax#ax-checklist) | Must | It can be found with `getByRole("dialog", { name })`, its text field with `"combobox"` and each command with `"option"` | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Command Palette](/docs/components/command-palette), where each rule is explained, with the sources it draws on
