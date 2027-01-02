---
title: Chat Message
description: How to build a chat message that says who wrote it, streams a reply without the noise and works by sight, by keyboard and by ear.
seo:
  title: "Accessible Chat Message - Guidelines"
navigation:
  title: Overview
  category: Data display
---

Chat messages hold what one person or one assistant said in a conversation. They're in support chats, in team threads and in every product with an AI assistant.

They look like a bubble with some text in it, and most of what goes wrong is invisible. Think of a reply that a screen reader reads out in pieces as it's being written, a conversation where only the side and the color say who's talking, or a "Try again" button that takes people's focus with it when it goes.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/chat-message/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a chat message looks, from its parts, its sides and its three sizes to wide code and tables, its states and its tokens.
:::

:::card{to="/docs/components/chat-message/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a chat message behaves for every person, from who wrote it and what a streamed reply says to its actions, its states and trying again.
:::

:::card{to="/docs/components/chat-message/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Chat Message, with typed props, three slots and the code for a reply that streams, stops and tries again.
:::

:::card{to="/docs/components/chat-message/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a chat message, from the accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

It's one message. The conversation around it is yours, with the box people type in and any Markdown. These pages say what the message needs from them.

The examples on these pages run on the Chat Message from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can ask, stop a reply and try again as you read.

Inkline's Chat Message has the standard's names for its props and slots, and adds two props for its look: `color` and `variant`. Nobody has tried it with a screen reader yet.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Chat Message with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/chat-message/ax#deterministic).

With Astro picked, the messages look the same and nothing is announced, since Inkline's Astro preview runs no client code. The playground shows React there.

::inkline-example{example="chat-message/ChatMessagePlayground" title="Chat Message playground" controls :height="420"}
::

| Aspect | Chat Message |
| --- | --- |
| Element | An `<article>`, with its author in a heading |
| Role | `article`, from the element |
| Name | Its author, then its time |
| Parts | An avatar, an author, a time, "Edited", the content, a status and actions. Only the author is required |
| Status | `waiting`, `streaming`, `done`, `stopped` or `failed`, each in words but `done` |
| Announced | Never by default. With `announce`, once as a reply starts and once as it ends |
| Keyboard | `Tab` reaches its links, its actions and any code or table that scrolls |
| Focus | Never moves on its own. A script can move it to the message |
| Sides | `start` or `end`, mirrored in a right-to-left page |
| Sizes | `sm`, `md` and `lg` |
| WCAG 2.2 | 1.1.1, 1.3.1, 1.3.2, 1.4.1, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.3, 2.4.6, 2.4.7, 2.5.8, 3.1.2 and 4.1.3 |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A chat message meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Chat Message, so they're the ones to check when you build or review one. **Usage** rules are met by the page around it, like moving focus after "Try again", so they're the ones to check when you review a screen.

**Both** rules need the two to work together. For example, the message shows the time, and only your page knows how its readers write it.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and about half the rules rest on it and name the success criteria behind them. The rest are our own **Open Components** rules, like leaving out what's folded away.

A rule that asks for more than its criterion says **beyond** in its basis. There are three.

WCAG asks that a status reaches people, and `chat-message/no-chunks` and `chat-message/conversation-quiet` also ask that it isn't buried under every piece of a reply. `chat-message/named` gives an article a name, and WCAG doesn't ask for one.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/chat-message/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/chat-message/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/chat-message/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/chat-message/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system. Change how it looks, and keep how it behaves: the author in every message, two announcements for a reply and none for its pieces, and focus left where it is.

What a message says is in `announcement.ts`, apart from the markup. It speaks through the Button's [`announce.ts`](/docs/components/button#reference-implementation), so copy that file and the Button's `tokens.css` into your theme too. That file finds the modal on top through the Dialog's [`modal.ts`](/docs/components/dialog#reference-implementation), so messages are heard in a chat that's in a Dialog as well.

The tests are in `ChatMessage.test.ts`, each named after the rule it checks. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`. Three of them press the buttons of a small page in the same file, which copies a message, tries again and moves focus the way [your page has to](/docs/components/chat-message/ux#stop-and-try-again).

::code-collapse
:::code-group
```vue [ChatMessage.vue]
<script lang="ts">
export type { ChatMessageLabels, ChatMessageStatus } from "./announcement";
</script>

<script setup lang="ts">
import { Comment, Fragment, Text, isVNode, onMounted, useId, useTemplateRef, watch } from "vue";
import { announce as say, announceOnMount } from "../button/announce";
import { announcement, statusLabel } from "./announcement";
import type { ChatMessageLabels, ChatMessageStatus } from "./announcement";

export interface ChatMessageProps {
  /** Who wrote it, like "Ada Lovelace" or "You". Screen readers get it from every message. */
  author: string;
  /** The level of the heading that holds `author`, which fits the page's outline. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** It follows a message by the same author, whose name and avatar don't need to show again. */
  continued?: boolean;
  /** When it was written, in the words people read, like "10:42". */
  time?: string;
  /** The same time for machines, like "2026-12-29T10:42Z". */
  datetime?: string;
  /** Its author changed it, and it says so. */
  edited?: boolean;
  /** Where it stands. Pass it from the start for a reply that streams. */
  status?: ChatMessageStatus;
  /**
   * Tells screen readers about it. `message` reads it out once it's whole, and `status` only says
   * where it stands. Leave it out for messages the page loads with, and for people's own.
   */
  announce?: "message" | "status";
  /** The language of the content, when it isn't the page's. */
  lang?: string;
  /** The direction of the content. `auto` takes it from the first letter that has one. */
  dir?: "auto" | "ltr" | "rtl";
  /** The words it adds, in your language. */
  labels?: ChatMessageLabels;
  /** The side it's on. The end is usually for the reader's own. */
  side?: "start" | "end";
  size?: "sm" | "md" | "lg";
}

const {
  author,
  headingLevel = 3,
  continued = false,
  time,
  datetime,
  edited = false,
  status = "done",
  announce,
  lang,
  dir = "auto",
  labels,
  side = "start",
  size = "md",
} = defineProps<ChatMessageProps>();

const slots = defineSlots<{
  /** What the message says: text, code, pictures, attachments or sources. */
  default?: () => unknown;
  /** The author's picture. It's decoration, since the name is beside it, so it holds no control. */
  avatar?: () => unknown;
  /** Buttons for this message, like "Copy". Each name says which message it's for. */
  actions?: () => unknown;
}>();

const id = useId();
const root = useTemplateRef<HTMLElement>("root");
const content = useTemplateRef<HTMLElement>("content");

// Nothing to read or look at, like the space a template leaves around text that hasn't arrived, or
// a paragraph still without its first word. CSS can't tell, since `:empty` doesn't match a space.
function isBlank(content: unknown): boolean {
  if (Array.isArray(content)) {
    return content.every(isBlank);
  }
  if (!isVNode(content)) {
    // Vue renders nothing for `false`, which `condition && …` leaves.
    return typeof content === "boolean" || !String(content ?? "").trim();
  }
  if (content.type === "p") {
    return !content.props?.innerHTML && !content.props?.textContent && isBlank(content.children);
  }
  if (content.type === Text || content.type === Fragment) {
    return isBlank(content.children);
  }
  return content.type === Comment;
}
// A reply that's waiting, or that failed or stopped before its first word, has no empty bubble.
const hasContent = () => status !== "waiting" && !isBlank(slots.default?.());

// What the message has to say as it reaches a status, or an empty string.
const spoken = (previous?: ChatMessageStatus) =>
  announce ? announcement({ author, status, previous, announce, labels, content: content.value }) : "";

onMounted(() => {
  if (import.meta.env.DEV && !author?.trim()) {
    console.warn("[ChatMessage] has no author: give it one, since nothing else says who wrote it.", root.value);
  }
  // The message speaks for itself, once per change. A live region around the conversation would
  // read a streamed reply out in pieces, and start again with each one.
  const text = spoken();
  if (text) {
    announceOnMount(text);
  }
});

// After the page is drawn, so the last words that arrived are in what's read out.
watch(
  () => status,
  (_, previous) => {
    const text = spoken(previous);
    if (text) {
      say(text);
    }
  },
  { flush: "post" },
);
</script>

<template>
  <!-- Focusable from a script only, so the page can move focus here once "Try again" goes. -->
  <article
    ref="root"
    class="chat-message"
    tabindex="-1"
    :aria-labelledby="time ? `${id}-author ${id}-time` : `${id}-author`"
    :data-status="status"
    :data-side="side"
    :data-size="size"
    :data-continued="continued ? '' : undefined"
  >
    <div v-if="$slots.avatar" data-slot="avatar" aria-hidden="true">
      <slot name="avatar" />
    </div>
    <div data-slot="body">
      <div data-slot="header">
        <component :is="`h${headingLevel}`" :id="`${id}-author`" data-slot="author">{{ author }}</component>
        <time v-if="time" :id="`${id}-time`" data-slot="time" :datetime="datetime">{{ time }}</time>
        <span v-if="edited" data-slot="edited">{{ labels?.edited ?? "Edited" }}</span>
      </div>
      <div v-if="hasContent()" ref="content" data-slot="content" :lang="lang" :dir="dir">
        <slot />
      </div>
      <!-- No role here: the message says each change once, through the page's shared region. -->
      <div v-if="status !== 'done'" data-slot="status">{{ statusLabel(status, labels) }}</div>
      <div v-if="$slots.actions" data-slot="actions">
        <slot name="actions" />
      </div>
    </div>
  </article>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The message's styles go in `components`,
   so a class of yours that sets its variables wins without any specificity tricks. */
@layer theme, base, components, utilities;

@layer components {
  .chat-message {
    --chat-message--gap: 0.75rem;
    --chat-message--max-width: 40rem;
    --chat-message--font-size: 0.875rem;
    --chat-message--content--padding: 0.625rem 0.875rem;
    --chat-message--content--radius: 0.75rem;
    --chat-message--content--background: color-mix(in srgb, var(--color--neutral-text) 8%, transparent);
    /* Decoration: the name says whose message it is, so the bubble's edge doesn't need 3:1. */
    --chat-message--content--border-color: transparent;

    /* Holds the clipped name of a continued message, which would stretch the page otherwise. */
    position: relative;
    display: flex;
    align-items: flex-start;
    gap: var(--chat-message--gap);
    box-sizing: border-box;
    min-width: 0;
    margin: 0;
    border-radius: var(--chat-message--content--radius);
    color: var(--color--neutral-text);
    font-family: inherit;
    font-size: var(--chat-message--font-size);
    line-height: 1.5;
    /* A word with no spaces, like a web address, wraps rather than overflow. */
    overflow-wrap: anywhere;
  }
  .chat-message[data-size="sm"] {
    --chat-message--gap: 0.5rem;
    --chat-message--font-size: 0.8125rem;
    --chat-message--content--padding: 0.375rem 0.625rem;
    --chat-message--content--radius: 0.5rem;
  }
  .chat-message[data-size="lg"] {
    --chat-message--gap: 1rem;
    --chat-message--font-size: 1rem;
    --chat-message--content--padding: 0.875rem 1.125rem;
    --chat-message--content--radius: 1rem;
  }
  /* The end is on the left in a right-to-left page, since a row follows the page's direction. */
  .chat-message[data-side="end"] {
    --chat-message--content--background: color-mix(in srgb, var(--color--primary) 14%, transparent);
    flex-direction: row-reverse;
  }
  /* The page moves focus here once "Try again" goes. */
  .chat-message:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 4px;
  }

  .chat-message > [data-slot="avatar"] {
    flex: none;
  }
  .chat-message > [data-slot="body"] {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
    /* It can get narrower than the code or the table in it, which then scroll in their own box. */
    min-width: 0;
    max-width: var(--chat-message--max-width);
  }
  .chat-message[data-side="end"] > [data-slot="body"] {
    align-items: flex-end;
  }

  .chat-message > [data-slot="body"] > [data-slot="header"] {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 0.5rem;
    max-width: 100%;
  }
  .chat-message > [data-slot="body"] > [data-slot="header"] > [data-slot="author"] {
    margin: 0;
    color: inherit;
    font-size: inherit;
    font-weight: 600;
    line-height: inherit;
  }
  .chat-message > [data-slot="body"] > [data-slot="header"] > :is([data-slot="time"], [data-slot="edited"]),
  .chat-message > [data-slot="body"] > [data-slot="status"] {
    /* Softer than the words, and still at least 4.5:1 against the page. */
    color: color-mix(in srgb, var(--color--neutral-text) 80%, transparent);
    font-size: 0.857em;
  }

  /* Clipped and never `display: none`, so people who jump to it still hear whose it is. */
  .chat-message[data-continued] > [data-slot="body"] > [data-slot="header"] > [data-slot="author"] {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  /* With nothing else in it, the header takes no room, so the bubbles of a run stay together. */
  .chat-message[data-continued] > [data-slot="body"] > [data-slot="header"]:not(:has(> :not([data-slot="author"]))) {
    display: contents;
  }
  /* Hidden with its space kept, so every bubble of a run lines up. */
  .chat-message[data-continued] > [data-slot="avatar"] {
    visibility: hidden;
  }

  .chat-message > [data-slot="body"] > [data-slot="content"] {
    box-sizing: border-box;
    min-width: 0;
    max-width: 100%;
    padding: var(--chat-message--content--padding);
    /* Forced colors draw a transparent border too, so the bubble has an edge there. */
    border: 1px solid var(--chat-message--content--border-color);
    border-radius: var(--chat-message--content--radius);
    background-color: var(--chat-message--content--background);
  }
  .chat-message > [data-slot="body"] > [data-slot="content"] :deep(> :first-child) {
    margin-block-start: 0;
  }
  .chat-message > [data-slot="body"] > [data-slot="content"] :deep(> :last-child) {
    margin-block-end: 0;
  }
  /* An image with a `data-slot` is a part of another component, like an Avatar's photo. */
  .chat-message > [data-slot="body"] > [data-slot="content"] :deep(:is(img, svg, video):not([data-slot])) {
    max-width: 100%;
  }
  .chat-message > [data-slot="body"] > [data-slot="content"] :deep(:is(img, video):not([data-slot])) {
    height: auto;
  }
  /* Code keeps its lines and a table its columns, so each scrolls in its own box. */
  .chat-message > [data-slot="body"] > [data-slot="content"] :deep(:is(pre, [role="region"])) {
    box-sizing: border-box;
    max-width: 100%;
    overflow-x: auto;
    overflow-wrap: normal;
  }
  .chat-message > [data-slot="body"] > [data-slot="content"] :deep(:is(pre, [role="region"]):focus-visible) {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }

  .chat-message[data-status="failed"] > [data-slot="body"] > [data-slot="status"] {
    color: var(--color--error-text);
  }
  /* A sign beside the word, for a reply that's on its way. It's a border, which forced colors keep. */
  .chat-message:is([data-status="waiting"], [data-status="streaming"]) > [data-slot="body"] > [data-slot="status"]::before {
    content: "";
    display: inline-block;
    margin-inline-end: 0.5em;
    border: 0.25em solid currentColor;
    border-radius: 50%;
    vertical-align: 0.1em;
  }
  @keyframes chat-message-pulse {
    50% {
      opacity: 0.3;
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    .chat-message > [data-slot="body"] > [data-slot="status"]::before {
      animation: chat-message-pulse 1.5s ease-in-out infinite;
    }
  }

  .chat-message > [data-slot="body"] > [data-slot="actions"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem;
  }

  @media (forced-colors: active) {
    .chat-message:focus-visible {
      outline-color: Highlight;
    }
  }
}
</style>
```

```ts [announcement.ts]
/** Where a message stands. */
export type ChatMessageStatus = "waiting" | "streaming" | "done" | "stopped" | "failed";

/** The words the message adds, in your language. */
export interface ChatMessageLabels {
  /** Before the first words arrive, "Waiting for a reply" by default. */
  waiting?: string;
  /** While they arrive, "Replying" by default. */
  streaming?: string;
  /** Said once they're all there, and never shown, "Finished replying" by default. */
  done?: string;
  /** Someone stopped it, "Stopped" by default. */
  stopped?: string;
  /** It didn't work, "Failed" by default. Say what went wrong, like "Couldn't reach the server". */
  failed?: string;
  /** Its author changed it, "Edited" by default. */
  edited?: string;
}

const LABELS: Record<ChatMessageStatus, string> = {
  waiting: "Waiting for a reply",
  streaming: "Replying",
  done: "Finished replying",
  stopped: "Stopped",
  failed: "Failed",
};

/** The word for where a message stands. */
export function statusLabel(status: ChatMessageStatus, labels?: ChatMessageLabels): string {
  return labels?.[status] ?? LABELS[status];
}

export interface Announcement {
  author: string;
  status: ChatMessageStatus;
  /** Where the message stood before, or nothing when it has just appeared. */
  previous?: ChatMessageStatus;
  /** `message` reads a finished one out, and `status` says that it's finished. */
  announce: "message" | "status";
  labels?: ChatMessageLabels;
  /** The element that holds the words, once there are any. */
  content?: HTMLElement | null;
}

/**
 * What a message says as it reaches a status, or an empty string. It says that a reply is on its
 * way once, whether it waits or streams first, then how it ended. What arrives in between is silent.
 */
export function announcement({ author, status, previous, announce, labels, content }: Announcement): string {
  if (status === "streaming" && previous === "waiting") {
    return "";
  }
  const words = status === "done" && announce === "message" && content ? sentences(content) : "";
  return `${author}: ${words || statusLabel(status, labels)}`;
}

const INLINE = /^(inline|contents|ruby)/;
// A sentence's end, in the scripts that mark one, with any quote or bracket that closes after it.
const SENTENCE_END = /[.!?:…。！？：؟।]["'”’»)\]]*$/;

// Asked of each text's own parent, since something visible can be inside something that isn't.
const isVisible = (element: Element) => getComputedStyle(element).visibility === "visible";

// What's folded away is there for people who open it. A closed `<details>` keeps its content's
// `display`, so its style can't tell.
const isFolded = (element: Element) =>
  element.tagName !== "SUMMARY" && element.parentElement?.matches("details:not([open])");

/**
 * The words as someone would read them out, the same way the Alert and the Empty State do it.
 * `textContent` alone joins one block to the next, like "On my wayBack at five", so each one ends
 * as a sentence. It leaves out whatever screen readers don't read, and whatever is folded away.
 */
function sentences(root: HTMLElement): string {
  const lines: Array<string> = [];
  let line = "";
  const endLine = () => {
    lines.push(line);
    line = "";
  };
  const read = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE && node.parentElement && isVisible(node.parentElement)) {
      // Text straight inside a closed `<details>` is folded too.
      line += node.parentElement.matches("details:not([open])") ? "" : node.textContent;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return;
    }
    const element = node as HTMLElement;
    const { display } = getComputedStyle(element);
    if (display === "none" || element.getAttribute("aria-hidden") === "true" || isFolded(element)) {
      return;
    }
    const block = !INLINE.test(display) || element.tagName === "BR";
    if (block) {
      endLine();
    }
    if (element.tagName === "IMG" && isVisible(element)) {
      line += element.getAttribute("alt") ?? "";
    }
    element.childNodes.forEach(read);
    if (block) {
      endLine();
    }
  };
  root.childNodes.forEach(read);
  endLine();
  return lines
    .flatMap((words) => {
      const text = words.replaceAll(/\s+/g, " ").trim();
      return text && !SENTENCE_END.test(text) ? `${text}.` : text || [];
    })
    .join(" ");
}
```

```ts [ChatMessage.test.ts]
import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCommentVNode, createSSRApp, h, nextTick, reactive, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Avatar from "../avatar/Avatar.vue";
import { prepareAnnouncer } from "../button/announce";
import Button from "../button/Button.vue";
import ChatMessage from "./ChatMessage.vue";
import type { ChatMessageProps, ChatMessageStatus } from "./ChatMessage.vue";

const CHUNKS = 200;
const STATUSES = { waiting: "Waiting for a reply", streaming: "Replying", stopped: "Stopped", failed: "Failed" } as const;

const FULL = {
  props: { author: "Ada", time: "10:42", datetime: "2026-12-29T10:42", edited: true, status: "failed" } satisfies ChatMessageProps,
  slots: {
    avatar: () => h(Avatar, { initials: "A" }),
    default: () => h("p", "On my way"),
    actions: () => h(Button, { "aria-label": "Copy Ada's message from 10:42" }, () => "Copy"),
  },
};

// The page shares one live region, so each test starts without it, and with the clock in its hands.
beforeEach(() => {
  document.querySelectorAll('[role="status"]').forEach((el) => el.remove());
  vi.useFakeTimers({ shouldAdvanceTime: true });
  // The clock starts at 0, where every region looks new. A page has been open for a while.
  vi.advanceTimersByTime(10_000);
});

afterEach(() => {
  vi.useRealTimers();
});

// What screen readers hear, once the region has been there long enough.
function heard() {
  vi.advanceTimersByTime(100);
  return [...document.querySelectorAll('[role="status"] > *')].map((node) => node.textContent);
}

const root = (container: Element) => container.querySelector<HTMLElement>(".chat-message")!;
const part = (container: Element, slot: string) => container.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
const slots = (container: Element) =>
  // The parts inside an Avatar and a Button are their own business.
  [...root(container).querySelectorAll("[data-slot]:not(.avatar *, .button *)")].map((el) => el.getAttribute("data-slot"));
// Leaves out what Vue adds for itself: its comments and its scoping attributes.
const own = (html: string) => html.replaceAll(/<!--.*?-->| data-v-[\w-]+=""/g, "");

/** A reply that streams: a finished paragraph, then one that grows. */
function stream(props: Partial<ChatMessageProps> = {}) {
  const reply = reactive({ status: "waiting" as ChatMessageStatus, words: "" });
  const view = render({
    render: () =>
      h(
        ChatMessage,
        { author: "Claude", status: reply.status, announce: "status", ...props },
        { default: () => [h("p", "A finished paragraph."), h("p", reply.words)] },
      ),
  });
  const to = async (status: ChatMessageStatus) => {
    reply.status = status;
    await nextTick();
  };
  const chunks = async (count = CHUNKS) => {
    for (let n = 0; n < count; n += 1) {
      reply.status = "streaming";
      reply.words += "word ";
      await nextTick();
    }
  };
  return { ...view, reply, to, chunks };
}

describe("ChatMessage", () => {
  describe("chat-message/not-side-alone", () => {
    it("names the author on either side, in text that isn't clipped", () => {
      const { container } = render({
        render: () => [h(ChatMessage, { author: "Ada" }), h(ChatMessage, { author: "You", side: "end" })],
      });
      expect(screen.getAllByRole("heading").map((el) => el.textContent)).toEqual(["Ada", "You"]);
      expect(container.querySelector("[data-continued]")).toBeNull();
    });
  });

  describe("chat-message/author-always", () => {
    it("has its author as text, whatever its side, its status or its place in a run", () => {
      for (const props of [{}, { side: "end" }, { continued: true }, { status: "waiting" }] satisfies Array<Partial<ChatMessageProps>>) {
        const { container, unmount } = render(ChatMessage, { props: { author: "You", ...props } });
        expect(part(container, "author")).toHaveTextContent("You");
        unmount();
      }
    });

    it("warns in development about an empty author, and only then", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      render(ChatMessage, { props: { author: "Ada" } });
      expect(warn).not.toHaveBeenCalled();
      render(ChatMessage, { props: { author: " " } });
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("[ChatMessage] has no author"), expect.anything());
      warn.mockRestore();
    });
  });

  describe("chat-message/continued", () => {
    it("keeps the author's heading and the message's name for screen readers", () => {
      const { container } = render(ChatMessage, { props: { author: "Ada", time: "10:42", continued: true } });
      expect(root(container)).toHaveAttribute("data-continued", "");
      expect(screen.getByRole("heading", { name: "Ada" })).toBeInTheDocument();
      expect(screen.getByRole("article", { name: "Ada 10:42" })).toBeInTheDocument();
    });
  });

  describe("chat-message/time", () => {
    it("shows the page's own words, with the time for machines beside them", () => {
      const { container } = render(ChatMessage, { props: { author: "Ada", time: "10:42 Uhr", datetime: "2026-12-29T10:42" } });
      const time = part(container, "time")!;
      expect(time.tagName).toBe("TIME");
      expect(time).toHaveTextContent("10:42 Uhr");
      expect(time).toHaveAttribute("datetime", "2026-12-29T10:42");
    });
  });

  describe("chat-message/announced-once", () => {
    it("says that a reply is on its way, and that it's finished, once each", async () => {
      const { to, chunks } = stream();
      expect(heard()).toEqual(["Claude: Waiting for a reply"]);
      await chunks(3);
      await to("done");
      expect(heard()).toEqual(["Claude: Waiting for a reply", "Claude: Finished replying"]);
    });

    it("says that it's replying when it never waited", async () => {
      render(ChatMessage, { props: { author: "Claude", status: "streaming", announce: "status" } });
      expect(heard()).toEqual(["Claude: Replying"]);
    });

    it("says that it's replying again when a failed reply goes on without waiting", async () => {
      const { to } = stream();
      await to("failed");
      await to("streaming");
      expect(heard()).toEqual(["Claude: Waiting for a reply", "Claude: Failed", "Claude: Replying"]);
    });

    it("waits for a region that something else has just added, or NVDA and JAWS miss it", () => {
      prepareAnnouncer();
      render(ChatMessage, { props: { author: "Claude", status: "waiting", announce: "status" } });
      expect(document.querySelectorAll('[role="status"] > *')).toHaveLength(0);
      expect(heard()).toEqual(["Claude: Waiting for a reply"]);
    });

    it("reads the whole message out with `message`, the last chunk included", async () => {
      const { reply, chunks } = stream({ announce: "message" });
      await chunks(2);
      // The last words and the end arrive together, as they often do.
      reply.words += "end";
      reply.status = "done";
      await nextTick();
      expect(heard()).toEqual(["Claude: Waiting for a reply", "Claude: A finished paragraph. word word end."]);
    });

    it("reads a message that arrives whole", () => {
      render(ChatMessage, { props: { author: "Ada", announce: "message" }, slots: { default: () => "On my way" } });
      expect(heard()).toEqual(["Ada: On my way."]);
    });

    it("says that it's finished when there are no words to read", () => {
      render(ChatMessage, { props: { author: "Ada", announce: "message" } });
      expect(heard()).toEqual(["Ada: Finished replying"]);
    });

    it("speaks politely, through the page's one region", () => {
      const { container } = render(ChatMessage, { props: { author: "Ada", announce: "message" } });
      heard();
      expect(document.querySelectorAll('[role="status"]')).toHaveLength(1);
      expect(container.querySelector('[role="alert"], [aria-live="assertive"]')).toBeNull();
    });
  });

  describe("chat-message/no-chunks", () => {
    it.each(["status", "message"] as const)("says two things about a reply of 200 chunks, with announce %s", async (announce) => {
      const said: Array<string | null> = [];
      const observer = new MutationObserver((records) =>
        records.forEach((record) => record.addedNodes.forEach((node) => said.push(node.textContent))),
      );
      const { container, to, chunks } = stream({ announce });
      heard();
      observer.observe(document.querySelector('[role="status"]')!, { childList: true, characterData: true, subtree: true });
      await chunks();
      await to("done");
      heard();
      observer.disconnect();
      expect(part(container, "content")!.textContent).toHaveLength("A finished paragraph.".length + CHUNKS * "word ".length);
      expect(said).toHaveLength(1);
    });

    it("has no live region in it or on it", async () => {
      const { container, chunks } = stream();
      await chunks(1);
      expect(container.querySelector('[aria-live], [aria-busy], [role="status"], [role="log"], [role="alert"]')).toBeNull();
    });
  });

  describe("chat-message/history-quiet", () => {
    it("says nothing without `announce`, whatever becomes of it", async () => {
      const { to, chunks } = stream({ announce: undefined });
      await chunks(1);
      for (const status of ["done", "waiting", "failed", "waiting", "stopped"] as const) {
        await to(status);
      }
      expect(heard()).toEqual([]);
    });
  });

  describe("chat-message/no-focus-move", () => {
    it("leaves focus in the text box as it arrives, grows and ends", async () => {
      render({ render: () => h("textarea", { "aria-label": "Message" }) });
      screen.getByRole("textbox").focus();
      const { to, chunks } = stream();
      expect(screen.getByRole("textbox")).toHaveFocus();
      await chunks(5);
      await to("done");
      heard();
      expect(screen.getByRole("textbox")).toHaveFocus();
    });

    it("takes focus from a script, and `Tab` skips it", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(ChatMessage, FULL);
      await user.tab();
      expect(screen.getByRole("button")).toHaveFocus();
      screen.getByRole("article").focus();
      expect(screen.getByRole("article")).toHaveFocus();
    });
  });

  describe("chat-message/status-in-words", () => {
    it("shows a word for each status, and none once it's done", async () => {
      const { container, to } = stream();
      for (const [status, word] of Object.entries(STATUSES)) {
        await to(status as ChatMessageStatus);
        expect(part(container, "status")).toHaveTextContent(word);
        expect(root(container)).toHaveAttribute("data-status", status);
      }
      await to("done");
      expect(part(container, "status")).toBeNull();
    });

    it("has no content while it waits", async () => {
      const { container, to } = stream();
      expect(part(container, "content")).toBeNull();
      await to("streaming");
      expect(part(container, "content")).toBeInTheDocument();
    });
  });

  describe("chat-message/status-announced", () => {
    it("says stopped, failed and a second try, once each", async () => {
      const { to, chunks } = stream();
      await chunks(1);
      await to("failed");
      await to("waiting");
      await chunks(1);
      await to("stopped");
      expect(heard()).toEqual([
        "Claude: Waiting for a reply",
        "Claude: Failed",
        "Claude: Waiting for a reply",
        "Claude: Stopped",
      ]);
    });

    it("never reads out the words of a reply that failed or stopped", async () => {
      const { to, chunks } = stream({ announce: "message" });
      await chunks(1);
      await to("failed");
      expect(heard().at(-1)).toBe("Claude: Failed");
    });
  });

  describe("chat-message/edited", () => {
    it("says that it was edited, in words", () => {
      const { container } = render(ChatMessage, { props: { author: "Ada", edited: true } });
      expect(part(container, "edited")).toHaveTextContent("Edited");
    });
  });

  // Copying, trying again and moving focus are the page's part, so these press the buttons of a
  // small page that does all three.
  describe("the page around it", () => {
    const copied = vi.fn();
    const MESSAGES = [
      { id: 1, author: "Ada", time: "10:41" },
      { id: 2, author: "Ada", time: "10:42" },
      { id: 3, author: "You", time: "10:43" },
    ];
    const ChatPage = {
      setup() {
        const status = ref<ChatMessageStatus>("failed");
        const reply = ref<{ $el: HTMLElement }>();
        async function retry() {
          status.value = "waiting";
          await nextTick();
          reply.value?.$el.focus();
        }
        const copy = (author: string, time: string, id: number) =>
          h(Button, { "aria-label": `Copy ${author}'s message from ${time}`, onClick: () => copied(id) }, () => "Copy");
        return () => [
          ...MESSAGES.map(({ id, author, time }) =>
            h(ChatMessage, { key: id, author, time }, { default: () => "Hello", actions: () => copy(author, time, id) }),
          ),
          h(
            ChatMessage,
            { ref: reply, author: "Claude", status: status.value, announce: "status" },
            status.value === "failed" ? { actions: () => h(Button, { onClick: retry }, () => "Try again") } : {},
          ),
        ];
      },
    };
    const setup = () => {
      copied.mockClear();
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(ChatPage);
      return user;
    };

    it("chat-message/actions-keyboard: reaches each action with Tab, and uses it with Enter and Space", async () => {
      const user = setup();
      await user.keyboard("{Tab}{Enter}{Tab} {Tab}{Enter}");
      expect(copied.mock.calls.flat()).toEqual([1, 2, 3]);
    });

    it("chat-message/action-names: names each copy button after its message", () => {
      setup();
      const names = screen.getAllByRole("button", { name: /^Copy/ }).map((el) => el.getAttribute("aria-label"));
      expect(new Set(names).size).toBe(MESSAGES.length);
    });

    it("chat-message/retry-focus: moves focus to the message once Try again goes", async () => {
      const user = setup();
      screen.getByRole("button", { name: "Try again" }).focus();
      await user.keyboard("{Enter}");
      expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
      expect(screen.getByRole("article", { name: "Claude" })).toHaveFocus();
    });
  });

  describe("chat-message/no-script", () => {
    it.each([...Object.keys(STATUSES), "done"] as Array<ChatMessageStatus>)(
      "has its author, its content and its status in the server's markup when it's %s",
      async (status) => {
        const page = document.createElement("div");
        page.innerHTML = await renderToString(
          createSSRApp({ render: () => h(ChatMessage, { author: "Claude", status, announce: "status" }, { default: () => "Half" }) }),
        );
        expect(part(page, "author")).toHaveTextContent("Claude");
        expect(part(page, "content")?.textContent).toBe(status === "waiting" ? undefined : "Half");
        expect(part(page, "status")?.textContent).toBe(status === "done" ? undefined : STATUSES[status]);
      },
    );
  });

  describe("chat-message/labels", () => {
    it("takes every word it adds from `labels`, on screen and in what it says", async () => {
      const labels = {
        waiting: "Wartet auf eine Antwort",
        streaming: "Antwortet",
        done: "Antwort fertig",
        stopped: "Angehalten",
        failed: "Der Server antwortet nicht",
        edited: "Bearbeitet",
      };
      const { container, to } = stream({ labels, edited: true });
      expect(part(container, "edited")).toHaveTextContent("Bearbeitet");
      for (const status of ["waiting", "streaming", "stopped", "failed"] as const) {
        await to(status);
        expect(part(container, "status")).toHaveTextContent(labels[status]);
      }
      await to("done");
      expect(heard()).toEqual([
        "Claude: Wartet auf eine Antwort",
        "Claude: Angehalten",
        "Claude: Der Server antwortet nicht",
        "Claude: Antwort fertig",
      ]);
    });
  });

  describe("chat-message/root-element", () => {
    it("puts classes, attributes, listeners and refs on the message", () => {
      const onClick = vi.fn();
      const message = ref<{ $el: HTMLElement }>();
      const { container } = render({
        render: () => h(ChatMessage, { ref: message, id: "m1", class: "mine", "data-kind": "question", author: "Ada", onClick }),
      });
      expect(root(container)).toHaveAttribute("id", "m1");
      expect(root(container)).toHaveAttribute("data-kind", "question");
      expect(root(container)).toHaveClass("chat-message", "mine");
      expect(message.value?.$el).toBe(root(container));
      root(container).click();
      expect(onClick).toHaveBeenCalledTimes(1);
    });
  });

  describe("chat-message/stable-content", () => {
    it("keeps focus, and text selected above a reply and in its finished paragraphs, through 200 chunks", async () => {
      render(ChatMessage, {
        props: { author: "Ada" },
        slots: { default: () => h("p", "An earlier answer"), actions: () => h(Button, null, () => "Copy") },
      });
      const { chunks } = stream();
      await chunks(1);
      screen.getByRole("button", { name: "Copy" }).focus();

      for (const words of ["An earlier answer", "A finished paragraph."]) {
        // Inside the words, as a mouse does. Selecting the whole element would hide a lost one.
        const text = screen.getByText(words).firstChild!;
        getSelection()!.setBaseAndExtent(text, 2, text, 9);
        const selected = getSelection()!.toString();
        await chunks();
        expect(selected).toHaveLength(7);
        expect(getSelection()!.toString()).toBe(selected);
        expect(getSelection()!.anchorNode).toBe(text);
        expect(text.isConnected).toBe(true);
      }
      expect(screen.getByRole("button", { name: "Copy" })).toHaveFocus();
    });
  });

  describe("chat-message/article", () => {
    it("is an article", () => {
      const { container } = render(ChatMessage, { props: { author: "Ada" } });
      expect(root(container).tagName).toBe("ARTICLE");
      expect(root(container)).not.toHaveAttribute("role");
    });
  });

  describe("chat-message/named", () => {
    it("is named by its author, then by its time when it has one", () => {
      render({ render: () => [h(ChatMessage, { author: "Ada" }), h(ChatMessage, { author: "You", time: "10:43" })] });
      expect(screen.getByRole("article", { name: "Ada" })).toBeInTheDocument();
      expect(screen.getByRole("article", { name: "You 10:43" })).toBeInTheDocument();
    });
  });

  describe("chat-message/heading", () => {
    it("has its author in a heading, at level 3 or the one it's given", () => {
      render(ChatMessage, { props: { author: "Default" } });
      expect(screen.getByRole("heading", { name: "Default", level: 3 })).toBeInTheDocument();
      for (const headingLevel of [2, 3, 4, 5, 6] as const) {
        render(ChatMessage, { props: { author: `Level ${headingLevel}`, headingLevel } });
        expect(screen.getByRole("heading", { name: `Level ${headingLevel}`, level: headingLevel })).toBeInTheDocument();
      }
    });
  });

  describe("chat-message/avatar-decorative", () => {
    it("hides the avatar from assistive technologies, even one with a name", () => {
      render(ChatMessage, { props: { author: "Ada" }, slots: { avatar: () => h(Avatar, { alt: "Ada", initials: "A" }) } });
      expect(screen.queryByRole("img")).not.toBeInTheDocument();
      expect(screen.getByRole("img", { hidden: true }).parentElement).toHaveAttribute("aria-hidden", "true");
    });
  });

  describe("chat-message/reading-order", () => {
    it.each(["start", "end"] as const)("has its parts in the same order on the %s side", (side) => {
      const { container } = render(ChatMessage, { props: { ...FULL.props, side }, slots: FULL.slots });
      expect(slots(container)).toEqual([
        "avatar", "body", "header", "author", "time", "edited", "content", "status", "actions",
      ]);
    });
  });

  describe("chat-message/language", () => {
    it("puts the language and the direction on the content alone, `auto` by default", () => {
      const hebrew = render(ChatMessage, { props: { author: "Noa", lang: "he" }, slots: { default: () => "מה שלומך?" } });
      expect(part(hebrew.container, "content")).toHaveAttribute("lang", "he");
      expect(part(hebrew.container, "content")).toHaveAttribute("dir", "auto");
      expect(root(hebrew.container)).not.toHaveAttribute("lang");
      expect(root(hebrew.container)).not.toHaveAttribute("dir");
      expect(hebrew.container.querySelectorAll("[lang]")).toHaveLength(1);

      const english = render(ChatMessage, { props: { author: "נועה", lang: "en", dir: "ltr" }, slots: { default: () => "Hello" } });
      expect(part(english.container, "content")).toHaveAttribute("dir", "ltr");
    });
  });

  describe("chat-message/folded-quiet", () => {
    const say = (content: () => unknown) => {
      render(ChatMessage, { props: { author: "Claude", announce: "message" }, slots: { default: content } });
      return heard();
    };

    it("leaves out what's folded in a closed <details>, and reads an open one", () => {
      const reasoning = (open: boolean) => [
        h("details", { open }, [h("summary", "Reasoning"), "Loose steps", h("p", "Secret steps")]),
        h("p", "Yes."),
      ];
      expect(say(() => reasoning(false))).toEqual(["Claude: Reasoning. Yes."]);
      expect(say(() => reasoning(true)).at(-1)).toBe("Claude: Reasoning. Loose steps. Secret steps. Yes.");
    });

    it("reads each block as a sentence, and leaves out what screen readers don't read", () => {
      const content = () => [
        h("p", ["See ", h("strong", "the plan")]),
        h("ul", [h("li", "First"), h("li", ["Or", h("br"), "second   one?"])]),
        h("span", { "aria-hidden": "true" }, "→"),
        h("p", { style: "display: none" }, "Hidden"),
        h("p", { style: "visibility: hidden" }, "Invisible"),
        h("img", { alt: "A chart" }),
      ];
      expect(say(content)).toEqual(["Claude: See the plan. First. Or. second one? A chart."]);
    });
  });

  describe("chat-message/optional-parts", () => {
    it("only renders the parts it's given", () => {
      const bare = render(ChatMessage, { props: { author: "Ada" } });
      expect(slots(bare.container)).toEqual(["body", "header", "author"]);

      const text = render(ChatMessage, { props: { author: "Ada" }, slots: { default: () => "Hi" } });
      expect(slots(text.container)).toEqual(["body", "header", "author", "content"]);
      expect(root(text.container)).not.toHaveAttribute("data-continued");
    });

    // What a template leaves for `{{ text }}` with no text yet, like the space before the next tag.
    it.each<[string, () => unknown]>([
      ["nothing", () => []],
      ["a space", () => " "],
      ["a paragraph with a condition that's false", () => h("p", [false])],
      ["a comment", () => createCommentVNode("v-if")],
      ["a paragraph with no words", () => [h("p", " "), " "]],
      ["a list of them", () => [[h("p"), h("p", [""])]]],
    ])("has no bubble around %s", (_, content) => {
      const { container } = render(ChatMessage, {
        props: { author: "Claude", status: "failed" },
        slots: { default: content },
      });
      expect(slots(container)).toEqual(["body", "header", "author", "status"]);
    });

    it.each<[string, () => unknown]>([
      ["a picture", () => h("img", { alt: "", src: "/sales.png" })],
      ["a paragraph with a picture", () => h("p", [h("img", { alt: "", src: "/sales.png" })])],
      ["a paragraph set as HTML", () => h("p", { innerHTML: "Hi" })],
      ["a paragraph set as text", () => h("p", { textContent: "Hi" })],
      ["a number", () => h("p", [0])],
    ])("keeps the bubble around %s", (_, content) => {
      const { container } = render(ChatMessage, { props: { author: "Claude" }, slots: { default: content } });
      expect(part(container, "content")).toBeInTheDocument();
    });
  });

  describe("chat-message/deterministic-dom", () => {
    it("renders the same markup every time, on the server too", async () => {
      const view = () => h(ChatMessage, FULL.props, FULL.slots);
      const first = render({ render: view }).container;
      const second = render({ render: view }).container;
      expect(own(second.innerHTML)).toBe(own(first.innerHTML));

      const server = document.createElement("div");
      server.innerHTML = await renderToString(createSSRApp({ render: view }));
      expect(own(server.innerHTML)).toBe(own(first.innerHTML));
    });

    it("gives each message on a page IDs of its own", () => {
      const { container } = render({ render: () => [h(ChatMessage, FULL.props), h(ChatMessage, FULL.props)] });
      const ids = [...container.querySelectorAll("[id]")].map((el) => el.id);
      expect(ids).toHaveLength(4);
      expect(new Set(ids).size).toBe(4);
    });
  });

  describe("chat-message/data-attributes", () => {
    it("mirrors its status, side and size, with their defaults", () => {
      const { container } = render(ChatMessage, { props: { author: "Ada" } });
      expect({ ...root(container).dataset }).toMatchObject({ status: "done", side: "start", size: "md" });

      const other = render(ChatMessage, { props: { author: "You", status: "stopped", side: "end", size: "lg", continued: true } });
      expect({ ...root(other.container).dataset }).toMatchObject({ status: "stopped", side: "end", size: "lg", continued: "" });
      expect(within(root(other.container)).getByRole("heading")).toBeInTheDocument();
    });
  });
});
```
:::
::

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 4.1.3: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), for saying that a reply is on its way, that it ended and that it failed, without moving focus
- [ARIA23: Using role=log](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA23), for the live region that works for messages that arrive whole
- [Understanding SC 1.3.1: Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), for the author in text and in a heading, and for the `<article>`
- [Understanding SC 1.4.1: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), for a name and a status that color and side don't say alone
- [Understanding SC 1.3.2: Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html), for the order of the parts on either side
- [Understanding SC 1.1.1: Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html), for hiding an avatar that repeats the name
- [Understanding SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the words, the time, the status and the focus ring
- [Understanding SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), for no sideways scroll at 320px, and for code and tables that scroll by themselves
- [Understanding SC 2.1.1: Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), for the actions and for the boxes that scroll
- [Understanding SC 2.2.2: Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html), for the Stop button
- [Understanding SC 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), for focus that stays, and for where it goes after "Try again"
- [Understanding SC 2.4.6: Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html), for actions that say which message they're for
- [Understanding SC 2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) and [2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), for actions people can see and hit
- [Understanding SC 3.1.2: Language of Parts](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html), for `lang` on a message in another language
- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/), for `article`, for `log` as a polite live region, and for `aria-busy`, which screen readers may ignore
- [HTML Standard: sections](https://html.spec.whatwg.org/multipage/sections.html), for a forum post and a comment as an `<article>`, [text-level semantics](https://html.spec.whatwg.org/multipage/text-level-semantics.html), for `<time datetime>`, and [the dir attribute](https://html.spec.whatwg.org/multipage/dom.html), for what `auto` does
- [WAI-ARIA Authoring Practices: Feed](https://www.w3.org/WAI/ARIA/apg/patterns/feed/), for the arrow keys we left out, and [Toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/), for three controls or more
- [a11ysupport.io: log role](https://a11ysupport.io/tech/aria/log_role), for screen readers that announce what's added to a log
- [OpenClaw issue 65538](https://github.com/openclaw/openclaw/issues/65538), for what a streamed reply in a live region is like with NVDA
- [azukiazusa: Accessible streaming chat UI](https://azukiazusa.dev/en/blog/accessible-streaming-chat-ui), for what ChatGPT and Claude announce, and for the author in a heading
- [Eric Bailey: Making immersive LLM chat experiences more accessible](https://smashingmagazine.com/2026/11/making-immersive-llm-chat-experiences-more-accessible/), for the `<article>` with a heading, for reading a finished reply out, and against the Feed pattern
- [Sara Soueidan: Accessible notifications with ARIA live regions](https://sarasoueidan.com/blog/accessible-notifications-with-aria-live-regions-part-2), for keeping what's announced short
- [TetraLogical: Why are my live regions not working?](https://tetralogical.com/blog/2024/05/01/why-are-my-live-regions-not-working/), for why a live region has to be there before its text
- [WebAIM: Screen Reader User Survey 10](https://webaim.org/projects/screenreadersurvey10/), for how many people look through headings first
- [NVDA User Guide](https://download.nvaccess.org/releases/stable/documentation/en/userGuide.html), for the key for headings, and none by default for articles
- [Chrome: Keyboard focusable scrollers](https://developer.chrome.com/blog/keyboard-focusable-scrollers), for boxes that scroll and take focus on their own
- [Carbon Svelte: Chat Log](https://svelte.carbondesignsystem.com/components/ChatLog.md), for one message for people and assistants, and for `author`, `continued` and `status`
- [MUI X: Chat messages](https://mui.com/x/react-chat/basics/messages/) and [accessibility](https://mui.com/x/react-chat/accessibility/), for a name shown once per run, and for a reply that's announced as it starts and as it finishes
- [Visa: Chat accessibility](https://design.visa.com/patterns/chat/accessibility/), for naming the sender of every message, the reader's own too
- [Siemens: Chat message](https://github.com/siemens/element/blob/main/docs/components/chat-messages/chat-message.md) and [PatternFly: Chatbot messages](https://www.patternfly.org/extensions/chatbot/messages/), for actions on hover, and for actions that always show
