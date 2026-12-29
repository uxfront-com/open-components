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
