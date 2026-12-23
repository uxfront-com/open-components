---
title: Accessible Avatar Checklist (WCAG)
description: Every Avatar rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Avatar
---

Here's every rule for the [Avatar](/docs/components/avatar) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Avatar's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Avatar's checklist](/docs/components/avatar#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`avatar/initials-contrast`](/docs/components/avatar/ui#ui-checklist) | Must | The initials and the icon have a contrast of 4.5:1 against the background, in every color and variant | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.3 (AA), Open Components, beyond WCAG 1.4.11 (AA) |
| [`avatar/status-contrast`](/docs/components/avatar/ui#ui-checklist) | Must | Each status has a contrast of 3:1 against its ring, in light and dark mode | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`avatar/status-shape`](/docs/components/avatar/ui#ui-checklist) | Must | Each status has a shape of its own | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`avatar/color-decorative`](/docs/components/avatar/ui#ui-checklist) | Must | A color picked for a person or a team is never the only way to tell them apart | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`avatar/scales-with-text`](/docs/components/avatar/ui#ui-checklist) | Must | The box and the initials grow with the text size, and nothing is cut off at 200% | [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) (AA) | WCAG 1.4.4 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`avatar/one-name`](/docs/components/avatar/ux#ux-checklist) | Must | With `alt`, the avatar is one image with one name, and the initials aren't read out | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A), WAI-ARIA |
| [`avatar/hidden-by-default`](/docs/components/avatar/ux#ux-checklist) | Must | With no `alt` and no status, the avatar is hidden from assistive technologies | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`avatar/named-or-beside-name`](/docs/components/avatar/ux#ux-checklist) | Must | An avatar has an `alt`, or the name is in text right beside it | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`avatar/status-in-name`](/docs/components/avatar/ux#ux-checklist) | Must | The status's word is in the avatar's name, also when it has no `alt` | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`avatar/control-name`](/docs/components/avatar/ux#ux-checklist) | Must | A link or a button around an avatar has a name that says where it goes or what it does | [2.4.4 Link Purpose (In Context)](https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html) (A), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) (A) | WCAG 2.4.4, 4.1.2 (A) |
| [`avatar/label-in-name`](/docs/components/avatar/ux#ux-checklist) | Must | When a link or a button shows text beside the avatar, its name contains that text. The initials don't count, since they stand for the person, like a symbol | [2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) (A) | WCAG 2.5.3 (A), with initials as a symbol by Open Components' reading |
| [`avatar/target-size`](/docs/components/avatar/ux#ux-checklist) | Must | A link or a button around an avatar is at least 24 by 24 CSS pixels | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | Open Components, beyond WCAG 2.5.8 (AA) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [Avatar](/docs/components/avatar), where each rule is explained, with the sources it draws on
