---
title: Accessible Link Checklist (WCAG)
description: Every Link rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Link
---

Here's every rule for the [Link](/docs/components/link) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Link's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Link's checklist](/docs/components/link#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`link/underlined`](/docs/components/link/ui#ui-checklist) | Must | The `inline` variant is underlined at rest | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | Open Components, beyond WCAG 1.4.1 (A) |
| [`link/standalone-place`](/docs/components/link/ui#ui-checklist) | Must | `standalone` is only used where the place shows it's a link, like a menu, and never in a sentence | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`link/contrast`](/docs/components/link/ui#ui-checklist) | Must | The text has at least 4.5:1 against its background, in every state | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`link/focus-visible`](/docs/components/link/ui#ui-checklist) | Must | Keyboard focus shows an outline at least 2px thick, on every line the link wraps to | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA), [2.4.13 Focus Appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html) (AAA) | WCAG 2.4.7 (AA), 2.4.13 (AAA) |
| [`link/current-look`](/docs/components/link/ui#ui-checklist) | Must | The current page's link differs from the others by more than color | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`link/target-size`](/docs/components/link/ui#ui-checklist) | Must | A `standalone` link is at least 24 × 24px, and one in a sentence is exempt | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`link/native-element`](/docs/components/link/ux#ux-checklist) | Must | It's an `<a>` with an `href`, never a `<span>` or a `<button>` | None | HTML, APG |
| [`link/keyboard`](/docs/components/link/ux#ux-checklist) | Must | `Tab` reaches it once and `Enter` follows it | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A), APG |
| [`link/accessible-name`](/docs/components/link/ux#ux-checklist) | Must | Every link has a name | [2.4.4 Link Purpose (In Context)](https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html) (A), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 2.4.4, 4.1.2 (A) |
| [`link/purpose`](/docs/components/link/ux#ux-checklist) | Must | The text, with its sentence, says where the link goes | [2.4.4 Link Purpose (In Context)](https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html) (A) | WCAG 2.4.4 (A) |
| [`link/works-alone`](/docs/components/link/ux#ux-checklist) | Should | The text makes sense with nothing around it | [2.4.4 Link Purpose (In Context)](https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html) (A) | Open Components, beyond WCAG 2.4.4 (A) |
| [`link/label-in-name`](/docs/components/link/ux#ux-checklist) | Must | An `aria-label` includes the visible text | [2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) (A) | WCAG 2.5.3 (A) |
| [`link/decorative-icons`](/docs/components/link/ux#ux-checklist) | Must | Icons are hidden from assistive technologies with `aria-hidden` | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`link/new-tab-words`](/docs/components/link/ux#ux-checklist) | Must | A link with `target="_blank"` says so in visible words, like "(opens in new tab)" | [3.2.5 Change on Request](https://www.w3.org/WAI/WCAG22/Understanding/change-on-request.html) (AAA) | Open Components, beyond WCAG 3.2.5 (AAA) |
| [`link/current-page`](/docs/components/link/ux#ux-checklist) | Must | In a set of links, only the current page's has `aria-current="page"`, and it keeps its `href` | None | WAI-ARIA |
| [`link/focus-not-obscured`](/docs/components/link/ux#ux-checklist) | Must | Sticky headers and footers never cover a focused link, for example thanks to `scroll-padding` | [2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) (AA) | WCAG 2.4.11 (AA) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`link/role-and-name`](/docs/components/link/ax#ax-checklist) | Must | `getByRole("link", { name })` finds it by its text | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Link](/docs/components/link), where each rule is explained, with the sources it draws on
