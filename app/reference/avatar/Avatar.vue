<script lang="ts">
/** Whether someone is around, in the words the status's name uses by default. */
const STATUS_LABELS = { online: "Online", away: "Away", busy: "Busy", offline: "Offline" } as const;

type AvatarStatus = keyof typeof STATUS_LABELS;

// A shape for each status, so nobody has to tell them apart by color: a disc, a crescent,
// a disc with a bar cut out and a ring. They fill a 16 × 16 box.
const STATUS_SHAPES: Record<AvatarStatus, string> = {
  online: "M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0Z",
  away: "M6 .25a8 8 0 1 0 9.75 9.75A7.5 7.5 0 0 1 6 .25Z",
  busy: "M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0ZM3.5 6.25h9v3.5h-9Z",
  offline: "M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0Zm0 3.75a4.25 4.25 0 1 1 0 8.5 4.25 4.25 0 0 1 0-8.5Z",
};
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from "vue";

export interface AvatarProps {
  /** The photo's address. The initials or the icon show until it loads, and when it can't. */
  src?: string;
  /** The same photo at other sizes, as on an `<img>`. */
  srcset?: string;
  /** How wide the photo shows, as on an `<img>`, to pick from `srcset`. */
  sizes?: string;
  /** When the photo loads, as on an `<img>`. Use `lazy` for avatars below the fold. */
  loading?: "eager" | "lazy";
  /** The whole avatar's name, like "Ada Lovelace". Leave it out when the name is in text right beside it. */
  alt?: string;
  /** Shown under the photo exactly as you give them, like "AL". Without them, an icon shows. */
  initials?: string;
  /** Draws a dot in the corner, and adds its word to the avatar's name. */
  status?: AvatarStatus;
  /** The status's word, for other languages. */
  statusLabel?: string;
  color?: "primary" | "light" | "dark" | "neutral";
  variant?: "solid" | "soft";
  /** A circle for a person, and a square for a team. */
  shape?: "circle" | "square";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
}

const {
  src,
  srcset,
  sizes,
  loading,
  alt = "",
  initials,
  status,
  statusLabel,
  color = "neutral",
  variant = "soft",
  shape = "circle",
  size = "md",
} = defineProps<AvatarProps>();

defineSlots<{
  /** Your own `<img>` or image component, in place of `src`. Give it an empty `alt`. */
  image?: () => unknown;
  /** Your own icon, shown when there are no initials. */
  icon?: () => unknown;
}>();

// One name for the whole picture: whose it is, then the status's word.
const name = computed(() =>
  [alt.trim(), status && (statusLabel || STATUS_LABELS[status])].filter(Boolean).join(", "),
);

const root = useTemplateRef<HTMLElement>("root");

// What became of the photo. Nothing until the script knows, and whenever there's no photo.
const image = ref<"loaded" | "failed">();

const photo = () => root.value?.querySelector<HTMLImageElement>(":scope > img");

// Reads a photo that finished before anyone was listening. An `<img>` with no address counts
// as finished too, and it has nothing to show.
function read() {
  const img = photo();
  if (!img?.complete) {
    image.value = undefined;
    return;
  }
  const addressed = img.hasAttribute("src") || img.hasAttribute("srcset");
  image.value = addressed && img.naturalWidth > 0 ? "loaded" : "failed";
}

function settle(event: Event) {
  if (event.target === photo()) {
    image.value = event.type === "load" ? "loaded" : "failed";
  }
}

let observer: MutationObserver | undefined;

