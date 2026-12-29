<script setup lang="ts">
import { onMounted, useTemplateRef } from "vue";
import { announceOnMount } from "../button/announce";

export interface EmptyStateProps {
  /** Says what's missing, like "No projects yet". It isn't `title`, which is an HTML attribute that shows a tooltip. */
  heading: string;
  /** Makes `heading` a real heading, at the level that fits the page. Without it, it's a paragraph. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /**
   * Tells screen readers about an empty state that has just appeared, like after a search. Leave it
   * out when the page loads with it, when something else says it, and when you move focus to it.
   */
  announce?: "polite";
  /** `sm` fits a Card or a Table, `md` a panel and `lg` a page. */
  size?: "sm" | "md" | "lg";
}

const { heading, headingLevel, announce, size = "md" } = defineProps<EmptyStateProps>();

defineSlots<{
  /** Why it's empty, and what people can do about it. */
  default?: () => unknown;
  /** A picture or an icon. It's decoration, so everything it shows is in the words too. */
  media?: () => unknown;
  /** Buttons and links, like "Add project". The page moves focus when one of them fills the place. */
  actions?: () => unknown;
}>();

const content = useTemplateRef<HTMLElement>("content");

onMounted(() => {
  if (import.meta.env.DEV && !heading?.trim()) {
    console.warn("[EmptyState] has no heading: give it one, since it's what says why there's nothing here.", content.value);
  }
  // Said through the page's shared region, since NVDA and JAWS don't announce a `role="status"`
  // that arrives with its text already in it.
  const text = announce === "polite" && content.value ? sentences(content.value) : "";
  if (text) {
    announceOnMount(text);
  }
});

const INLINE = /^(inline|contents|ruby)/;
// A sentence's end, in the scripts that mark one, with any quote or bracket that closes after it.
const SENTENCE_END = /[.!?:…。！？：؟।]["'”’»)\]]*$/;

// Asked of each text's own parent, since something visible can be inside something that isn't.
const isVisible = (element: Element) => getComputedStyle(element).visibility === "visible";

/**
 * The heading and the text as someone would read them out, the same way the Alert does it.
 * `textContent` alone joins one block to the next, like "No projects matchCheck the spelling",
 * so each one ends as a sentence. It leaves out whatever screen readers don't read.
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
    if (display === "none" || element.getAttribute("aria-hidden") === "true") {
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
  <!-- No role here: one that's there when the page loads is plain content. -->
  <div class="empty-state" :data-size="size">
    <div v-if="$slots.media" data-slot="media" aria-hidden="true">
      <slot name="media" />
    </div>
    <div ref="content" data-slot="content">
      <!-- Focusable from a script only, so the page can move focus here once the last item goes. -->
      <component :is="headingLevel ? `h${headingLevel}` : 'p'" data-slot="heading" tabindex="-1">{{ heading }}</component>
      <div v-if="$slots.default" data-slot="body">
        <slot />
      </div>
    </div>
    <div v-if="$slots.actions" data-slot="actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The empty state's styles go in `components`,
   so a class of yours that sets its variables wins without any specificity tricks. */
@layer theme, base, components, utilities;

@layer components {
  .empty-state {
    --empty-state--padding: 2rem;
    --empty-state--gap: 1rem;
    --empty-state--max-width: 28rem;
    --empty-state--media--size: 3rem;
    /* Softer than the text, and still at least 3:1 against the page. */
    --empty-state--media--color: color-mix(in srgb, var(--color--neutral-text) 70%, transparent);
    --empty-state--heading--font-size: 1rem;

    display: flex;
    flex-direction: column;
    align-items: center;
    /* The space is only between parts, so one that's left out leaves no gap. */
    gap: var(--empty-state--gap);
    box-sizing: border-box;
    /* In a grid or a flex row, it can get narrower than its content, rather than overflow. */
    min-width: 0;
    margin: 0;
    padding: var(--empty-state--padding);
    color: var(--color--neutral-text);
    font-family: inherit;
    font-size: 0.875rem;
    line-height: 1.5;
    text-align: center;
    /* Long words, like a German compound or a search with no spaces, wrap rather than overflow. */
    overflow-wrap: anywhere;
  }
  .empty-state[data-size="sm"] {
    --empty-state--padding: 1rem;
    --empty-state--gap: 0.75rem;
    --empty-state--max-width: 20rem;
    --empty-state--media--size: 2rem;
    --empty-state--heading--font-size: 0.875rem;
  }
  .empty-state[data-size="lg"] {
    --empty-state--padding: 4rem 1.5rem;
    --empty-state--gap: 1.5rem;
    --empty-state--max-width: 36rem;
    --empty-state--media--size: 4.5rem;
    --empty-state--heading--font-size: 1.25rem;
    font-size: 1rem;
  }

  .empty-state > * {
    box-sizing: border-box;
    max-width: min(100%, var(--empty-state--max-width));
  }
  .empty-state > [data-slot="media"] {
    /* An icon in `currentColor` follows light, dark and forced colors through this. */
    color: var(--empty-state--media--color);
  }
  /* An icon has no size of its own. An image keeps its own, and shrinks to fit. */
  .empty-state > [data-slot="media"] > :slotted(svg) {
    display: block;
    width: var(--empty-state--media--size);
    height: var(--empty-state--media--size);
  }
  .empty-state > [data-slot="media"] > :slotted(img) {
    display: block;
    max-width: 100%;
    height: auto;
  }
  .empty-state > [data-slot="content"] > [data-slot="heading"] {
    margin: 0;
    color: inherit;
    font-size: var(--empty-state--heading--font-size);
    font-weight: 600;
    line-height: 1.375;
  }
  /* The page moves focus here once the last item goes. */
  .empty-state > [data-slot="content"] > [data-slot="heading"]:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }
  .empty-state > [data-slot="content"] > [data-slot="body"] {
    margin-block-start: 0.25rem;
  }
  .empty-state > [data-slot="actions"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
  }

  /* Forced colors replace the text's color, and an icon in `currentColor` takes the theme's too. */
  @media (forced-colors: active) {
    .empty-state > [data-slot="media"] {
      color: CanvasText;
    }
    .empty-state > [data-slot="content"] > [data-slot="heading"]:focus-visible {
      outline-color: Highlight;
    }
  }
}
</style>
