---
title: Toast
description: How to build a toast that confirms something briefly, without taking focus, talking over screen readers or going away before people can read it.
seo:
  title: "Accessible Toast - Guidelines"
navigation:
  title: Overview
---

Toasts confirm something briefly, like "Changes saved", in a corner of the screen, without getting in the way. Screen readers announce them, they never take focus, and they often go away on their own.

That last part is where most toasts fail people. Think of a toast that screen readers never hear while a Dialog is open, one whose Undo is gone before a keyboard user can reach it, or one that a magnifier user never sees in the corner at all. A toast is also often the wrong tool, so this page says when to use something else.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/toast/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a toast looks, from its parts and its types to where the stack sits, its states and its tokens.
:::

:::card{to="/docs/components/toast/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a toast behaves for every person, input and setting, from when to use one to how it's announced, how long it stays and how people reach it.
:::

:::card{to="/docs/components/toast/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Toast, with one Toaster in the app's layout and a toast() function they call from anywhere, with one typed API.
:::

:::card{to="/docs/components/toast/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, show and check a toast, from its landmark and what it announces to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on this page run on the Toast from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can try them as you read.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Toast with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/toast/ax#deterministic).

The Toast settles the message types and the live region rules that the Alert on our [Roadmap](/docs/getting-started/roadmap) will share. It keeps the [Dialog](/docs/components/dialog)'s rules for what stays reachable while a modal is open.

::inkline-example{example="toast/ToastPlayground" title="Toast playground" controls :height="420"}
::

| Aspect   | Toast                                                                                                       |
| -------- | ----------------------------------------------------------------------------------------------------------- |
| Element  | A `<section popover="manual">` for the stack, last in the `<body>`, or in the Dialog on top while one is open |
| Role     | `region`, a landmark, holding a list with one item per toast. It isn't a live region                        |
| Name     | "Notifications (F8)", with the hotkey in it                                                                  |
| Announced | Through the page's one polite `role="status"` region: its type, its message and a hint for its action      |
| Keyboard | `F8` moves focus to the newest toast, `Tab` reaches its buttons, and `Escape` closes the toast that has focus |
| Focus    | Never moves on its own. When a focused toast closes, focus goes to the next one, or back where it was        |
| Time     | At least 6 seconds, longer for longer text, paused on hover, focus and in the background. A toast with an action, a warning or an error stays |
| Types    | `info`, `success`, `warning` and `error`, each with its own icon shape and said in words                     |
| WCAG 2.2 | 1.4.1, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.2.1, 2.2.2, 2.4.3, 2.4.11, 2.5.7, 2.5.8, 3.2.1 and 4.1.3, among others |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A toast meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Toast, so they're the ones to check when you build or review one. **Usage** rules are met by the screens that show toasts, like saying the same thing somewhere that doesn't go away, so they're the ones to check when you review a screen. **Both** rules need the two to work together, like turning auto-dismiss off: the Toaster can, as long as your app gives people a setting for it.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and many of the rules rest on it and name the success criteria behind them. One comes from **WAI-ARIA**. The rest are our own **Open Components** rules, like the hotkey.

Where a rule goes further than WCAG asks at level AA, its basis says so. One comes from level **AAA**, reduced motion. A rule that asks for more than its criterion says **beyond**, like pausing while the page is in the background. WCAG asks for a way to stop or lengthen the time, and pausing is more.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/toast/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/toast/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/toast/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/toast/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves: announcing once through a region that's already in the page, never taking focus, staying while people point at it, and moving inside a modal Dialog. It has two files, the `Toaster.vue` that goes once in your app's layout and the `toast.ts` you call from anywhere.

It uses the Button for its buttons, and the Button's [`announce.ts`](/docs/components/button#reference-implementation) for what screen readers hear, so copy the Button and its `tokens.css` into your theme too. It finds the modal on top through the Dialog's [`modal.ts`](/docs/components/dialog#reference-implementation).

The tests are in `Toast.test.ts`. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue` and `@testing-library/jest-dom`. jsdom doesn't have the Popover API, `showModal()` or `ResizeObserver`. The tests stand in for them, at the top of the file. The timing tests use Vitest's fake timers.

::code-collapse
:::code-group
```vue [Toaster.vue]
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from "vue";
import { announce, prepareAnnouncer } from "../button/announce";
import Button from "../button/Button.vue";
import { topModal } from "../dialog/modal";
import { dismissToast, toasterMounted, toasts } from "./toast";
import type { Toast, ToastType } from "./toast";

export interface ToasterProps {
  /** Names the stack, a landmark screen readers list, with the hotkey after it, like "Notifications (F8)". */
  label?: string;
  /** The key that moves focus to the newest toast, so keyboard users reach its buttons. `null` turns it off. */
  hotkey?: string | null;
  /** How many toasts show at once. The rest wait their turn, in order. */
  max?: number;
  /**
   * The least time, in milliseconds, a toast with no action shows before it closes on its own,
   * longer for longer text. `null` keeps every toast until people close it: give people a
   * setting for it, or one for a longer time, at least ten times this.
   */
  duration?: number | null;
  /** The close button's label, which screen readers read and voice control users say. */
  closeLabel?: string;
  /** What each type is called, said before the message, like "Error: Couldn't sync". `info` isn't said. */
  typeLabels?: Partial<Record<ToastType, string>>;
  /** The hint screen readers hear after a toast with an action, since they don't hear its button. */
  actionHint?: (action: string) => string;
}

const {
  label = "Notifications",
  hotkey = "F8",
  max = 3,
  duration = 6000,
  closeLabel = "Close",
  typeLabels = {},
  actionHint = (action: string) => `${action} available`,
} = defineProps<ToasterProps>();

// The stack is teleported, so attributes, classes and listeners go to it, rather than nowhere.
defineOptions({ inheritAttrs: false });

const TYPE_LABELS: Record<ToastType, string> = { info: "Info", success: "Success", warning: "Warning", error: "Error" };
// Reading takes about 250ms a word, slower with low vision, so longer text stays longer:
// 6 seconds up to 7 words, then 300ms more for each.
const READING_BASE = 4000;
const READING_PER_WORD = 300;

const stack = useTemplateRef<HTMLElement>("stack");

// The first few show, newest first, so the newest is the first one people reach.
const shown = computed(() => toasts.slice(0, max));
const newestFirst = computed(() => shown.value.toReversed());
// While a modal Dialog is open, the rest of the page is inert, so the stack goes inside it.
const target = computed(() => topModal() ?? "body");

const typeLabel = (type: ToastType) => typeLabels[type] ?? TYPE_LABELS[type];

// What screen readers hear: the type, unless it's plain info, the message, and a hint for an
// action, but never the close button, since a live region reads buttons as plain text.
function spoken(item: Toast) {
  const message = item.type === "info" ? item.message : `${typeLabel(item.type)}: ${item.message}`;
  return item.action ? `${message}. ${actionHint(item.action.label)}` : message;
}

// Each toast is announced once, as it shows, or again when it's shown again, like a repeat.
// Toasts that show in the same task, like after one action, are announced together.
const announced = new Map<string, number>();
watch(
  shown,
  (items) => {
    const fresh = items.filter((item) => announced.get(item.id) !== item.shown);
    for (const id of announced.keys()) {
      if (!items.some((item) => item.id === id)) {
        announced.delete(id);
      }
    }
    for (const item of fresh) {
      announced.set(item.id, item.shown);
    }
    if (fresh.length) {
      announce(fresh.map(spoken).join(". "));
    }
  },
  { flush: "post" },
);

// The stack is a popover="manual", so it's in the top layer, above a Dialog's backdrop and
// never clipped by it, and only the Toaster closes it. Moving it in or out of a Dialog hides
// it, as moving any popover does, so it shows again.
watch(
  [() => stack.value, target],
  ([el]) => el?.showPopover(),
  { flush: "post" },
);

// Timers pause while people point at the stack, while focus is in it, and while the page is
// in the background, since that's when they're reading it, or can't. They start again from
// the full time once that's over.
const hovered = ref(false);
const focused = ref(false);
const away = ref(false);
const paused = computed(() => hovered.value || focused.value || away.value);

// A toast with an action, a warning or an error stays until people close it.
const timed = (item: Toast) => duration !== null && !item.action && (item.type === "info" || item.type === "success");
const timeFor = (item: Toast) =>
  Math.max(duration ?? 0, READING_BASE + READING_PER_WORD * item.message.trim().split(/\s+/).length);

const timers = new Map<string, { shown: number; timer: ReturnType<typeof setTimeout> }>();
function clearTimer(id: string) {
  clearTimeout(timers.get(id)?.timer);
  timers.delete(id);
}
watch(
  [shown, paused],
  ([items, isPaused]) => {
    for (const id of timers.keys()) {
      if (isPaused || !items.some((item) => item.id === id)) {
        clearTimer(id);
      }
    }
    if (isPaused) {
      return;
    }
    for (const item of items.filter(timed)) {
      if (timers.get(item.id)?.shown !== item.shown) {
        clearTimer(item.id);
        timers.set(item.id, { shown: item.shown, timer: setTimeout(() => dismissToast(item.id), timeFor(item)) });
      }
    }
  },
  { immediate: true },
);

// Whatever had focus before it came into the stack, which gets it back when the last toast goes.
let returnTo: HTMLElement | null = null;

function onFocusin(event: FocusEvent) {
  focused.value = true;
  const from = event.relatedTarget as HTMLElement | null;
  if (from && !stack.value?.contains(from)) {
    returnTo = from;
  }
}

function onFocusout(event: FocusEvent) {
  focused.value = !!stack.value?.contains(event.relatedTarget as Node | null);
}

// A toast that closes with focus in it, however it closed, hands focus to the toast that
// takes its place, or the one before it, or else back to where it was, so it's never lost.
watch(
  newestFirst,
  (items, before) => {
    const active = document.activeElement;
    const closing = before.find((item) => !items.includes(item) && toastElement(item.id)?.contains(active));
    if (!closing) {
      return;
    }
    const index = before.indexOf(closing);
    const next = items[Math.min(index, items.length - 1)];
    void nextTick(() => {
      const el = next && toastElement(next.id);
      if (el) {
        el.focus();
      } else {
        returnTo?.focus();
        returnTo = null;
        focused.value = false;
      }
    });
  },
  { flush: "pre" },
);

function toastElement(id: string) {
  return [...(stack.value?.querySelectorAll<HTMLElement>("[data-id]") ?? [])].find((el) => el.dataset.id === id);
}

// Escape closes the toast that has focus, and goes no further, so a Dialog around it stays open.
function onKeydown(event: KeyboardEvent, item: Toast) {
  if (event.key !== "Escape" || event.defaultPrevented) {
    return;
  }
  event.preventDefault();
  event.stopPropagation();
  dismissToast(item.id);
}

function act(item: Toast) {
  item.action?.onAction();
  dismissToast(item.id);
}

// The hotkey moves focus to the newest toast, which screen readers read, and Tab goes on to its buttons.
function onHotkey(event: KeyboardEvent) {
  const newest = newestFirst.value[0];
  if (!hotkey || event.key !== hotkey || !newest) {
    return;
  }
  event.preventDefault();
  toastElement(newest.id)?.focus();
}

const onVisibility = () => (away.value = document.hidden);
const onBlur = () => (away.value = true);
const onFocus = () => (away.value = document.hidden);

// On a phone, the on-screen keyboard covers the bottom of the screen without moving fixed
// content, so the stack rises above it. While it shows, the page also leaves room for it when
// it scrolls focus into view, so it never hides what has focus.
function fit() {
  const viewport = window.visualViewport;
  const keyboard = viewport ? Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) : 0;
  stack.value?.style.setProperty("--toast--keyboard-inset", `${keyboard}px`);
  const height = stack.value?.offsetHeight ?? 0;
  document.documentElement.style.scrollPaddingBlockEnd = height ? `${height + keyboard}px` : "";
}
// Made once it mounts, since there's no ResizeObserver on the server.
let resizes: ResizeObserver | undefined;
watch(
  () => stack.value,
  (el) => {
    resizes?.disconnect();
    if (el) {
      resizes?.observe(el);
    }
    fit();
  },
  { flush: "post" },
);

let unmounted: (() => void) | undefined;
onMounted(() => {
  unmounted = toasterMounted();
  resizes = new ResizeObserver(fit);
  // The live region has to be in the page before the first toast is announced.
  prepareAnnouncer();
  window.addEventListener("keydown", onHotkey);
  window.addEventListener("blur", onBlur);
  window.addEventListener("focus", onFocus);
  document.addEventListener("visibilitychange", onVisibility);
  window.visualViewport?.addEventListener("resize", fit);
  window.visualViewport?.addEventListener("scroll", fit);
});

onBeforeUnmount(() => {
  unmounted?.();
  window.removeEventListener("keydown", onHotkey);
  window.removeEventListener("blur", onBlur);
  window.removeEventListener("focus", onFocus);
  document.removeEventListener("visibilitychange", onVisibility);
  window.visualViewport?.removeEventListener("resize", fit);
  window.visualViewport?.removeEventListener("scroll", fit);
  resizes?.disconnect();
  for (const id of timers.keys()) {
    clearTimer(id);
  }
  document.documentElement.style.scrollPaddingBlockEnd = "";
});
</script>

<template>
  <!-- Only while toasts show, since an empty landmark is clutter, and last in its container, so Tab reaches it last. -->
  <Teleport v-if="shown.length" :to="target">
    <section
      v-bind="$attrs"
      ref="stack"
      class="toaster"
      popover="manual"
      :aria-label="hotkey ? `${label} (${hotkey})` : label"
      @mouseenter="hovered = true"
      @mouseleave="hovered = false"
      @focusin="onFocusin"
      @focusout="onFocusout"
    >
      <ol data-slot="list">
        <li
          v-for="item in newestFirst"
          :key="item.id"
          class="toast"
          tabindex="-1"
          :data-id="item.id"
          :data-type="item.type"
          @keydown="onKeydown($event, item)"
        >
          <svg data-slot="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <!-- A different shape for each type, so they never rest on color alone. -->
            <template v-if="item.type === 'success'"><circle cx="12" cy="12" r="10" /><path d="m8 12 3 3 5-6" /></template>
            <template v-else-if="item.type === 'warning'"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4M12 17h.01" /></template>
            <template v-else-if="item.type === 'error'"><path d="M7.9 2h8.2L22 7.9v8.2L16.1 22H7.9L2 16.1V7.9Z" /><path d="m15 9-6 6M9 9l6 6" /></template>
            <template v-else><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></template>
          </svg>
          <p data-slot="message">
            <span v-if="item.type !== 'info'" data-slot="type">{{ typeLabel(item.type) }}: </span>{{ item.message }}
          </p>
          <Button v-if="item.action" data-slot="action" variant="outline" size="sm" @click="act(item)">{{
            item.action.label
          }}</Button>
          <!-- Last, so screen readers reach the message first. -->
          <Button data-slot="close" :label="closeLabel" variant="ghost" size="xs" icon-only @click="dismissToast(item.id)">
            <template #leading>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </template>
          </Button>
        </li>
      </ol>
    </section>
  </Teleport>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The Toaster's styles go in `components`,
   so a class of yours that sets its variables wins without any specificity tricks. */
@layer theme, base, components, utilities;

/* Each toast looks like a small Popover: the page's background, a border and a shadow,
   since there's no backdrop to set it apart from what's behind it. */
@layer components {
  .toaster {
    --toast--width: 24rem;
    /* How far the stack sits from the corner. Raise the block end above a sticky footer of yours. */
    --toast--offset--block-end: 1rem;
    --toast--offset--inline-end: 1rem;
    --toast--gap: 0.5rem;
    --toast--padding: 0.75rem;
    --toast--radius: 0.5rem;
    /* 3:1 against the page, so the edge of a toast shows over whatever it covers. */
    --toast--border-color: color-mix(in srgb, currentColor 55%, transparent);
    --toast--background: Canvas;
    --toast--box-shadow: 0 0.25rem 1rem color-mix(in srgb, #000 15%, transparent);
    --toast--icon--size: 1.25rem;

    /* The bottom inline-end corner, which mirrors in right-to-left languages, above the
       on-screen keyboard and clear of a phone's rounded corners and home indicator. */
    position: fixed;
    inset: auto;
    inset-block-end: calc(
      max(var(--toast--offset--block-end), env(safe-area-inset-bottom)) + var(--toast--keyboard-inset, 0px)
    );
    inset-inline-end: max(var(--toast--offset--inline-end), env(safe-area-inset-right));
    box-sizing: border-box;
    /* Never wider than the screen less its margins, so it fits at 320px wide and at 400% zoom. */
    width: min(var(--toast--width), 100vw - 2 * var(--toast--offset--inline-end));
    max-height: calc(100dvh - var(--toast--offset--block-end) * 2 - var(--toast--keyboard-inset, 0px));
    margin: 0;
    padding: 0;
    border: 0;
    overflow-y: auto;
    background: none;
    color: var(--color--neutral-text);
    font-family: inherit;
    font-size: 0.875rem;
    line-height: 1.5;
  }
  .toaster > [data-slot="list"] {
    display: flex;
    flex-direction: column;
    gap: var(--toast--gap);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .toast {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto auto;
    align-items: start;
    gap: 0.5rem;
    padding: var(--toast--padding);
    border: 1px solid var(--toast--border-color);
    border-radius: var(--toast--radius);
    background-color: var(--toast--background);
    box-shadow: var(--toast--box-shadow);
    /* Long words, like a web address, wrap rather than overflow the toast. */
    overflow-wrap: break-word;
  }
  .toast:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }

  /* The icon's color says the type at a glance, and its shape and the words say it to everyone. */
  .toast [data-slot="icon"] {
    width: var(--toast--icon--size);
    height: var(--toast--icon--size);
    margin-block: calc((1.3125rem - var(--toast--icon--size)) / 2);
    color: var(--color--info-text);
  }
  .toast[data-type="success"] [data-slot="icon"] {
    color: var(--color--success-text);
  }
  .toast[data-type="warning"] [data-slot="icon"] {
    color: var(--color--warning-text);
  }
  .toast[data-type="error"] [data-slot="icon"] {
    color: var(--color--error-text);
  }
  .toast [data-slot="message"] {
    margin: 0;
  }
  /* Said, not shown: the icon shows the type. */
  .toast [data-slot="type"] {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  /* Both buttons are 24px or taller, the smallest target WCAG 2.5.8 allows, and pulled up
     by their own padding, so their text lines up with the message. */
  .toast [data-slot="action"],
  .toast [data-slot="close"] {
    margin-block-start: -0.25rem;
  }
  .toast [data-slot="close"] {
    margin-inline-end: -0.25rem;
  }

  /* It slides in from the edge and fades, unless people have asked for less motion. */
  @media (prefers-reduced-motion: no-preference) {
    .toast {
      transition:
        opacity 200ms ease-out,
        translate 200ms ease-out;
    }
    @starting-style {
      .toast {
        opacity: 0;
        translate: 0 1rem;
      }
    }
  }
  /* With less motion, nothing slides: it only fades in. */
  @media (prefers-reduced-motion: reduce) {
    .toast {
      transition: opacity 150ms linear;
    }
    @starting-style {
      .toast {
        opacity: 0;
      }
    }
  }

  /* With more contrast, the border is drawn in the text color at full strength. */
  @media (prefers-contrast: more) {
    .toast {
      --toast--border-color: currentColor;
    }
  }

  /* Forced colors drop the shadow, so the border, drawn in the theme's text color, sets each
     toast apart, and the icon takes the theme's text color too. */
  @media (forced-colors: active) {
    .toast {
      border-color: CanvasText;
    }
    .toast [data-slot="icon"] {
      color: CanvasText;
    }
  }
}
</style>
```

```ts [toast.ts]
import { shallowReactive } from "vue";

/**
 * What a message is about. `info` is the default, and the rest are said out loud as well as
 * drawn, so they never rest on color alone. The Alert will share them.
 */
export type ToastType = "info" | "success" | "warning" | "error";

export interface ToastAction {
  /** The button's label, like "Undo", which screen readers hear as a hint when the toast shows. */
  label: string;
  /** Runs when people press it, and the toast closes. Make sure they can do the same elsewhere too. */
  onAction: () => void;
}

export interface ToastOptions {
  /** What the message is about. `warning` and `error` stay until people close them. */
  type?: ToastType;
  /** Replaces the toast with this ID in place, like "Uploading…" with "Uploaded", rather than adding one. */
  id?: string;
  /** One shortcut, like Undo. A toast with an action stays until people close it. */
  action?: ToastAction;
}

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  action?: ToastAction;
  /** How many times it was shown again, like for a repeat, which is announced and restarts its time. */
  shown: number;
}

export interface ToastHandle {
  id: string;
  /** Closes it, like once the page shows what it said. */
  dismiss: () => void;
}

/** Every toast, in the order they were made. The Toaster shows the first few and queues the rest. */
export const toasts = shallowReactive<Array<Toast>>([]);

let toasters = 0;
let count = 0;

/** The Toaster says when it's in the page, so `toast()` can warn when nothing would show. */
export function toasterMounted() {
  toasters += 1;
  return () => {
    toasters -= 1;
  };
}

export function dismissToast(id: string) {
  const index = toasts.findIndex((item) => item.id === id);
  if (index !== -1) {
    toasts.splice(index, 1);
  }
}

/**
 * Shows a short message, like "Changes saved", and announces it politely, without moving focus.
 * The same message again, with the same type and action, shows once, and is announced again.
 */
export function toast(message: string, { type = "info", id, action }: ToastOptions = {}): ToastHandle {
  if (import.meta.env.DEV && !toasters) {
    console.warn("[Toast] no Toaster is mounted, so nothing shows or is announced: add one to your app's layout.");
  }
  if (import.meta.env.DEV && !message.trim()) {
    console.warn("[Toast] has no message: give it one, since it's what people read and hear.");
  }

  const index = toasts.findIndex((item) =>
    id === undefined
      ? item.message === message && item.type === type && item.action?.label === action?.label
      : item.id === id,
  );
  const previous = toasts[index];
  const next: Toast = previous
    ? { ...previous, message, type, action, shown: previous.shown + 1 }
    : { id: id ?? `toast-${(count += 1)}`, message, type, action, shown: 0 };
  if (previous) {
    toasts[index] = next;
  } else {
    toasts.push(next);
  }
  return { id: next.id, dismiss: () => dismissToast(next.id) };
}
```

```ts [Toast.test.ts]
import { fireEvent, render, screen, within } from "@testing-library/vue";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { h, nextTick, ref } from "vue";
import { announce } from "../button/announce";
import Dialog from "../dialog/Dialog.vue";
import { toast, toasts } from "./toast";
import Toaster from "./Toaster.vue";
import type { ToasterProps } from "./Toaster.vue";

// jsdom has no Popover API, no showModal() and no ResizeObserver, so these stand in for
// them. jsdom hides every popover, as browsers hide a closed one, so showing one shows it.
// They can't put the stack in the top layer, make the page around a Dialog inert or lay
// anything out, which the checklist checks in a browser instead.
beforeAll(() => {
  HTMLElement.prototype.showPopover = function (this: HTMLElement) {
    this.style.display = "block";
  };
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    if (!this.open) {
      return;
    }
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
});

// The page shares one live region, and every Dialog has its own, so each test starts without them.
beforeEach(() => {
  document.querySelectorAll('[role="status"]').forEach((el) => el.remove());
});

afterEach(() => {
  toasts.splice(0);
  vi.useRealTimers();
});

const announcements = () =>
  [...document.querySelectorAll('[role="status"]')].map((region) => region.textContent).join("");
const stack = () => screen.queryByRole("region", { name: /Notifications/ });
const items = () => within(stack()!).queryAllByRole("listitem");
const item = (index: number) => items()[index]!;
const messages = () => items().map((item) => item.querySelector('[data-slot="message"]')?.textContent?.trim());

// Presses a key, and says whether anything canceled it.
function press(target: Element, key: string) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
}

// A page with a Save button, which shows a toast, and the Toaster, the way you'd lay out an app.
function page(props: ToasterProps = {}) {
  return render({
    render: () => [
      h("button", { type: "button", onClick: () => toast("Changes saved", { type: "success" }) }, "Save"),
      h(Toaster, props),
    ],
  });
}

describe("Toaster", () => {
  describe("toast/landmark", () => {
    it("is a region named Notifications, with its hotkey, only while toasts show", async () => {
      page();
      expect(stack()).not.toBeInTheDocument();

      toast("Changes saved");
      await nextTick();
      expect(stack()).toHaveAccessibleName("Notifications (F8)");
      expect(stack()).toHaveAttribute("popover", "manual");
      expect(stack()!.parentElement).toBe(document.body);

      toasts.splice(0);
      await nextTick();
      expect(stack()).not.toBeInTheDocument();
    });

    it("takes a name of your own, and leaves the hotkey out of it when there's none", async () => {
      page({ label: "Benachrichtigungen", hotkey: null });
      toast("Gespeichert");
      await nextTick();
      expect(screen.getByRole("region")).toHaveAccessibleName("Benachrichtigungen");
    });
  });

  describe("toast/polite", () => {
    it("announces through a polite region that's in the page before the first toast", async () => {
      page();
      // Ready as soon as the Toaster mounts, long before anything is announced.
      const region = screen.getByRole("status");
      expect(region).toHaveAttribute("aria-atomic", "false");
      expect(region).not.toHaveAttribute("aria-live", "assertive");

      toast("Couldn't sync, retrying", { type: "error" });
      await nextTick();
      expect(region).toHaveTextContent("Error: Couldn't sync, retrying");
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("waits before the first message when the region had to be made with it, so it's heard", () => {
      vi.useFakeTimers();
      announce("Changes saved");
      const region = screen.getByRole("status");
      expect(region).toHaveTextContent("");
      vi.advanceTimersByTime(100);
      expect(region).toHaveTextContent("Changes saved");
      // Once the region is there, a message goes in at once, and leaves after 5 seconds.
      announce("Link copied");
      expect(region).toHaveTextContent("Changes savedLink copied");
      vi.advanceTimersByTime(5000);
      expect(region).toHaveTextContent("");
    });

    it("never makes the visible stack a live region of its own", async () => {
      page();
      toast("Changes saved");
      await nextTick();
      expect(stack()).not.toHaveAttribute("aria-live");
      expect(stack()!.querySelector("[aria-live], [role='status'], [role='alert']")).toBeNull();
    });
  });

  describe("toast/announce-once", () => {
    it("announces the type, the message and a hint for its action, but never the close button", async () => {
      page();
      toast("Message archived", { type: "success", action: { label: "Undo", onAction: () => {} } });
      await nextTick();
      expect(announcements()).toBe("Success: Message archived. Undo available");
      expect(announcements()).not.toContain("Close");
    });

    it("leaves plain info's type unsaid, and takes labels and hints of your own", async () => {
      page({ typeLabels: { warning: "Attention" }, actionHint: (action) => `Action : ${action}` });
      toast("Nouvelle version");
      toast("Quota presque atteint", { type: "warning", action: { label: "Gérer", onAction: () => {} } });
      await nextTick();
      expect(announcements()).toBe("Nouvelle version. Attention: Quota presque atteint. Action : Gérer");
    });

    it("isn't announced again when another toast shows or when it closes", async () => {
      page();
      toast("Changes saved");
      await nextTick();
      toast("Link copied");
      await nextTick();
      toasts.splice(0, 1);
      await nextTick();
      expect(announcements()).toBe("Changes savedLink copied");
    });
  });

  describe("toast/queue", () => {
    it("shows three at most, newest first, and announces the rest in order as they show", async () => {
      page();
      for (const message of ["One", "Two", "Three", "Four"]) {
        toast(message);
        await nextTick();
      }
      expect(messages()).toEqual(["Three", "Two", "One"]);
      expect(announcements()).toBe("OneTwoThree");

      await fireEvent.click(within(item(2)).getByRole("button", { name: "Close" }));
      expect(messages()).toEqual(["Four", "Three", "Two"]);
      expect(announcements()).toBe("OneTwoThreeFour");
    });

    it("announces toasts made in the same task together, in the order they were made", async () => {
      page();
      toast("Changes saved");
      toast("3 files uploaded");
      await nextTick();
      expect(announcements()).toBe("Changes saved. 3 files uploaded");
    });

    it("shows a repeated message once, and announces it again", async () => {
      page();
      toast("Changes saved");
      await nextTick();
      toast("Changes saved");
      await nextTick();
      expect(items()).toHaveLength(1);
      expect(announcements()).toBe("Changes savedChanges saved");
    });

    it("replaces a toast with the same ID in place, and announces only the new text", async () => {
      page();
      toast("Uploading…", { id: "upload" });
      await nextTick();
      toast("Uploaded", { id: "upload", type: "success" });
      await nextTick();
      expect(items()).toHaveLength(1);
      expect(item(0)).toHaveTextContent("Uploaded");
      expect(announcements()).toBe("Uploading…Success: Uploaded");
    });

    it("takes another number to show at once", async () => {
      page({ max: 1 });
      toast("One");
      toast("Two");
      await nextTick();
      expect(items()).toHaveLength(1);
    });
  });

  describe("toast/no-focus", () => {
    it("never moves focus when a toast shows", async () => {
      page();
      const save = screen.getByRole("button", { name: "Save" });
      save.focus();
      await fireEvent.click(save);
      await nextTick();
      expect(stack()).toBeInTheDocument();
      expect(save).toHaveFocus();
    });
  });

  describe("toast/keyboard", () => {
    it("has its action and close button in the stack, and Escape closes the toast that has focus", async () => {
      page();
      toast("Message archived", { action: { label: "Undo", onAction: () => {} } });
      await nextTick();
      const undo = screen.getByRole("button", { name: "Undo" });
      expect(stack()).toContainElement(undo);
      expect(stack()).toContainElement(screen.getByRole("button", { name: "Close" }));

      undo.focus();
      expect(press(undo, "Escape").defaultPrevented).toBe(true);
      await nextTick();
      expect(stack()).not.toBeInTheDocument();
    });

    it("runs the action and closes the toast when people press it", async () => {
      page();
      const onAction = vi.fn();
      toast("Message archived", { action: { label: "Undo", onAction } });
      await nextTick();
      await fireEvent.click(screen.getByRole("button", { name: "Undo" }));
      expect(onAction).toHaveBeenCalledOnce();
      expect(stack()).not.toBeInTheDocument();
    });
  });

  describe("toast/hotkey", () => {
    it("moves focus to the newest toast with F8, and back where it was once the last one closes", async () => {
      page();
      const save = screen.getByRole("button", { name: "Save" });
      save.focus();
      toast("Older");
      toast("Newer");
      await nextTick();

      await fireEvent.keyDown(save, { key: "F8" });
      expect(item(0)).toHaveFocus();
      expect(item(0)).toHaveTextContent("Newer");
    });

    it("takes another key, or none", async () => {
      page({ hotkey: null });
      toast("Changes saved");
      await nextTick();
      const save = screen.getByRole("button", { name: "Save" });
      save.focus();
      expect(press(save, "F8").defaultPrevented).toBe(false);
      expect(save).toHaveFocus();
    });
  });

  describe("toast/return-focus", () => {
    it("hands focus to the next toast when the focused one closes, then back where it came from", async () => {
      page();
      const save = screen.getByRole("button", { name: "Save" });
      toast("Older", { type: "warning" });
      toast("Newer", { type: "warning" });
      await nextTick();
      save.focus();
      await fireEvent.keyDown(save, { key: "F8" });
      // The focusin that jsdom fires carries no relatedTarget, so this stands in for the browser's.
      await fireEvent.focusIn(item(0), { relatedTarget: save });

      await fireEvent.click(within(item(0)).getByRole("button", { name: "Close" }));
      await nextTick();
      expect(items()).toHaveLength(1);
      expect(item(0)).toHaveFocus();
      expect(item(0)).toHaveTextContent("Older");

      await fireEvent.keyDown(item(0), { key: "Escape" });
      await nextTick();
      expect(save).toHaveFocus();
    });

    it("hands focus on when your code closes the toast that has it", async () => {
      page();
      const save = screen.getByRole("button", { name: "Save" });
      const older = toast("Older", { type: "error" });
      const newer = toast("Newer", { type: "error" });
      await nextTick();
      save.focus();
      await fireEvent.keyDown(save, { key: "F8" });
      await fireEvent.focusIn(item(0), { relatedTarget: save });

      newer.dismiss();
      await nextTick();
      await nextTick();
      expect(item(0)).toHaveFocus();
      older.dismiss();
      await nextTick();
      await nextTick();
      expect(save).toHaveFocus();
    });
  });

  describe("toast/close-button", () => {
    it("gives every toast a close button, last in it, named by closeLabel", async () => {
      page({ closeLabel: "Fermer" });
      toast("Enregistré");
      toast("Lien copié", { action: { label: "Ouvrir", onAction: () => {} } });
      await nextTick();
      for (const item of items()) {
        const buttons = within(item).getAllByRole("button");
        expect(buttons.at(-1)).toHaveAccessibleName("Fermer");
      }
      await fireEvent.click(within(item(0)).getByRole("button", { name: "Fermer" }));
      expect(items()).toHaveLength(1);
    });
  });

  describe("toast/persist-actions", () => {
    it("never closes a toast with an action, a warning or an error on its own", async () => {
      vi.useFakeTimers();
      page();
      toast("Message archived", { action: { label: "Undo", onAction: () => {} } });
      toast("Storage almost full", { type: "warning" });
      toast("Couldn't sync", { type: "error" });
      await nextTick();
      vi.advanceTimersByTime(60 * 60 * 1000);
      await nextTick();
      expect(items()).toHaveLength(3);
    });
  });

  describe("toast/reading-time", () => {
    it("shows a short message for 6 seconds, and a longer one for longer", async () => {
      vi.useFakeTimers();
      page();
      toast("Changes saved");
      toast("Your changes were saved, and everyone on the project can see the new version now");
      await nextTick();

      vi.advanceTimersByTime(5999);
      await nextTick();
      expect(items()).toHaveLength(2);
      vi.advanceTimersByTime(1);
      await nextTick();
      expect(items()).toHaveLength(1);
      // 15 words: 4 seconds, and 300ms for each.
      vi.advanceTimersByTime(4000 + 300 * 15 - 6000 - 1);
      await nextTick();
      expect(items()).toHaveLength(1);
      vi.advanceTimersByTime(1);
      await nextTick();
      expect(stack()).not.toBeInTheDocument();
    });

    it("starts the time again when a message is repeated", async () => {
      vi.useFakeTimers();
      page();
      toast("Changes saved");
      await nextTick();
      vi.advanceTimersByTime(5000);
      toast("Changes saved");
      await nextTick();
      vi.advanceTimersByTime(5000);
      await nextTick();
      expect(items()).toHaveLength(1);
    });
  });

  describe("toast/adjustable-time", () => {
    it("never closes toasts on their own with a duration of null", async () => {
      vi.useFakeTimers();
      page({ duration: null });
      toast("Changes saved");
      await nextTick();
      vi.advanceTimersByTime(60 * 60 * 1000);
      await nextTick();
      expect(items()).toHaveLength(1);
    });

    it("takes a longer duration, like ten times the default", async () => {
      vi.useFakeTimers();
      page({ duration: 60_000 });
      toast("Changes saved");
      await nextTick();
      vi.advanceTimersByTime(59_999);
      await nextTick();
      expect(items()).toHaveLength(1);
      vi.advanceTimersByTime(1);
      await nextTick();
      expect(stack()).not.toBeInTheDocument();
    });
  });

  describe("toast/pause-on-hover-focus", () => {
    it("pauses while the stack is hovered, and starts the full time again after", async () => {
      vi.useFakeTimers();
      page();
      toast("Changes saved");
      await nextTick();
      vi.advanceTimersByTime(5000);
      await fireEvent.mouseEnter(stack()!);
      vi.advanceTimersByTime(60_000);
      await nextTick();
      expect(items()).toHaveLength(1);

      await fireEvent.mouseLeave(stack()!);
      vi.advanceTimersByTime(5999);
      await nextTick();
      expect(items()).toHaveLength(1);
      vi.advanceTimersByTime(1);
      await nextTick();
      expect(stack()).not.toBeInTheDocument();
    });

    it("pauses while focus is in the stack", async () => {
      vi.useFakeTimers();
      page();
      toast("Changes saved");
      await nextTick();
      const close = screen.getByRole("button", { name: "Close" });
      close.focus();
      await nextTick();
      vi.advanceTimersByTime(60_000);
      await nextTick();
      expect(items()).toHaveLength(1);

      close.blur();
      await nextTick();
      vi.advanceTimersByTime(6000);
      await nextTick();
      expect(stack()).not.toBeInTheDocument();
    });
  });

  describe("toast/pause-in-background", () => {
    it("pauses while the page is hidden", async () => {
      vi.useFakeTimers();
      page();
      toast("Changes saved");
      await nextTick();
      const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
      document.dispatchEvent(new Event("visibilitychange"));
      await nextTick();
      vi.advanceTimersByTime(60_000);
      await nextTick();
      expect(items()).toHaveLength(1);

      hidden.mockReturnValue(false);
      document.dispatchEvent(new Event("visibilitychange"));
      await nextTick();
      vi.advanceTimersByTime(6000);
      await nextTick();
      expect(stack()).not.toBeInTheDocument();
      hidden.mockRestore();
    });

    it("pauses while the window doesn't have focus", async () => {
      vi.useFakeTimers();
      page();
      toast("Changes saved");
      await nextTick();
      window.dispatchEvent(new Event("blur"));
      await nextTick();
      vi.advanceTimersByTime(60_000);
      await nextTick();
      expect(items()).toHaveLength(1);

      window.dispatchEvent(new Event("focus"));
      await nextTick();
      vi.advanceTimersByTime(6000);
      await nextTick();
      expect(stack()).not.toBeInTheDocument();
    });
  });

  describe("toast/in-modal", () => {
    // A page with the Toaster and a Dialog with a Save button inside, open from the start.
    function dialogPage() {
      const open = ref(true);
      render({
        render: () => [
          h(Toaster),
          h(
            Dialog,
            { id: "edit-profile", title: "Edit profile", open: open.value, onClose: () => (open.value = false) },
            { default: () => h("button", { type: "button", onClick: () => toast("Profile saved") }, "Save profile") },
          ),
        ],
      });
      return { open, dialog: () => screen.getByRole("dialog", { hidden: true }) };
    }

    it("renders the stack and announces inside the Dialog on top, where it isn't inert", async () => {
      const { dialog } = dialogPage();
      await nextTick();
      await fireEvent.click(screen.getByRole("button", { name: "Save profile" }));
      await nextTick();

      expect(stack()!.parentElement).toBe(dialog());
      const regions = document.querySelectorAll('[role="status"]');
      const inDialog = [...regions].find((region) => dialog().contains(region));
      expect(inDialog).toHaveAttribute("aria-atomic", "false");
      expect(inDialog).toHaveTextContent("Profile saved");
      // Undo and Close are inside the Dialog, so Tab and a press reach them.
      expect(dialog()).toContainElement(within(stack()!).getByRole("button", { name: "Close" }));
    });

    it("moves the stack back to the page when the Dialog closes, without announcing it again", async () => {
      const { open, dialog } = dialogPage();
      await nextTick();
      toast("Profile saved", { type: "warning" });
      await nextTick();
      open.value = false;
      await nextTick();
      await nextTick();

      expect(stack()!.parentElement).toBe(document.body);
      expect(stack()!.style.display).toBe("block");
      expect(dialog()).not.toContainElement(stack());
      expect(announcements()).toBe("Warning: Profile saved");
    });
  });

  describe("toast/controllable", () => {
    it("returns a handle that closes the toast, from anywhere", async () => {
      page();
      const saved = toast("Changes saved", { type: "warning" });
      await nextTick();
      expect(saved.id).toMatch(/^toast-\d+$/);
      saved.dismiss();
      await nextTick();
      expect(stack()).not.toBeInTheDocument();
    });
  });

  describe("toast/role-and-name", () => {
    it("can be found by its region's name, with each toast a list item that holds its message", async () => {
      page();
      toast("Changes saved", { type: "success" });
      await nextTick();
      const list = within(stack()!).getByRole("list");
      expect(within(list).getByRole("listitem")).toHaveTextContent("Success: Changes saved");
    });
  });

  describe("toast/root-attributes", () => {
    it("passes attributes, classes and listeners to the stack", async () => {
      const onMouseenter = vi.fn();
      render(Toaster, { attrs: { class: "app-toasts", "data-testid": "toasts", onMouseenter } });
      toast("Changes saved");
      await nextTick();
      expect(stack()).toHaveClass("toaster", "app-toasts");
      expect(stack()).toHaveAttribute("data-testid", "toasts");
      await fireEvent.mouseEnter(stack()!);
      expect(onMouseenter).toHaveBeenCalled();
    });
  });

  describe("toast/deterministic-dom", () => {
    it("renders the same markup for the same toasts, with its parts in a fixed order", async () => {
      page();
      toast("Message archived", { id: "archived", type: "success", action: { label: "Undo", onAction: () => {} } });
      await nextTick();
      const first = stack()!.outerHTML;
      toasts.splice(0);
      await nextTick();
      toast("Message archived", { id: "archived", type: "success", action: { label: "Undo", onAction: () => {} } });
      await nextTick();

      expect(stack()!.outerHTML).toBe(first);
      const parts = [...item(0).children].map((part) => part.getAttribute("data-slot"));
      expect(parts).toEqual(["icon", "message", "action", "close"]);
    });
  });

  describe("toast/data-attributes", () => {
    it("mirrors each toast's ID and type as data-id and data-type, and marks parts with data-slot", async () => {
      page();
      toast("Couldn't sync", { id: "sync", type: "error" });
      await nextTick();
      expect(item(0)).toHaveAttribute("data-id", "sync");
      expect(item(0)).toHaveAttribute("data-type", "error");
      expect(within(item(0)).getByText("Error:", { exact: false })).toHaveAttribute("data-slot", "type");
      expect(stack()!.querySelector('[data-slot="icon"]')).toHaveAttribute("aria-hidden", "true");
    });
  });

  describe("toast/dev-warnings", () => {
    it("warns in development when a toast has no Toaster to show it, or no message", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      toast("Changes saved");
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("no Toaster"));

      warn.mockClear();
      page();
      toast(" ");
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("no message"));

      warn.mockClear();
      toast("Changes saved");
      expect(warn).not.toHaveBeenCalled();
      warn.mockRestore();
    });
  });
});
```
:::
::

## Sources

- [WAI-ARIA 1.2: status](https://www.w3.org/TR/wai-aria-1.2/#status), [alert](https://www.w3.org/TR/wai-aria-1.2/#alert), [region](https://www.w3.org/TR/wai-aria-1.2/#region), [aria-live](https://www.w3.org/TR/wai-aria-1.2/#aria-live) and [aria-atomic](https://www.w3.org/TR/wai-aria-1.2/#aria-atomic), for a polite status that never takes focus, the landmark, and reading only the new message
- [WAI-ARIA 1.3 draft: ariaNotify](https://w3c.github.io/aria/#ARIANotifyMixin), for the announcement API we're waiting on
- [HTML Standard: modal dialogs and inert subtrees](https://html.spec.whatwg.org/multipage/interaction.html#modal-dialogs-and-inert-subtrees), for why a toast outside an open Dialog is silent and out of reach
- [HTML Standard: the popover attribute](https://html.spec.whatwg.org/multipage/popover.html), for `popover="manual"` and its own toast example
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 4.1.3: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), for "Saved in 'Wedding' album", and `alert` on content that isn't urgent as a failure
- [Understanding SC 2.2.1: Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html), for the toast that passes only because the inbox shows the same thing, and for G198 and G180
- [Understanding SC 2.2.2: Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html), for a close button as the way to hide it
- [Understanding SC 2.4.11: Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), for notifications that cover focus, and scroll padding
- [Understanding SC 2.5.7: Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) and [2.5.1: Pointer Gestures](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html), for swipe to dismiss
- [WAI-ARIA Authoring Practices: Alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/), for not moving focus and not disappearing automatically
- [WCAG techniques ARIA19](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA19) and [ARIA22](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22), for a live region that's in the page before its message
- [Primer: Accessible notifications](https://primer.style/accessibility/toasts/), for why GitHub doesn't use toasts, and magnification
- [Carbon: Notification](https://carbondesignsystem.com/components/notification/usage/), [Material 3: Snackbar](https://m3.material.io/components/snackbar/accessibility), [Atlassian: Flag](https://atlassian.design/components/flag/usage) and [GOV.UK: Notification banner](https://design-system.service.gov.uk/components/notification-banner/), for when each system uses a toast, how long, and what never auto-dismisses
- [Adrian Roselli: Defining 'Toast' Messages](https://adrianroselli.com/2020/01/defining-toast-messages.html) and [Live Region Support](https://adrianroselli.com/2026/01/live-region-support.html), for what's wrong with timed toasts, and which screen readers treat every live region as polite
- [Scott O'Hara: A toast to a11y toasts](https://www.scottohara.me/blog/2019/07/08/a-toast-to-a11y-toasts.html) and [Are we live?](https://scottohara.me/blog/2022/02/05/are-we-live.html), for keeping actions out of a live region, and a region that exists before its text
- [Sara Soueidan: Accessible notifications with ARIA live regions](https://sarasoueidan.com/blog/accessible-notifications-with-aria-live-regions-part-2), for interactive toasts and how many regions a page needs
- [TetraLogical: Why are my live regions not working?](https://tetralogical.com/blog/2024/05/01/why-are-my-live-regions-not-working/), for priming a region before filling it
- [React Aria: Toast](https://react-aria.adobe.com/Toast), [Radix Primitives: Toast](https://www.radix-ui.com/primitives/docs/components/toast) and [Sonner](https://sonner.emilkowal.ski/toaster), for the choices we compared: roles, politeness, hotkeys, pausing, focus and three visible at once
- MDN's browser compatibility data for [`ariaNotify()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/ariaNotify) (Chrome and Edge 141, Firefox 150, Safari 27), and [WebKit's position](https://github.com/WebKit/standards-positions/issues/370) that screen reader support is still outstanding, checked on December 12, 2026
