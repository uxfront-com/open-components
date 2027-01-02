---
title: Accessible Page Hero Checklist (WCAG)
description: Every Page Hero rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Page Hero
---

Here's every rule for the [Page Hero](/docs/components/page-hero) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Page Hero's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Page Hero's checklist](/docs/components/page-hero#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`page-hero/contrast`](/docs/components/page-hero/ui#ui-checklist) | Must | The heading, the eyebrow, the text and its links have 4.5:1 on the hero's background, in light and dark mode | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`page-hero/actions-contrast`](/docs/components/page-hero/ui#ui-checklist) | Must | Each action's label has 4.5:1 on what's behind it, and its focus ring 3:1, in every state, in light and dark mode | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.3, 1.4.11 (AA) |
| [`page-hero/text-over-media`](/docs/components/page-hero/ui#ui-checklist) | Must | Text over a picture or a video has 4.5:1 at every width, from a solid panel behind it or something as sure | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`page-hero/reading-width`](/docs/components/page-hero/ui#ui-checklist) | Should | A line of its text has 80 characters at most, or 40 in Chinese, Japanese and Korean | [1.4.8 Visual Presentation](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html) (AAA) | Open Components, beyond WCAG 1.4.8 (AAA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`page-hero/heading`](/docs/components/page-hero/ux#ux-checklist) | Must | The title is a real heading element | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`page-hero/heading-level`](/docs/components/page-hero/ux#ux-checklist) | Must | The heading is an `<h1>` by default, and its level can change to fit the page | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | Open Components, beyond WCAG 1.3.1 (A) |
| [`page-hero/one-h1`](/docs/components/page-hero/ux#ux-checklist) | Should | The page has one `<h1>` | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | Open Components, beyond WCAG 1.3.1 (A) |
| [`page-hero/heading-alone`](/docs/components/page-hero/ux#ux-checklist) | Must | The heading says what the page is about without the line above it | [2.4.6 Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) (AA) | WCAG 2.4.6 (AA) |
| [`page-hero/eyebrow-not-heading`](/docs/components/page-hero/ux#ux-checklist) | Must | The line above the heading is a paragraph, and not a heading | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`page-hero/image-alt`](/docs/components/page-hero/ux#ux-checklist) | Must | An image that's decoration has `alt=""`, and one that says something the text doesn't has an alternative that says it | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`page-hero/source-order`](/docs/components/page-hero/ux#ux-checklist) | Must | The parts are in the code in the order people see them, and no style moves one | [1.3.2 Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) (A), [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | Open Components, beyond WCAG 1.3.2, 2.4.3 (A) |
| [`page-hero/reflow`](/docs/components/page-hero/ux#ux-checklist) | Must | At 320 CSS pixels wide it's one column, with the text and the image whole, and nothing scrolls sideways | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`page-hero/long-words`](/docs/components/page-hero/ux#ux-checklist) | Must | A long word or a wide image never makes the hero wider than its room | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`page-hero/stop-motion`](/docs/components/page-hero/ux#ux-checklist) | Must | Motion that starts by itself and lasts more than 5 seconds has a control that pauses, stops or hides it | [2.2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) (A) | WCAG 2.2.2 (A) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`page-hero/no-landmark`](/docs/components/page-hero/ax#ax-checklist) | Should | It has no landmark role unless the app names it | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | Open Components, beyond WCAG 1.3.1 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Page Hero](/docs/components/page-hero), where each rule is explained, with the sources it draws on