onMounted(() => {
  // On a page from the server, the photo can load or fail before this script runs.
  read();
  // Taking a photo away fires neither `load` nor `error`, so watch the photo itself. That
  // covers an `image` slot that stops rendering one, or that takes its address away.
  observer = new MutationObserver(read);
  if (root.value) {
    observer.observe(root.value, { childList: true, subtree: true, attributeFilter: ["src", "srcset"] });
  }
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <!-- One image to assistive technologies, or nothing at all when nobody named it. `load` and
       `error` don't bubble, so the root listens for them on their way down to the photo. -->
  <span
    ref="root"
    class="avatar"
    :role="name ? 'img' : undefined"
    :aria-label="name || undefined"
    :aria-hidden="name ? undefined : 'true'"
    :data-color="color"
    :data-variant="variant"
    :data-shape="shape"
    :data-size="size"
    :data-status="status"
    :data-image="image"
    @load.capture="settle"
    @error.capture="settle"
  >
    <span v-if="initials" data-slot="initials">{{ initials }}</span>
    <span v-else data-slot="icon">
      <slot name="icon">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.4 0-8 2.4-8 5.5V21h16v-1.5c0-3.1-3.6-5.5-8-5.5Z" />
        </svg>
      </slot>
    </span>
    <!-- Its alt is empty, since the root has the name. -->
    <slot name="image">
      <img v-if="src" data-slot="image" alt="" :loading="loading" :sizes="sizes" :srcset="srcset" :src="src" />
    </slot>
    <span v-if="status" data-slot="status">
      <svg viewBox="0 0 16 16" fill="currentColor" fill-rule="evenodd" aria-hidden="true">
        <path :d="STATUS_SHAPES[status]" />
      </svg>
    </span>
  </span>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The avatar's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style outside a layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .avatar {
    /* In rem, so the box and the initials grow together with the text size. */
    --avatar--size: 2.5rem;
    --avatar--radius: 999px;
    --avatar--font-size: 0.875rem;
    --avatar--fill: var(--color--neutral);
    --avatar--background: var(--avatar--fill);
    --avatar--color: var(--color--neutral-contrast);
    --avatar--icon--size: 60%;
    --avatar--status--size: 0.75rem;
    --avatar--status--color: currentColor;
    /* The page's background, so the dot reads as cut out of the avatar. */
    --avatar--status--ring--color: Canvas;
    --avatar--status--ring--width: 2px;

    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    width: var(--avatar--size);
    height: var(--avatar--size);
    border-radius: var(--avatar--radius);
    background-color: var(--avatar--background);
    color: var(--avatar--color);
    font-size: var(--avatar--font-size);
    font-weight: 500;
    line-height: 1;
    /* Initials stay as the app gave them, even inside a heading in capitals. */
    text-transform: none;
    letter-spacing: normal;
    white-space: nowrap;
    vertical-align: middle;
    user-select: none;
  }

  /* Shapes and sizes */
  .avatar[data-shape="square"] {
    --avatar--radius: 0.375rem;
  }
  .avatar[data-size="xs"] {
    --avatar--size: 1.5rem;
    --avatar--font-size: 0.625rem;
    --avatar--status--size: 0.5rem;
  }
  .avatar[data-size="sm"] {
    --avatar--size: 2rem;
    --avatar--font-size: 0.75rem;
    --avatar--status--size: 0.625rem;
  }
  .avatar[data-size="lg"] {
    --avatar--size: 3rem;
    --avatar--font-size: 1rem;
    --avatar--status--size: 0.875rem;
  }
  .avatar[data-size="xl"] {
    --avatar--size: 4rem;
    --avatar--font-size: 1.25rem;
    --avatar--status--size: 1.125rem;
  }

  /* Colors. A soft one is opaque, so avatars can overlap. `light` and `dark` stay the same
     in both color schemes. */
  .avatar[data-variant="soft"] {
    --avatar--background: color-mix(in srgb, var(--avatar--fill) 12%, Canvas);
    --avatar--color: var(--color--neutral-text);
  }
  .avatar[data-color="primary"] {
    --avatar--fill: var(--color--primary);
    --avatar--color: var(--color--primary-contrast);
  }
  .avatar[data-color="primary"][data-variant="soft"] {
    --avatar--color: var(--color--primary-text);
  }
  .avatar[data-color="light"] {
    --avatar--background: oklch(100% 0 0);
    --avatar--color: oklch(21% 0.006 285.885);
  }
  .avatar[data-color="light"][data-variant="soft"] {
    --avatar--background: oklch(96.7% 0.001 286.375);
    --avatar--color: oklch(37% 0.013 285.805);
  }
  .avatar[data-color="dark"] {
    --avatar--background: oklch(21% 0.006 285.885);
    --avatar--color: oklch(100% 0 0);
  }
  .avatar[data-color="dark"][data-variant="soft"] {
    --avatar--background: oklch(27.4% 0.006 286.033);
    --avatar--color: oklch(87.1% 0.006 286.286);
  }

  /* What shows when there's no photo. */
  .avatar > [data-slot="icon"] {
    display: inline-flex;
    width: var(--avatar--icon--size);
    height: var(--avatar--icon--size);
  }
  .avatar > [data-slot="icon"] > svg,
  .avatar > [data-slot="icon"] > :slotted(svg) {
    width: 100%;
    height: 100%;
  }

  /* The photo covers the box. With a set width and height, Chrome draws its broken image icon
     on a photo that fails, even with an empty alt, so the size comes from the limits alone. */
  .avatar > img,
  .avatar > :slotted(img) {
    position: absolute;
    inset: 0;
    width: auto;
    height: auto;
    min-width: 100%;
    max-width: 100%;
    min-height: 100%;
    max-height: 100%;
    margin: 0;
    border-radius: inherit;
    object-fit: cover;
  }
  /* Firefox and Safari draw a frame on it whatever its size. `display: none` would hide the
     frame too, and a lazy photo that takes its place would never load. */
  .avatar[data-image="failed"] > img,
  .avatar[data-image="failed"] > :slotted(img) {
    visibility: hidden;
  }
  /* So they don't show through a photo with transparent parts, like a logo. */
  .avatar[data-image="loaded"] > :is([data-slot="initials"], [data-slot="icon"]) {
    visibility: hidden;
  }

  /* Beside a photo that's still loading, the initials wait a moment, so they don't flash
     before one that loads quickly. The animation is always there and only its delay changes,
     so they never wait again once they've shown. */
  .avatar > :is([data-slot="initials"], [data-slot="icon"]) {
    animation: avatar-wait 0s backwards;
  }
  .avatar:has(> img):not([data-image]) > :is([data-slot="initials"], [data-slot="icon"]) {
    animation-delay: 300ms;
  }
  @keyframes avatar-wait {
    from {
      visibility: hidden;
    }
  }

  /* Status. The padding is the ring, drawn outside the dot, which sits in the end corner. */
  .avatar > [data-slot="status"] {
    position: absolute;
    inset-block-end: calc(var(--avatar--status--ring--width) * -1);
    inset-inline-end: calc(var(--avatar--status--ring--width) * -1);
    display: flex;
    box-sizing: content-box;
    width: var(--avatar--status--size);
    height: var(--avatar--status--size);
    padding: var(--avatar--status--ring--width);
    border-radius: 999px;
    background-color: var(--avatar--status--ring--color);
    color: var(--avatar--status--color);
  }
  .avatar > [data-slot="status"] > svg {
    width: 100%;
    height: 100%;
  }
  .avatar[data-status="online"] {
    --avatar--status--color: var(--color--success);
  }
  /* The warning fill is too light to see on white, so this takes the shade for text. */
  .avatar[data-status="away"] {
    --avatar--status--color: var(--color--warning-text);
  }
  .avatar[data-status="busy"] {
    --avatar--status--color: var(--color--error);
  }
  .avatar[data-status="offline"] {
    --avatar--status--color: var(--color--neutral-text);
  }

  /* Forced colors mode drops the background, so a border marks the avatar's edge. The status's
     shape is an SVG in the text color, which the mode keeps. */
  @media (forced-colors: active) {
    .avatar {
      border: 1px solid CanvasText;
    }
  }
}
</style>
