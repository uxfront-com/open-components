---
title: Accessible Confirm Dialog Checklist (WCAG)
description: Every Confirm Dialog rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Confirm Dialog
---

Here's every rule for the [Confirm Dialog](/docs/components/confirm-dialog) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Confirm Dialog's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Confirm Dialog's checklist](/docs/components/confirm-dialog#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`confirm-dialog/contrast`](/docs/components/confirm-dialog/ui#ui-checklist) | Must | The title, the description, both buttons' labels and the error have a contrast of 4.5:1, and those that show as an action runs keep it | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`confirm-dialog/mark-contrast`](/docs/components/confirm-dialog/ui#ui-checklist) | Must | The focus ring and the error's icon have a contrast of 3:1 against what's around them | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`confirm-dialog/destructive-look`](/docs/components/confirm-dialog/ui#ui-checklist) | Must | A destructive question says what it destroys on its yes button, and the error color only adds to it | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`confirm-dialog/error-look`](/docs/components/confirm-dialog/ui#ui-checklist) | Must | An error has an icon and words, and never rests on color alone | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`confirm-dialog/focus-visible`](/docs/components/confirm-dialog/ui#ui-checklist) | Must | The button with focus shows it, from the moment a question opens from the keyboard | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA) | WCAG 2.4.7 (AA) |
| [`confirm-dialog/target-size`](/docs/components/confirm-dialog/ui#ui-checklist) | Must | Each button is at least 24 × 24px | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`confirm-dialog/fits-screen`](/docs/components/confirm-dialog/ui#ui-checklist) | Must | Long labels and a long error wrap at 320px wide, in either direction, and nothing is cut off | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`confirm-dialog/forced-colors`](/docs/components/confirm-dialog/ui#ui-checklist) | Must | The panel, both buttons, the focus ring and the error stay visible in forced colors | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`confirm-dialog/undo-first`](/docs/components/confirm-dialog/ux#ux-checklist) | Should | What can be undone acts at once and offers Undo, with no question | [3.3.4 Error Prevention (Legal, Financial, Data)](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html) (AA) | Open Components, beyond WCAG 3.3.4 (AA) |
| [`confirm-dialog/before-harm`](/docs/components/confirm-dialog/ux#ux-checklist) | Must | Deleting people's data for good, spending their money and committing them legally asks first | [3.3.4 Error Prevention (Legal, Financial, Data)](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html) (AA) | WCAG 3.3.4 (AA) |
| [`confirm-dialog/title-asks`](/docs/components/confirm-dialog/ux#ux-checklist) | Must | The title asks about the thing by name, like "Delete Atlas?", and never "Are you sure?" | [2.4.6 Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) (AA) | WCAG 2.4.6 (AA) |
| [`confirm-dialog/outcome-names`](/docs/components/confirm-dialog/ux#ux-checklist) | Must | The yes button is a verb and the thing, like "Delete project", and never "Yes" or "OK" | [2.4.6 Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) (AA) | Open Components, beyond WCAG 2.4.6 (AA) |
| [`confirm-dialog/safe-focus`](/docs/components/confirm-dialog/ux#ux-checklist) | Must | Focus starts on the button that changes nothing, on every question | None | APG |
| [`confirm-dialog/way-out`](/docs/components/confirm-dialog/ux#ux-checklist) | Must | The no button and `Escape` answer no, except as the action runs | [2.1.2 No Keyboard Trap](https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html) (A) | WCAG 2.1.2 (A), APG |
| [`confirm-dialog/says-busy`](/docs/components/confirm-dialog/ux#ux-checklist) | Must | As the action runs, the yes button keeps its focus and shows that it's busy, and screen readers hear it | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`confirm-dialog/error-in-place`](/docs/components/confirm-dialog/ux#ux-checklist) | Must | A failure shows inside the question and is announced, and people can try again or leave | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`confirm-dialog/return-focus`](/docs/components/confirm-dialog/ux#ux-checklist) | Must | Focus goes back to what asked, or when that's gone, to what `returnFocus` gives or the nearest thing left around it that takes focus, and never to `<body>`. That holds for a question asked over another too | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A), APG |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`confirm-dialog/role-and-name`](/docs/components/confirm-dialog/ax#ax-checklist) | Must | It's an `alertdialog` named by its title, so `getByRole("alertdialog", { name })` finds it | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), WAI-ARIA |
| [`confirm-dialog/described`](/docs/components/confirm-dialog/ax#ax-checklist) | Must | Its description is linked with `aria-describedby` | None | WAI-ARIA, APG |
| [`confirm-dialog/heard-well`](/docs/components/confirm-dialog/ax#ax-checklist) | Should | NVDA, JAWS, Narrator, VoiceOver and TalkBack say the title, the description, the button with focus, and an error | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 4.1.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Confirm Dialog](/docs/components/confirm-dialog), where each rule is explained, with the sources it draws on
