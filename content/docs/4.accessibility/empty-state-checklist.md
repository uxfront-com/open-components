---
title: Accessible Empty State Checklist (WCAG)
description: Every Empty State rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Empty State
---

Here's every rule for the [Empty State](/docs/components/empty-state) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Empty State's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Empty State's checklist](/docs/components/empty-state#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`empty-state/contrast`](/docs/components/empty-state/ui#ui-checklist) | Must | The heading and the text have at least 4.5:1 against the background | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`empty-state/picture-contrast`](/docs/components/empty-state/ui#ui-checklist) | Should | The picture's main shapes have at least 3:1 against the background, though it's decoration | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |
| [`empty-state/focus-visible`](/docs/components/empty-state/ui#ui-checklist) | Must | The heading shows a ring when it has focus from the keyboard, with at least 3:1 against the background | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 2.4.7, 1.4.11 (AA) |
| [`empty-state/fits-screen`](/docs/components/empty-state/ui#ui-checklist) | Must | At 320px wide, long words wrap and nothing scrolls sideways, in a Card too | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`empty-state/says-why`](/docs/components/empty-state/ux#ux-checklist) | Must | The heading says what's missing, in the words of its kind | [2.4.6 Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) (AA) | WCAG 2.4.6 (AA) |
| [`empty-state/announce-polite`](/docs/components/empty-state/ux#ux-checklist) | Must | `polite` says its heading and its text once, as it appears, through a region that's been there long enough to be heard, and never its actions | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`empty-state/announced-once`](/docs/components/empty-state/ux#ux-checklist) | Must | Each time a search or a filter leaves nothing, exactly one thing says so: the Empty State, the component around it or the page's count | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`empty-state/focus-after-action`](/docs/components/empty-state/ux#ux-checklist) | Must | When its own action removes it, focus goes to what was added, to the list or its heading, or back to the search field | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`empty-state/focus-after-last`](/docs/components/empty-state/ux#ux-checklist) | Must | When people delete the last item, focus goes to its heading | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`empty-state/heading-element`](/docs/components/empty-state/ax#ax-checklist) | Must | The heading is a paragraph until it's given a level, and then a real heading at that level | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`empty-state/heading-level`](/docs/components/empty-state/ax#ax-checklist) | Must | One that starts a section of the page has the level that fits the page's outline | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`empty-state/picture-hidden`](/docs/components/empty-state/ax#ax-checklist) | Must | The picture is hidden from assistive technologies | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`empty-state/words-say-it`](/docs/components/empty-state/ax#ax-checklist) | Must | Everything the picture shows is in the words, and nothing in it can be pressed | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`empty-state/reading-order`](/docs/components/empty-state/ax#ax-checklist) | Must | The heading, the text and the actions are in the DOM in that order | [1.3.2 Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) (A) | WCAG 1.3.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Empty State](/docs/components/empty-state), where each rule is explained, with the sources it draws on
