---
title: Accessible Accordion Checklist (WCAG)
description: Every Accordion rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Accordion
---

Here's every rule for the [Accordion](/docs/components/accordion) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Accordion's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Accordion's checklist](/docs/components/accordion#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`accordion/contrast`](/docs/components/accordion/ui#ui-checklist) | Must | The text has a contrast of 4.5:1 against its background, at rest and on hover, and the icon and the focus ring have 3:1 | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.3, 1.4.11 (AA) |
| [`accordion/focus-visible`](/docs/components/accordion/ui#ui-checklist) | Must | When a header has keyboard focus, it shows an `outline` at least 2px thick | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA), [2.4.13 Focus Appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html) (AAA) | WCAG 2.4.7 (AA), 2.4.13 (AAA) |
| [`accordion/state-icon`](/docs/components/accordion/ui#ui-checklist) | Must | An icon that points down while a section is closed shows its state, and it's hidden from assistive technologies | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`accordion/whole-header`](/docs/components/accordion/ui#ui-checklist) | Must | A press anywhere on the header opens and closes the section, and the header is at least 24px tall | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`accordion/resizable`](/docs/components/accordion/ui#ui-checklist) | Must | Nothing has a fixed height, and long headings wrap | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA) | Open Components, beyond WCAG 1.4.4 (AA) |
| [`accordion/reduced-motion`](/docs/components/accordion/ui#ui-checklist) | Must | With `prefers-reduced-motion: reduce`, neither the height nor the icon animates | [2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) (AAA) | WCAG 2.3.3 (AAA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`accordion/native-disclosure`](/docs/components/accordion/ux#ux-checklist) | Must | Each section is a `<details>` whose first child is its `<summary>`, with no `role` or `aria-expanded` | None | HTML, WAI-ARIA |
| [`accordion/state-exposed`](/docs/components/accordion/ux#ux-checklist) | Must | Assistive technologies get each section's state from the browser, and it's the state on screen | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`accordion/heading`](/docs/components/accordion/ux#ux-checklist) | Must | Each `<summary>` holds one real heading, and nothing else people can press | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`accordion/heading-level`](/docs/components/accordion/ux#ux-checklist) | Must | The headings' level fits the page's outline, and it's the same for every section | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`accordion/heading-says-what`](/docs/components/accordion/ux#ux-checklist) | Must | Each heading says what its section holds, and doesn't change as the section opens | [2.4.6 Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) (AA) | WCAG 2.4.6 (AA) |
| [`accordion/no-region`](/docs/components/accordion/ux#ux-checklist) | Should | A section's content isn't a landmark | None | APG |
| [`accordion/hides-closed`](/docs/components/accordion/ux#ux-checklist) | Must | Nothing in a closed section takes focus or is read out | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA) | Open Components, beyond WCAG 2.4.7 (AA) |
| [`accordion/opens-for-errors`](/docs/components/accordion/ux#ux-checklist) | Must | A section with an error in it is open | [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) (A) | Open Components, beyond WCAG 3.3.1 (A) |
| [`accordion/keyboard`](/docs/components/accordion/ux#ux-checklist) | Must | `Tab` reaches every header, and `Enter` and `Space` open and close its section | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`accordion/no-arrow-keys`](/docs/components/accordion/ux#ux-checklist) | Must | The arrow keys, `Home` and `End` keep scrolling the page | None | APG |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`accordion/found-by-heading`](/docs/components/accordion/ax#ax-checklist) | Must | Each section can be found by its heading, with `getByRole("heading", { name })`, whether it's open or closed | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | Open Components, beyond WCAG 1.3.1 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Accordion](/docs/components/accordion), where each rule is explained, with the sources it draws on
