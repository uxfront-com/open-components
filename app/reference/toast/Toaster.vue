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
