<script setup lang="ts">
import { onMounted, useTemplateRef } from "vue";
import { announceOnMount } from "../button/announce";
import Button from "../button/Button.vue";

/** What the alert is about, in the Toast's four types. `info` isn't said, and the rest are. */
export type AlertType = "info" | "success" | "warning" | "error";

export interface AlertProps {
  /** What it's about, which picks its icon, its color and the word screen readers hear first. */
  type?: AlertType;
  /** A short first line in strong text. It isn't `title`, which is an HTML attribute that shows a tooltip. */
  heading?: string;
  /** Makes `heading` a real heading, at the level that fits the page. Without it, it's a paragraph. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /**
   * Tells screen readers about an alert that has just appeared: `polite` waits its turn, and
   * `assertive` interrupts, so it's only for what can't wait, like a form's error summary that
   * takes focus. Leave it out of an alert that's there when the page loads.
   */
  announce?: "polite" | "assertive";
  /** Adds a close button. The app removes the alert on `close`. */
  closable?: boolean;
  /** The close button's label, for other languages or to say which alert it closes. */
  closeLabel?: string;
  /** What each type is called, said before the text, like "Error: Payment failed". */
  typeLabels?: Partial<Record<Exclude<AlertType, "info">, string>>;
}

const {
  type = "info",
  heading,
  headingLevel,
  announce,
  closable = false,
  closeLabel = "Close",
  typeLabels = {},
} = defineProps<AlertProps>();

const emit = defineEmits<{
  /** People pressed Close. The alert stays until the app removes it, and moves focus to what comes next. */
  close: [];
}>();

defineSlots<{
  /** The message. */
  default?: () => unknown;
  /** Buttons and links, which are never part of what's announced. */
  actions?: () => unknown;
}>();

const TYPE_LABELS = { success: "Success", warning: "Warning", error: "Error" };

const content = useTemplateRef<HTMLElement>("content");

onMounted(() => {
  const text = content.value ? sentences(content.value) : "";
  if (!text) {
    if (import.meta.env.DEV) {
      console.warn("[Alert] has no heading and no message: give it one, since it's what people read and hear.", content.value);
    }
    return;
  }
  // `assertive` is announced by its role, which is heard even when it arrives with its text.
  // A polite role isn't, in NVDA and JAWS, so a polite alert goes through the page's shared region.
  if (announce === "polite") {
    announceOnMount(type === "info" ? text : `${typeLabels[type] ?? TYPE_LABELS[type]}: ${text}`);
  }
});

