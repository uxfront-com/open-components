<script setup lang="ts">
import Dialog from "../dialog/Dialog.vue";
import type { DialogCloseReason, DialogProps } from "../dialog/Dialog.vue";

/** The Dialog's props, with an edge and without a role, since a confirmation is a Dialog. */
export interface DrawerProps extends Omit<DialogProps, "role"> {
  /** The edge of the screen it's on, and slides in from. `start` and `end` follow the reading direction. */
  side?: "start" | "end" | "top" | "bottom";
}

// The attributes go on the Dialog by hand, so that `role`, which is a prop of the Dialog's,
// can't turn a Drawer into an alert dialog with no close button.
defineOptions({ inheritAttrs: false });

// `size` and `closeLabel` have no defaults here, so they get the Dialog's: "md" and "Close".
const { open = false, id, title, description, side = "end", size, closeLabel } = defineProps<DrawerProps>();

const emit = defineEmits<{
  /**
   * People asked to close the drawer, and why. `value` is the value of the button that
   * submitted a `<form method="dialog">` inside it, and empty for any other reason.
   */
  close: [reason: DialogCloseReason, value: string];
}>();

defineSlots<{
  /** The content, like a set of filters or a form, which scrolls when it doesn't fit. */
  default?: () => unknown;
  /** The Buttons at the end, like Clear and Show results, in the order people read them. */
  actions?: () => unknown;
}>();
</script>

<!-- The Dialog does all of the behavior: focus, Escape, the backdrop and what's on top. -->
<template>
  <Dialog
    v-bind="$attrs"
    :id="id"
    class="drawer"
    role="dialog"
    :open="open"
    :title="title"
    :description="description"
    :size="size"
    :close-label="closeLabel"
    :data-side="side"
    @close="(reason, value) => emit('close', reason, value)"
  >
    <template v-if="$slots.default" #default><slot /></template>
    <template v-if="$slots.actions" #actions><slot name="actions" /></template>
  </Dialog>
</template>

<style scoped>
/* The same layer order as Tailwind CSS, and as the Dialog. */
@layer theme, base, components, utilities;

/* Every selector has `.dialog.drawer[data-side]` in it, so it wins over the Dialog's own
   styles in the same layer, whichever of the two loads first. */
@layer components {
  .dialog.drawer[data-side] {
    /* How wide it is at `start` and `end`: the Dialog's width for its size, or the whole of a narrower screen. */
    --drawer--width: min(var(--dialog--width), 100%);
    /* Where it waits while it's closed, just outside its edge. */
    --drawer--closed--inset: calc(-1 * var(--drawer--width));
    /* What a phone's notch, rounded corners and home indicator cover. It's 0 everywhere else. */
    --drawer--safe-area--top: env(safe-area-inset-top, 0px);
    --drawer--safe-area--bottom: env(safe-area-inset-bottom, 0px);
    --drawer--safe-area--left: env(safe-area-inset-left, 0px);
    --drawer--safe-area--right: env(safe-area-inset-right, 0px);
    /* The close button sits this far into the padding, so what's covered ends before it. */
    --drawer--safe-area--gap: 0.5rem;

    /* Said here too, since the browser and the Dialog only say these while it's open,
       and it keeps its layout as it slides out. */
    position: fixed;
    flex-direction: column;
    gap: var(--dialog--gap);

    margin: 0;
    border-width: 0;
    border-radius: 0;
    padding-block:
      max(var(--dialog--padding), var(--drawer--safe-area--top) + var(--drawer--safe-area--gap))
      max(var(--dialog--padding), var(--drawer--safe-area--bottom) + var(--drawer--safe-area--gap));
  }

  /* The panel's border is only on the side that faces the page. */
  .dialog.drawer:is([data-side="start"], [data-side="end"]) {
    /* `env()` has no logical form, and only one side of a phone has the notch, so both
       directions clear the larger one. The side that faces the page only needs it when
       the panel nearly fills the screen. */
    --drawer--safe-area--inline: calc(max(var(--drawer--safe-area--left), var(--drawer--safe-area--right)) + var(--drawer--safe-area--gap));
    --drawer--edge--padding: max(var(--dialog--padding), var(--drawer--safe-area--inline));
    --drawer--page--padding: max(var(--dialog--padding), var(--drawer--safe-area--inline) - (100% - var(--drawer--width)));

    width: var(--drawer--width);
    height: 100dvh;
    max-height: none;
    inset-block: 0 auto;
  }
  .dialog.drawer[data-side="start"] {
    inset-inline: var(--drawer--closed--inset) auto;
    border-inline-end-width: 1px;
    padding-inline: var(--drawer--edge--padding) var(--drawer--page--padding);
  }
  .dialog.drawer[data-side="end"] {
    inset-inline: auto var(--drawer--closed--inset);
    border-inline-start-width: 1px;
    padding-inline: var(--drawer--page--padding) var(--drawer--edge--padding);
  }
  /* These move a logical inset, which mirrors on its own. `translate` has no logical form, and
     some builds turn `:dir(rtl)` into a list of languages, which misses a page that only sets `dir`. */
  .dialog.drawer[data-side="start"][open] {
    inset-inline-start: 0;
  }
  .dialog.drawer[data-side="end"][open] {
    inset-inline-end: 0;
  }

  .dialog.drawer:is([data-side="top"], [data-side="bottom"]) {
    width: 100%;
    inset-inline: 0;
    padding-right: max(var(--dialog--padding), var(--drawer--safe-area--right) + var(--drawer--safe-area--gap));
    padding-left: max(var(--dialog--padding), var(--drawer--safe-area--left) + var(--drawer--safe-area--gap));
  }
  /* As tall as its content, up to the screen less what's covered at the opposite edge. */
  .dialog.drawer[data-side="top"] {
    inset-block: 0 auto;
    max-height: calc(100dvh - var(--drawer--safe-area--bottom));
    border-bottom-width: 1px;
    padding-bottom: var(--dialog--padding);
    translate: 0 -100%;
  }
  .dialog.drawer[data-side="bottom"] {
    inset-block: auto 0;
    max-height: calc(100dvh - var(--drawer--safe-area--top));
    border-top-width: 1px;
    padding-top: var(--dialog--padding);
    translate: 0 100%;
  }
  .dialog.drawer[data-side][open] {
    translate: 0 0;
  }

  /* It slides in, and out where the browser can keep it on top meanwhile, unless people have
     asked for less motion. It never waits for the slide: focus and the page are back at once. */
  @media (prefers-reduced-motion: no-preference) {
    .dialog.drawer[data-side] {
      transition-property: translate, inset-inline-start, inset-inline-end, display, overlay;
      transition-duration: 200ms;
      transition-timing-function: ease-out;
      transition-behavior: allow-discrete;
    }
    .dialog.drawer[data-side]::backdrop {
      transition-property: opacity, display, overlay;
      transition-duration: 200ms;
      transition-timing-function: ease-out;
      transition-behavior: allow-discrete;
    }
    .dialog.drawer[data-side]:not([open])::backdrop {
      opacity: 0;
    }
    @starting-style {
      /* The Dialog's fade and growth. */
      .dialog.drawer[data-side][open] {
        opacity: 1;
        scale: none;
      }
      .dialog.drawer[data-side="start"][open] {
        inset-inline-start: var(--drawer--closed--inset);
      }
      .dialog.drawer[data-side="end"][open] {
        inset-inline-end: var(--drawer--closed--inset);
      }
      .dialog.drawer[data-side="top"][open] {
        translate: 0 -100%;
      }
      .dialog.drawer[data-side="bottom"][open] {
        translate: 0 100%;
      }
    }
  }
}
</style>
