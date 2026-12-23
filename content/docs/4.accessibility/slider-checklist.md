---
title: Accessible Slider Checklist (WCAG)
description: Every Slider rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Slider
---

Here's every rule for the [Slider](/docs/components/slider) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Slider's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Slider's checklist](/docs/components/slider#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`slider/contrast`](/docs/components/slider/ui#ui-checklist) | Must | On the default track, the thumb has 3:1 against the page and the track, the fill 3:1 against the track, and mark labels 4.5:1, in every color and theme | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.3, 1.4.11 (AA) |
| [`slider/focus-visible`](/docs/components/slider/ui#ui-checklist) | Must | The thumb with keyboard focus shows an outline of 2px or more | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA) | WCAG 2.4.7 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`slider/native-element`](/docs/components/slider/ux#ux-checklist) | Must | Each thumb is a native `<input type="range">` | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 2.1.1, 4.1.2 (A) |
| [`slider/accessible-name`](/docs/components/slider/ux#ux-checklist) | Must | Every slider has a name, from a visible label, `aria-label` or `aria-labelledby` | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`slider/thumb-names`](/docs/components/slider/ux#ux-checklist) | Must | Each thumb of a range has a whole name of its own, like "Lowest price", and the pair has one too | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), Open Components |
| [`slider/value-text`](/docs/components/slider/ux#ux-checklist) | Must | Each thumb always has `aria-valuetext`: `valueText`, or else the number | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 4.1.2 (A) |
| [`slider/words`](/docs/components/slider/ux#ux-checklist) | Should | `valueText` gives the unit, or the words, when a number alone doesn't say enough | None | WAI-ARIA |
| [`slider/decorative-parts`](/docs/components/slider/ux#ux-checklist) | Must | The drawn track, thumbs and marks are hidden from assistive technologies | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | Open Components, beyond WCAG 4.1.2 (A) |
| [`slider/keyboard`](/docs/components/slider/ux#ux-checklist) | Must | Arrows move by a step, `Page Up` and `Page Down` by more, `Home` and `End` to the ends. Up always raises, and Left and Right mirror in right-to-left | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A), APG |
| [`slider/vertical`](/docs/components/slider/ux#ux-checklist) | Must | A vertical slider grows from the bottom up and says it's vertical | None | WAI-ARIA |
| [`slider/described`](/docs/components/slider/ux#ux-checklist) | Should | Hints and errors sit outside the label, and are linked with `aria-describedby` | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`slider/in-a-field`](/docs/components/slider/ux#ux-checklist) | Must | In a Field, it takes the label, the hint, the error, the invalid and the disabled state. The label names one value, or a range's pair | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 1.3.1, 4.1.2 (A) |
| [`slider/single-press`](/docs/components/slider/ux#ux-checklist) | Must | One press on the track sets the value, and in a range it moves the nearer thumb | [2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) (AA) | WCAG 2.5.7 (AA) |
| [`slider/drag`](/docs/components/slider/ux#ux-checklist) | Must | A drag goes on when the pointer leaves the track, and a swipe across the slider still scrolls the page | [2.5.1 Pointer Gestures](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html) (A) | WCAG 2.5.1 (A), Open Components |
| [`slider/thumbs-stay-in-order`](/docs/components/slider/ux#ux-checklist) | Must | A range's thumbs never cross, and stay `minGap` apart, for the values the page gives too. A gap between two steps rounds up, and one wider than the scale puts the thumbs at its ends | None | APG, Open Components |
| [`slider/no-surprise`](/docs/components/slider/ux#ux-checklist) | Must | Moving the thumb never moves focus, opens something or leaves the page | [3.2.2 On Input](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html) (A) | WCAG 3.2.2 (A) |
| [`slider/invalid-state`](/docs/components/slider/ux#ux-checklist) | Must | `aria-invalid="true"` lands on each thumb while its error shows | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A), WAI-ARIA |
| [`slider/target-size`](/docs/components/slider/ux#ux-checklist) | Must | The thumb's target is at least 24 × 24px at every size, and 44px on touch screens | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`slider/reduced-motion`](/docs/components/slider/ux#ux-checklist) | Must | With reduced motion, the thumb moves with no transition | [2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) (AAA) | Open Components, beyond WCAG 2.3.3 (AAA) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Slider](/docs/components/slider), where each rule is explained, with the sources it draws on
