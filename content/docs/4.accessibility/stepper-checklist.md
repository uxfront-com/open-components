---
title: Accessible Stepper Checklist (WCAG)
description: Every Stepper rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Stepper
---

Here's every rule for the [Stepper](/docs/components/stepper) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Stepper's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Stepper's checklist](/docs/components/stepper#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`stepper/contrast`](/docs/components/stepper/ui#ui-checklist) | Must | Every name, number and note has at least 4.5:1 against its background, on a step nobody has reached too | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`stepper/mark-contrast`](/docs/components/stepper/ui#ui-checklist) | Must | Each mark that shows a state has at least 3:1 against what's around it | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`stepper/state-look`](/docs/components/stepper/ui#ui-checklist) | Must | Done, current, not yet, optional and failed differ by more than color, in every layout | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`stepper/focus-visible`](/docs/components/stepper/ui#ui-checklist) | Must | A step people can press, and the compact line, show when they have focus, with at least 3:1 against the background | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 2.4.7, 1.4.11 (AA) |
| [`stepper/target-size`](/docs/components/stepper/ui#ui-checklist) | Must | A step people can press is at least 24 × 24px, in the compact layout too | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`stepper/fits-screen`](/docs/components/stepper/ui#ui-checklist) | Must | At 320px wide, nothing scrolls sideways, left to right or right to left | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`stepper/whole-names`](/docs/components/stepper/ui#ui-checklist) | Must | A name that shows wraps and is never cut off, and the current step's whole name always shows | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | Open Components, beyond WCAG 1.4.10 (AA) |
| [`stepper/nothing-hidden`](/docs/components/stepper/ui#ui-checklist) | Must | In the compact layout, one press shows every name and note, with no script | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`stepper/resizable`](/docs/components/stepper/ui#ui-checklist) | Must | It's sized in `rem`, and larger text or wider text spacing clips nothing | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA), [1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) (AA) | Open Components, beyond WCAG 1.4.4, 1.4.12 (AA) |
| [`stepper/forced-colors`](/docs/components/stepper/ui#ui-checklist) | Must | Marks, states and the focus ring stay visible in forced colors mode | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`stepper/goes-back`](/docs/components/stepper/ux#ux-checklist) | Must | A step people have reached can be pressed, with a click, a tap or the keyboard | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`stepper/acts-on-release`](/docs/components/stepper/ux#ux-checklist) | Must | A step acts when the press is released, and not when it starts | [2.5.2 Pointer Cancellation](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html) (A) | WCAG 2.5.2 (A) |
| [`stepper/keeps-focus`](/docs/components/stepper/ux#ux-checklist) | Must | A pressed step keeps focus as it becomes the current one, unless the page moves it | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`stepper/moves-focus`](/docs/components/stepper/ux#ux-checklist) | Must | When a step changes in place, the page moves focus to the new step's heading | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`stepper/page-title`](/docs/components/stepper/ux#ux-checklist) | Must | The page's title names the current step | [2.4.2 Page Titled](https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html) (A) | WCAG 2.4.2 (A) |
| [`stepper/title-count`](/docs/components/stepper/ux#ux-checklist) | Should | The title starts with where people are, like "Step 2 of 4" | [2.4.2 Page Titled](https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html) (A) | Open Components, beyond WCAG 2.4.2 (A) |
| [`stepper/same-place`](/docs/components/stepper/ux#ux-checklist) | Must | It's in the same place, with the same steps, on every step's page | [3.2.3 Consistent Navigation](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html) (AA) | Open Components, beyond WCAG 3.2.3 (AA) |
| [`stepper/error-step`](/docs/components/stepper/ux#ux-checklist) | Must | A step with an error says so in words that show in every layout, and people can go to it, where the field says what's wrong | [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) (A) | WCAG 3.3.1 (A) |
| [`stepper/keeps-answers`](/docs/components/stepper/ux#ux-checklist) | Must | Going back shows the answers as people left them, and nothing is asked twice | [3.3.7 Redundant Entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html) (A) | WCAG 3.3.7 (A) |
| [`stepper/check-answers`](/docs/components/stepper/ux#ux-checklist) | Should | The last step lets people check their answers before they send them | [3.3.4 Error Prevention (Legal, Financial, Data)](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html) (AA) | Open Components, beyond WCAG 3.3.4 (AA) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`stepper/named-list`](/docs/components/stepper/ax#ax-checklist) | Must | The steps are an `<ol>` with a name, which Safari keeps as a list | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`stepper/reading-order`](/docs/components/stepper/ax#ax-checklist) | Must | The steps are in the DOM in their own order | [1.3.2 Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) (A) | WCAG 1.3.2 (A) |
| [`stepper/current-step`](/docs/components/stepper/ax#ax-checklist) | Must | `aria-current="step"` is on the link, button or text of the current step, and never on its `<li>` | None | WAI-ARIA |
| [`stepper/state-words`](/docs/components/stepper/ax#ax-checklist) | Must | Each state is in the step's text, in words, and `labels` translates them | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | Open Components, beyond WCAG 1.3.1 (A) |
| [`stepper/no-tab-roles`](/docs/components/stepper/ax#ax-checklist) | Must | It has no `tablist`, `tab` or `tabpanel` | None | WAI-ARIA |
| [`stepper/role-and-name`](/docs/components/stepper/ax#ax-checklist) | Must | A step people can press is a native link or button, named by its number, its name and its state | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`stepper/heard-well`](/docs/components/stepper/ax#ax-checklist) | Should | NVDA, JAWS, Narrator, VoiceOver and TalkBack say each step's name and state | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 4.1.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [Stepper](/docs/components/stepper), where each rule is explained, with the sources it draws on
