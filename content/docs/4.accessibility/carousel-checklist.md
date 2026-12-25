---
title: Accessible Carousel Checklist (WCAG)
description: Every Carousel rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Carousel
---

Here's every rule for the [Carousel](/docs/components/carousel) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Carousel's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Carousel's checklist](/docs/components/carousel#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`carousel/contrast`](/docs/components/carousel/ui#ui-checklist) | Must | The count has at least 4.5:1 against the background | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`carousel/control-contrast`](/docs/components/carousel/ui#ui-checklist) | Must | The buttons' icons have at least 3:1 against the background, on hover too | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`carousel/focus-visible`](/docs/components/carousel/ui#ui-checklist) | Must | Each button and the list show a ring when they have focus from the keyboard, with at least 3:1 against the background | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 2.4.7 (AA), 1.4.11 (AA) |
| [`carousel/focus-not-clipped`](/docs/components/carousel/ui#ui-checklist) | Must | The list cuts off no focus ring inside a slide | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA) | WCAG 2.4.7 (AA) |
| [`carousel/ends-look`](/docs/components/carousel/ui#ui-checklist) | Should | A button at its end looks off by more than its color | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | Open Components, beyond WCAG 1.4.1 (A) |
| [`carousel/target-size`](/docs/components/carousel/ui#ui-checklist) | Must | Each button is at least 24 × 24px, at every size | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |
| [`carousel/coarse-target-size`](/docs/components/carousel/ui#ui-checklist) | Should | With a coarse pointer, each button is at least 44 × 44px | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | Open Components, beyond WCAG 2.5.8 (AA) |
| [`carousel/fits-screen`](/docs/components/carousel/ui#ui-checklist) | Must | Each slide fits a screen that's 320px wide, and the page never scrolls sideways | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`carousel/resizable`](/docs/components/carousel/ui#ui-checklist) | Must | It's sized in `rem`, and larger text or wider spacing clips nothing | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA), [1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) (AA) | WCAG 1.4.4 (AA), 1.4.12 (AA) |
| [`carousel/reduced-motion`](/docs/components/carousel/ui#ui-checklist) | Must | With reduced motion, it goes to a slide at once | [2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) (AAA) | Open Components, WCAG 2.3.3 (AAA) |
| [`carousel/forced-colors`](/docs/components/carousel/ui#ui-checklist) | Must | The icons, the focus rings and a button that's off stay visible in forced colors mode | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | Open Components, beyond WCAG 1.4.11 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`carousel/never-moves-alone`](/docs/components/carousel/ux#ux-checklist) | Must | It moves only when people or the app move it | [2.2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) (A) | Open Components, beyond WCAG 2.2.2 (A) |
| [`carousel/buttons`](/docs/components/carousel/ux#ux-checklist) | Must | Previous and Next reach every slide, one press at a time | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A), [2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) (AA) | WCAG 2.1.1 (A), Open Components, beyond WCAG 2.5.7 (AA) |
| [`carousel/ends-keep-focus`](/docs/components/carousel/ux#ux-checklist) | Must | At an end, the button stays, can be focused and has `aria-disabled="true"` | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`carousel/keeps-focus`](/docs/components/carousel/ux#ux-checklist) | Must | Focus stays on the button people pressed, also when every slide starts to fit | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`carousel/arrow-keys`](/docs/components/carousel/ux#ux-checklist) | Must | On the list, the arrow keys move one slide, and `Home` and `End` go to the ends | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`carousel/focus-in-view`](/docs/components/carousel/ux#ux-checklist) | Must | Keyboard focus in a slide brings the whole slide into view | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA), [2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) (AA) | WCAG 2.4.7 (AA), Open Components, beyond WCAG 2.4.11 (AA) |
| [`carousel/announces-moves`](/docs/components/carousel/ux#ux-checklist) | Must | After a button or a key moves it, the slide's name and place are announced once, when it stops | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`carousel/before-script`](/docs/components/carousel/ux#ux-checklist) | Must | Before the script runs, every slide can be reached by touch and with the arrow keys, and no button does nothing | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`carousel/language`](/docs/components/carousel/ux#ux-checklist) | Must | Its words come from `labels` and its numbers from `locale`, in the page's language | [3.1.2 Language of Parts](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html) (AA) | WCAG 3.1.2 (AA) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`carousel/group-name`](/docs/components/carousel/ax#ax-checklist) | Must | The root is a named `group`, whose name says what's in it | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | Open Components, beyond WCAG 1.3.1 (A) |
| [`carousel/list-semantics`](/docs/components/carousel/ax#ax-checklist) | Must | The slides are a named list, with one item each, in the order they're seen | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 1.3.1 (A), 4.1.2 (A) |
| [`carousel/list-focusable`](/docs/components/carousel/ax#ax-checklist) | Must | The list has a tab stop while it scrolls | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`carousel/button-names`](/docs/components/carousel/ax#ax-checklist) | Must | Each button is a native `<button>`, with a name that never changes | [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 4.1.2 (A) |
| [`carousel/controls-first`](/docs/components/carousel/ax#ax-checklist) | Must | The count and the buttons come before the slides | [1.3.2 Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) (A) | Open Components, beyond WCAG 1.3.2 (A) |
| [`carousel/picture-alt`](/docs/components/carousel/ax#ax-checklist) | Must | Each picture has an `alt` that says what it shows, or an empty one when text beside it does | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`carousel/heard-well`](/docs/components/carousel/ax#ax-checklist) | Should | NVDA, JAWS, Narrator, VoiceOver and TalkBack say the group, the list and each move | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | Open Components, beyond WCAG 4.1.3 (AA) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Carousel](/docs/components/carousel), where each rule is explained, with the sources it draws on
