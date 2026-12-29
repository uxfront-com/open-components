---
title: Accessible Form Checklist (WCAG)
description: Every Form rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Form
---

Here's every rule for the [Form](/docs/components/form) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Form's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Form's checklist](/docs/components/form#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`form/contrast`](/docs/components/form/ui#ui-checklist) | Must | Every word in the summary and the status has 4.5:1 against its background, links included | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`form/mark-contrast`](/docs/components/form/ui#ui-checklist) | Must | The summary's icon has 3:1 against what's around it | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`form/not-color-alone`](/docs/components/form/ui#ui-checklist) | Must | The summary says "Error" in words, and has an icon | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`form/focus-visible`](/docs/components/form/ui#ui-checklist) | Must | The summary and its links show when they have focus, with 3:1 | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 2.4.7 (AA), 1.4.11 (AA) |
| [`form/focus-in-sight`](/docs/components/form/ui#ui-checklist) | Must | After a link in the summary, the control and its label or legend are in sight | [2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) (AA) | Open Components, beyond WCAG 2.4.11 (AA) |
| [`form/target-size`](/docs/components/form/ui#ui-checklist) | Must | Each link in the summary is at least 24px tall | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`form/fits-screen`](/docs/components/form/ui#ui-checklist) | Must | Nothing the Form adds scrolls sideways at 320px | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`form/resizable`](/docs/components/form/ui#ui-checklist) | Must | It's sized in `rem`, and larger text or spacing clips nothing | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA), [1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) (AA) | Open Components, beyond WCAG 1.4.4 (AA), 1.4.12 (AA) |
| [`form/forced-colors`](/docs/components/form/ui#ui-checklist) | Must | The summary, its links and the focus ring stay visible in forced colors | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`form/error-summary`](/docs/components/form/ux#ux-checklist) | Must | After a failed submit, or when the page arrives with errors, a summary at the top lists every error, under a heading | [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) (A) | Open Components, beyond WCAG 3.3.1 (A) |
| [`form/moves-focus`](/docs/components/form/ux#ux-checklist) | Must | After a failed submit, once the errors are in the page, focus goes to the summary, or to the first wrong control when there's none | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`form/links-work`](/docs/components/form/ux#ux-checklist) | Must | Each error links to its control, groups and custom controls included, and focus lands there | [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) (A) | Open Components, beyond WCAG 3.3.1 (A) |
| [`form/errors-in-order`](/docs/components/form/ux#ux-checklist) | Should | The errors are in the fields' order | [1.3.2 Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) (A) | Open Components, beyond WCAG 1.3.2 (A) |
| [`form/press-lands`](/docs/components/form/ux#ux-checklist) | Must | An error never shows between a press and its release | [2.5.2 Pointer Cancellation](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html) (A) | Open Components, beyond WCAG 2.5.2 (A) |
| [`form/no-surprises`](/docs/components/form/ux#ux-checklist) | Must | Changing a field never submits the form or moves people by itself | [3.2.2 On Input](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html) (A) | WCAG 3.2.2 (A) |
| [`form/form-error`](/docs/components/form/ux#ux-checklist) | Must | An error about the whole form shows in the summary, as text, even with the summary off | [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) (A) | WCAG 3.3.1 (A) |
| [`form/says-result`](/docs/components/form/ux#ux-checklist) | Must | A submit that leaves people on the page says what happened in a status message | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`form/error-in-words`](/docs/components/form/ux#ux-checklist) | Must | Each error says which field and what's wrong, in words | [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) (A) | WCAG 3.3.1 (A) |
| [`form/suggests-fix`](/docs/components/form/ux#ux-checklist) | Must | Each error says how to fix it, when that's known | [3.3.3 Error Suggestion](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html) (AA) | WCAG 3.3.3 (AA) |
| [`form/says-first`](/docs/components/form/ux#ux-checklist) | Must | Each field has a label, and a hint for a format people have to follow | [3.3.2 Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) (A) | WCAG 3.3.2 (A) |
| [`form/keeps-values`](/docs/components/form/ux#ux-checklist) | Must | After any failure every value is as people left it, but for a password the server refused | [3.3.7 Redundant Entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html) (A) | Open Components, beyond WCAG 3.3.7 (A) |
| [`form/not-twice`](/docs/components/form/ux#ux-checklist) | Must | Nothing people already gave is asked again, unless it's needed for security | [3.3.7 Redundant Entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html) (A) | WCAG 3.3.7 (A) |
| [`form/check-answers`](/docs/components/form/ux#ux-checklist) | Must | A legal or financial submit can be undone, or is checked with people first | [3.3.4 Error Prevention (Legal, Financial, Data)](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html) (AA) | WCAG 3.3.4 (AA) |
| [`form/allows-paste`](/docs/components/form/ux#ux-checklist) | Must | Pasting and password managers work in every field | [3.3.8 Accessible Authentication (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html) (AA) | WCAG 3.3.8 (AA) |
| [`form/grouped`](/docs/components/form/ux#ux-checklist) | Must | Controls that answer one question are in a `<fieldset>` with a `<legend>` | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`form/added-fields`](/docs/components/form/ux#ux-checklist) | Should | Adding a field moves focus to it, and removing one moves focus to a field beside it | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | Open Components, beyond WCAG 2.4.3 (A) |
| [`form/autofill`](/docs/components/form/ux#ux-checklist) | Must | Fields about the person have the right `autocomplete` | [1.3.5 Identify Input Purpose](https://www.w3.org/WAI/WCAG22/Understanding/identify-input-purpose.html) (AA) | WCAG 1.3.5 (AA) |
| [`form/enough-time`](/docs/components/form/ux#ux-checklist) | Must | A time limit can be turned off or made longer | [2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) (A) | WCAG 2.2.1 (A) |
| [`form/error-title`](/docs/components/form/ux#ux-checklist) | Should | A page that comes back with errors has a title that starts with "Error: " | [2.4.2 Page Titled](https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html) (A) | Open Components, beyond WCAG 2.4.2 (A) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`form/summary-role`](/docs/components/form/ax#ax-checklist) | Must | The summary is a `group` with a name. Inside it, an `alert` holds a heading at the page's level and a list of links | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 1.3.1 (A), 4.1.2 (A) |
| [`form/one-voice`](/docs/components/form/ax#ax-checklist) | Must | A failed submit has one announcement: the alert inside the summary, or a status message when focus goes to a control. Fixing things doesn't repeat it | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | Open Components, beyond WCAG 4.1.3 (AA) |
| [`form/landmark`](/docs/components/form/ax#ax-checklist) | Should | The form has a name only when it's worth a landmark | None | WAI-ARIA |
| [`form/heard-well`](/docs/components/form/ax#ax-checklist) | Should | NVDA, JAWS, Narrator, VoiceOver and TalkBack read every error as the summary appears, and say a success message once | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | Open Components, beyond WCAG 4.1.3 (AA) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [Form](/docs/components/form), where each rule is explained, with the sources it draws on
