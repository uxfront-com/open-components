<script lang="ts">
import type { InjectionKey } from "vue";

export interface ToolbarProps {
  /** Names the toolbar, like "Text formatting", for screen readers. Or point `ariaLabelledby` at visible text. */
  label?: string;
  /** The ID of the visible text that names the toolbar, in place of `label`. */
  ariaLabelledby?: string;
  /** Which way the tools run, and which arrow keys move between them: left and right, or up and down. */
  orientation?: "horizontal" | "vertical";
}

/** Which way the toolbar runs, for the separators in it. */
export const toolbarOrientationKey: InjectionKey<() => "horizontal" | "vertical"> = Symbol("Toolbar");
</script>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, provide, ref, useTemplateRef } from "vue";
import { connectToolbar, unsupported } from "./tools";

const { label, ariaLabelledby, orientation = "horizontal" } = defineProps<ToolbarProps>();

defineSlots<{
  /** The tools, as they are: buttons, links, checkboxes, toggle groups, selects, and the buttons that open menus and popovers. */
  default?: () => unknown;
}>();

provide(toolbarOrientationKey, () => orientation);

const root = useTemplateRef<HTMLDivElement>("root");
const hasKeys = ref(false);
let disconnect: (() => void) | undefined;

onMounted(() => {
  const el = root.value;
  if (!el) {
    return;
  }
  disconnect = connectToolbar(el);
  hasKeys.value = true;

  if (import.meta.env.DEV) {
    if (!el.getAttribute("aria-label")?.trim() && !el.hasAttribute("aria-labelledby")) {
      console.warn("[Toolbar] has no accessible name: give it a label that says what its tools are for, or ariaLabelledby.", el);
    }
    for (const control of unsupported(el)) {
      console.warn("[Toolbar] holds a control it doesn't support, which keeps its own keys and tab stop: put it beside the toolbar, or in a Popover.", control);
    }
  }
});

onBeforeUnmount(() => disconnect?.());
</script>

<template>
  <!-- The `toolbar` role promises arrow keys, and some screen readers hand those keys to the page
       inside one. So until the script runs it's a `group` with the same name, and every tool has
       a tab stop of its own. -->
  <div
    ref="root"
    class="toolbar"
    :role="hasKeys ? 'toolbar' : 'group'"
    :aria-label="ariaLabelledby ? undefined : label"
    :aria-labelledby="ariaLabelledby"
    :aria-orientation="hasKeys && orientation === 'vertical' ? 'vertical' : undefined"
    :data-orientation="orientation"
  >
    <slot />
  </div>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The toolbar's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style outside a layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .toolbar {
    /* Wide enough for a tool's focus ring, so it never runs under the next tool. */
    --toolbar--gap: 0.5rem;
    /* On the toolbar, so one class sets them for every separator in it. The color has 3:1 on the page. */
    --toolbar--separator--color: color-mix(in srgb, var(--color--neutral-text) 60%, transparent);
    --toolbar--separator--thickness: 1px;

    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--toolbar--gap);
    /* No `overflow`, which would cut the focus ring off at the edge. */
  }
  .toolbar[data-orientation="vertical"] {
    flex-flow: column nowrap;
    align-items: stretch;
    /* As wide as its widest tool. */
    width: fit-content;
    max-width: 100%;
  }
}
</style>
