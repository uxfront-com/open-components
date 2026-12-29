---
title: Accessible Chat Message Checklist (WCAG)
description: Every Chat Message rule that WCAG 2.2, WAI-ARIA or the APG backs, in one checklist, with the success criteria behind each rule and their level.
navigation:
  title: Chat Message
---

Here's every rule for the [Chat Message](/docs/components/chat-message) that WCAG 2.2, WAI-ARIA or the APG backs, in one list you can work through when you build or review one. Each row names the WCAG 2.2 success criteria behind its rule, with their level, and links to the rule's table on its layer's page, where we explain why it's there. A rule that rests on WAI-ARIA or the APG alone says "None".

We build this list from the Chat Message's checklists, so it always matches them. It leaves out the rules that rest only on HTML and the ones that are our own, so you'll find every rule in the [Chat Message's checklist](/docs/components/chat-message#checklist).

## UI rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`chat-message/contrast`](/docs/components/chat-message/ui#ui-checklist) | Must | The words, the author, the time and the status have at least 4.5:1 against what's behind them, in every color and variant | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (AA) | WCAG 1.4.3 (AA) |
| [`chat-message/focus-contrast`](/docs/components/chat-message/ui#ui-checklist) | Must | The focus ring on a message has at least 3:1 against the page | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (AA) | WCAG 1.4.11 (AA) |
| [`chat-message/focus-visible`](/docs/components/chat-message/ui#ui-checklist) | Must | An action that has focus from the keyboard shows it, and so does a message the page moved focus to | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA) | WCAG 2.4.7 (AA) |
| [`chat-message/not-side-alone`](/docs/components/chat-message/ui#ui-checklist) | Must | With no color and every message on one side, people can still tell who wrote each one | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`chat-message/fits-screen`](/docs/components/chat-message/ui#ui-checklist) | Must | At 320px wide, long words wrap, pictures shrink, code and tables scroll in their own box, and the page doesn't scroll sideways | [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA) | WCAG 1.4.10 (AA) |
| [`chat-message/target-size`](/docs/components/chat-message/ui#ui-checklist) | Must | Each action is at least 24 by 24px, or has the space around it | [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA) | WCAG 2.5.8 (AA) |

## UX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`chat-message/author-always`](/docs/components/chat-message/ux#ux-checklist) | Must | Every message has its author as text, the reader's own messages too | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`chat-message/first-shows-author`](/docs/components/chat-message/ux#ux-checklist) | Must | The first message of a run shows its author's name on screen | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`chat-message/continued`](/docs/components/chat-message/ux#ux-checklist) | Must | A continued message hides the author's name on screen, and keeps it for screen readers | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`chat-message/announced-once`](/docs/components/chat-message/ux#ux-checklist) | Must | With `announce`, a reply is said once as it starts and once as it ends, with its author, politely | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`chat-message/no-chunks`](/docs/components/chat-message/ux#ux-checklist) | Must | No piece of a streamed reply is announced as it arrives, and the growing text is in no live region | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | Open Components, beyond WCAG 4.1.3 (AA) |
| [`chat-message/conversation-quiet`](/docs/components/chat-message/ux#ux-checklist) | Must | The conversation around the messages isn't a live region. If it has `role="log"`, it also has `aria-live="off"` | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | Open Components, beyond WCAG 4.1.3 (AA) |
| [`chat-message/no-focus-move`](/docs/components/chat-message/ux#ux-checklist) | Must | A message that arrives, grows or ends never moves focus | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`chat-message/status-in-words`](/docs/components/chat-message/ux#ux-checklist) | Must | Waiting, streaming, stopped and failed each show a word, and a finished message shows none | [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (A) | WCAG 1.4.1 (A) |
| [`chat-message/status-announced`](/docs/components/chat-message/ux#ux-checklist) | Must | With `announce`, stopped and failed are each said once | [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (AA) | WCAG 4.1.3 (AA) |
| [`chat-message/retry-focus`](/docs/components/chat-message/ux#ux-checklist) | Must | When "Try again" goes, focus goes to the message or to the text box | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (A) | WCAG 2.4.3 (A) |
| [`chat-message/actions-visible`](/docs/components/chat-message/ux#ux-checklist) | Must | The actions always show. If a page hides them until hover, focus shows them too, and a touch screen always does | [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) (AA) | WCAG 2.4.7 (AA) |
| [`chat-message/actions-keyboard`](/docs/components/chat-message/ux#ux-checklist) | Must | Every action can be reached and used with a keyboard | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |
| [`chat-message/action-names`](/docs/components/chat-message/ux#ux-checklist) | Must | Each action says which message it's for, in its name or its description | [2.4.6 Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) (AA) | WCAG 2.4.6 (AA) |
| [`chat-message/scroll-by-keyboard`](/docs/components/chat-message/ux#ux-checklist) | Must | Code and tables that scroll in their own box can be scrolled with a keyboard, and have a name | [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) (A) | WCAG 2.1.1 (A) |

## AX rules

| Rule | Level | Requirement | WCAG 2.2 | Basis |
| ---- | ----- | ----------- | -------- | ----- |
| [`chat-message/article`](/docs/components/chat-message/ax#ax-checklist) | Must | It's an `<article>` | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`chat-message/named`](/docs/components/chat-message/ax#ax-checklist) | Must | Its name is its author, then its time when it has one | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | Open Components, beyond WCAG 1.3.1 (A) |
| [`chat-message/heading`](/docs/components/chat-message/ax#ax-checklist) | Must | The author is in a real heading, at a level the page picks | [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (A) | WCAG 1.3.1 (A) |
| [`chat-message/avatar-decorative`](/docs/components/chat-message/ax#ax-checklist) | Must | The avatar is hidden from screen readers, and holds no control | [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) (A) | WCAG 1.1.1 (A) |
| [`chat-message/reading-order`](/docs/components/chat-message/ax#ax-checklist) | Must | Its parts are in the DOM in the order they're read, on either side | [1.3.2 Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) (A) | WCAG 1.3.2 (A) |
| [`chat-message/language`](/docs/components/chat-message/ax#ax-checklist) | Must | A message in another language than the page has its `lang`, on the content alone | [3.1.2 Language of Parts](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html) (AA) | WCAG 3.1.2 (AA) |

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for each success criterion's number, short name and level
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), which each criterion links to
- [Chat Message](/docs/components/chat-message), where each rule is explained, with the sources it draws on