const INLINE = /^(inline|contents|ruby)/;
// A sentence's end, in the scripts that mark one, with any quote or bracket that closes after it.
const SENTENCE_END = /[.!?:…。！？：؟।]["'”’»)\]]*$/;

// Asked of each text's own parent, since something visible can be inside something that isn't.
const isVisible = (element: Element) => getComputedStyle(element).visibility === "visible";

/**
 * The heading and the message as someone would read them out. `textContent` alone joins one
 * block to the next, like "Payment receivedYour plan is active", so each one ends as a sentence.
 * It leaves out the type, which goes before them, and whatever screen readers don't read.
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
      line += node.textContent;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return;
    }
    const element = node as HTMLElement;
    const { display } = getComputedStyle(element);
    if (display === "none" || element.dataset.slot === "type" || element.getAttribute("aria-hidden") === "true") {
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
</script>

<template>
  <!-- No role here: an alert that's there when the page loads is plain content, and one role
       around the whole alert would read its buttons out as text. -->
  <div class="alert" :data-type="type">
    <svg data-slot="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <!-- A different shape for each type, the same as the Toast's, so they never rest on color alone. -->
      <template v-if="type === 'success'"><circle cx="12" cy="12" r="10" /><path d="m8 12 3 3 5-6" /></template>
      <template v-else-if="type === 'warning'"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4M12 17h.01" /></template>
      <template v-else-if="type === 'error'"><path d="M7.9 2h8.2L22 7.9v8.2L16.1 22H7.9L2 16.1V7.9Z" /><path d="m15 9-6 6M9 9l6 6" /></template>
      <template v-else><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></template>
    </svg>
    <div ref="content" data-slot="content" :role="announce === 'assertive' ? 'alert' : undefined">
      <span v-if="type !== 'info'" data-slot="type">{{ typeLabels[type] ?? TYPE_LABELS[type] }}: </span>
      <component :is="headingLevel ? `h${headingLevel}` : 'p'" v-if="heading" data-slot="heading">{{ heading }}</component>
      <div v-if="$slots.default" data-slot="body">
        <slot />
      </div>
    </div>
    <div v-if="$slots.actions" data-slot="actions">
      <slot name="actions" />
    </div>
    <!-- Last, so screen readers reach the message and what to do about it first. -->
    <Button v-if="closable" data-slot="close" :label="closeLabel" variant="ghost" size="xs" icon-only @click="emit('close')">
      <template #leading>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </template>
    </Button>
  </div>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The alert's styles go in `components`,
   so a class of yours that sets its variables wins without any specificity tricks. */
@layer theme, base, components, utilities;

@layer components {
  .alert {
    --alert--padding: 0.75rem;
    --alert--gap: 0.5rem;
    --alert--radius: 0.5rem;
    /* The type's color, which the background and the border are mixed from. The text keeps the
       page's own color, so it's as easy to read in every type. */
    --alert--icon--color: var(--color--info-text);
    --alert--icon--size: 1.25rem;
    --alert--background: color-mix(in srgb, var(--alert--icon--color) 8%, transparent);
    --alert--border-color: color-mix(in srgb, var(--alert--icon--color) 40%, transparent);

    /* Holds the type's hidden word, which is taken out of the flow. */
    position: relative;
    /* The icon, the text, and the close button at the end of the first row. The actions go
       under the text. A track with nothing in it takes no room, since the parts carry the gaps. */
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: start;
    box-sizing: border-box;
    /* In a grid or a flex row, it can get narrower than its content, rather than overflow. */
    min-width: 0;
    margin: 0;
    padding: var(--alert--padding);
    border: 1px solid var(--alert--border-color);
    border-radius: var(--alert--radius);
    background-color: var(--alert--background);
    color: var(--color--neutral-text);
    font-family: inherit;
    font-size: 0.875rem;
    line-height: 1.5;
    /* Long words, like a file name, wrap rather than overflow the alert. */
    overflow-wrap: anywhere;
  }
  .alert[data-type="success"] {
    --alert--icon--color: var(--color--success-text);
  }
  .alert[data-type="warning"] {
    --alert--icon--color: var(--color--warning-text);
  }
  .alert[data-type="error"] {
    --alert--icon--color: var(--color--error-text);
  }
  /* Only an app that moves focus to it, like to an error summary, shows this. */
  .alert:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }

  .alert > [data-slot="icon"] {
    width: var(--alert--icon--size);
    height: var(--alert--icon--size);
    margin-inline-end: var(--alert--gap);
    /* Centered on the first line of text. */
    margin-block: calc((1.3125rem - var(--alert--icon--size)) / 2);
    color: var(--alert--icon--color);
  }
  .alert > [data-slot="content"] {
    grid-column: 2;
  }
  /* Said, not shown: the icon shows the type. */
  .alert > [data-slot="content"] > [data-slot="type"] {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .alert > [data-slot="content"] > [data-slot="heading"] {
    margin: 0;
    color: inherit;
    font-size: inherit;
    font-weight: 600;
    line-height: inherit;
  }
  .alert > [data-slot="actions"] {
    grid-row: 2;
    grid-column: 2 / -1;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    margin-block-start: var(--alert--gap);
  }
  /* 24 × 24px, the smallest target WCAG 2.5.8 allows, centered on the first line of text. */
  .alert > [data-slot="close"] {
    grid-row: 1;
    grid-column: 3;
    margin-block: -0.09375rem;
    margin-inline-start: var(--alert--gap);
  }

  /* With more contrast, the border is drawn in the text color at full strength. */
  @media (prefers-contrast: more) {
    .alert {
      --alert--border-color: currentColor;
    }
  }

  /* Forced colors drop the background, so the border, in the theme's text color, sets the
     alert apart, and the icon takes the theme's text color too. */
  @media (forced-colors: active) {
    .alert {
      border-color: CanvasText;
    }
    .alert > [data-slot="icon"] {
      color: CanvasText;
    }
    .alert:focus-visible {
      outline-color: Highlight;
    }
  }
}
</style>
