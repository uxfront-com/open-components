---
title: Avatar
description: How to build an avatar that shows a person or a team, keeps its initials when the photo fails, and is named once for screen readers.
seo:
  title: "Accessible Avatar - Guidelines"
navigation:
  title: Overview
  category: Data display
---

Avatars help people recognize who's behind a comment, a message or an account, from a photo, their initials or an icon. They're small and they're everywhere, so what goes wrong in one goes wrong down the whole page.

Think of a broken image icon where a face should be, a screen reader that says "Ada Lovelace, A L, Ada Lovelace", or a green dot that's the only sign someone is online. And think of a name that doesn't have a first and a last word, which most initials code gets wrong.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/avatar/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How an avatar looks, from its photo and its initials to its colors, shapes, sizes, status dot and tokens.
:::

:::card{to="/docs/components/avatar/ux" icon="i-lucide-user" title="User Experience (UX)"}
How an avatar behaves for every person and setting, from its one name to what shows when the photo is slow, fails or goes away.
:::

:::card{to="/docs/components/avatar/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Avatar, with the props of an image, initials your app gives and a slot for an image of your own.
:::

:::card{to="/docs/components/avatar/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check an avatar, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on this page run on the Avatar from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can try them as you read.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for an Avatar with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/avatar/ax#deterministic).

Pick a color, a variant, a shape, a size or a status in the playground to see the avatar change. It starts with initials and no photo, so you can see the colors too. [Colors and variants](/docs/components/avatar/ui#colors-and-variants) shows them side by side. The photos in the other examples are drawings, and nobody's portrait.

::inkline-example{example="avatar/AvatarPlayground" title="Avatar playground" controls :height="420"}
::

| Aspect   | Avatar                                                                                       |
| -------- | -------------------------------------------------------------------------------------------- |
| Element  | `<span>`, with an `<img>` in it when there's a photo                                         |
| Role     | `img` when it has a name. Without one, it's hidden with `aria-hidden`                        |
| Name     | Its `alt`, then its status, like "Ada Lovelace, Away"                                        |
| Keyboard | None, since it can't be focused. A link or a button goes around it                           |
| States   | The photo is loading, loaded, failed or not there                                            |
| Status   | `online`, `away`, `busy` or `offline`, or none                                               |
| Parts    | The initials or an icon, the photo over them and the status                                  |
| Pattern  | None in the APG, since it's an image                                                         |
| WCAG 2.2 | 1.1.1, 1.4.1, 1.4.3, 1.4.4, 1.4.11, 2.4.4, 2.5.3, 2.5.8 and 4.1.2                            |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. An avatar meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Avatar, so they're the ones to check when you build or review one. **Usage** rules are met by the screens that use it, like giving an avatar on its own an `alt`. Check those when you review a screen.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and the rules that rest on it name the success criteria behind them. One comes from **HTML**, and one from **WAI-ARIA** too. The rest are our own **Open Components** rules, like never guessing someone's initials.

A rule that asks for more than its criterion says **beyond**, like a control around an avatar that's 24 by 24 pixels whatever space it has around it. One rule reads a criterion our own way, and its basis says that: `avatar/label-in-name` treats initials as a symbol.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/avatar/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/avatar/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/avatar/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/avatar/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves, and keep how its photo is sized. It reads the same theme tokens as the Button, so copy [`tokens.css`](/docs/components/button#reference-implementation) from the Button's reference implementation into your theme too.

The tests are in `Avatar.test.ts`, and each one is named after the rule it checks. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [Avatar.vue]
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
```
```ts [Avatar.test.ts]
import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Avatar from "./Avatar.vue";

const root = (container: Element) => container.querySelector<HTMLElement>(".avatar")!;
const photo = (container: Element) => container.querySelector("img")!;
const part = (container: Element, name: string) => container.querySelector(`[data-slot="${name}"]`);

// jsdom loads no images, so a test says what became of one.
function finished(naturalWidth: number) {
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(naturalWidth);
}

// The avatar hears about a photo that's taken away in a microtask, and renders in another.
const settled = () => new Promise<void>((resolve) => {
  setTimeout(resolve);
});

afterEach(() => vi.restoreAllMocks());

describe("Avatar", () => {
  it("avatar/one-name: is one image named by its alt, and its initials aren't read out", () => {
    const { container } = render(Avatar, { props: { src: "/ada.jpg", alt: "Ada Lovelace", initials: "AL" } });

    const avatar = screen.getByRole("img", { name: "Ada Lovelace" });
    expect(avatar).toBe(root(container));
    expect(avatar).not.toHaveAttribute("aria-hidden");
    // The photo has no name of its own, so nothing is said twice.
    expect(photo(container)).toHaveAttribute("alt", "");
    expect(avatar.querySelector("[role], [aria-label], [title]")).toBeNull();
  });

  it("avatar/hidden-by-default: is hidden with no alt and no status, or with a blank alt", () => {
    for (const alt of [undefined, "", "  "]) {
      const { container, unmount } = render(Avatar, { props: { src: "/ada.jpg", initials: "AL", alt } });

      expect(root(container)).toHaveAttribute("aria-hidden", "true");
      expect(root(container)).not.toHaveAttribute("role");
      expect(root(container)).not.toHaveAttribute("aria-label");
      expect(screen.queryByRole("img")).not.toBeInTheDocument();
      unmount();
    }
  });

  it.each([
    ["online", "Online"],
    ["away", "Away"],
    ["busy", "Busy"],
    ["offline", "Offline"],
  ] as const)("avatar/status-in-name: says %s in its name, with an alt and without one", (status, word) => {
    const { container, rerender } = render(Avatar, { props: { alt: "Ada Lovelace", initials: "AL", status } });

    expect(root(container)).toHaveAccessibleName(`Ada Lovelace, ${word}`);
    return rerender({ alt: undefined }).then(() => {
      expect(screen.getByRole("img", { name: word })).toBe(root(container));
    });
  });

  it("avatar/status-in-name: takes the status's word in another language", async () => {
    const { container, rerender } = render(Avatar, {
      props: { alt: "Ada Lovelace", status: "away", statusLabel: "Abwesend" },
    });

    expect(root(container)).toHaveAccessibleName("Ada Lovelace, Abwesend");
    // A label with no status names a dot that isn't there.
    await rerender({ status: undefined });
    expect(root(container)).toHaveAccessibleName("Ada Lovelace");
    // An empty label would leave the dot with no word.
    await rerender({ status: "away", statusLabel: "" });
    expect(root(container)).toHaveAccessibleName("Ada Lovelace, Away");
  });

  it("avatar/fallback-order: shows the photo over the initials, and the icon when there are none", async () => {
    const { container, rerender } = render(Avatar, { props: { src: "/ada.jpg", initials: "AL" } });

    // The photo comes after the initials, so it covers them.
    expect(part(container, "initials")!.nextElementSibling).toBe(photo(container));
    expect(part(container, "icon")).toBeNull();

    await rerender({ src: undefined });
    expect(container.querySelector("img")).toBeNull();
    expect(part(container, "initials")).toHaveTextContent("AL");

    await rerender({ initials: undefined });
    expect(part(container, "initials")).toBeNull();
    expect(part(container, "icon")!.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("avatar/fallback-order: takes an icon of your own, and prefers initials to it", async () => {
    const { container, rerender } = render(Avatar, { slots: { icon: () => h("svg", { class: "team" }) } });

    expect(part(container, "icon")!.innerHTML).toContain('class="team"');
    expect(container.querySelectorAll("svg")).toHaveLength(1);
    await rerender({ initials: "DS" });
    expect(container.querySelector("svg")).toBeNull();
  });

  it("avatar/no-broken-image: marks a photo that fails, and one that loads", async () => {
    const { container } = render(Avatar, { props: { src: "/ada.jpg", initials: "AL" } });

    expect(root(container)).not.toHaveAttribute("data-image");
    await fireEvent.error(photo(container));
    expect(root(container)).toHaveAttribute("data-image", "failed");
    expect(part(container, "initials")).toHaveTextContent("AL");
    // A new address can still load, so the photo stays in the page.
    await fireEvent.load(photo(container));
    expect(root(container)).toHaveAttribute("data-image", "loaded");
  });

  it("avatar/no-broken-image: marks a photo that failed before the script ran", async () => {
    finished(0);
    const { container } = render(Avatar, { props: { src: "/ada.jpg", initials: "AL" } });

    await nextTick();
    expect(root(container)).toHaveAttribute("data-image", "failed");
  });

  it("avatar/no-broken-image: marks a photo that loaded before the script ran", async () => {
    finished(80);
    const { container } = render(Avatar, { props: { src: "/ada.jpg", initials: "AL" } });

    await nextTick();
    expect(root(container)).toHaveAttribute("data-image", "loaded");
  });

  it("avatar/no-broken-image: ignores an image in the icon slot", async () => {
    const { container } = render(Avatar, { slots: { icon: () => h("img", { src: "/team.svg", alt: "" }) } });

    await fireEvent.error(photo(container));
    expect(root(container)).not.toHaveAttribute("data-image");
  });

  it("avatar/photo-removed: brings the initials back when src is taken away after it loaded", async () => {
    const { container, rerender } = render(Avatar, { props: { src: "/ada.jpg", initials: "AL" } });
    await fireEvent.load(photo(container));

    await rerender({ src: undefined });
    await settled();
    expect(root(container)).not.toHaveAttribute("data-image");
    expect(part(container, "initials")).toHaveTextContent("AL");

    await rerender({ src: "/ada-2.jpg" });
    await settled();
    expect(root(container)).not.toHaveAttribute("data-image");
    await fireEvent.load(photo(container));
    expect(root(container)).toHaveAttribute("data-image", "loaded");
  });

  it("avatar/photo-removed: brings the initials back when the image slot stops rendering its image", async () => {
    const shown = ref(true);
    const { container } = render(Avatar, {
      props: { initials: "AL" },
      slots: { image: () => (shown.value ? h("img", { src: "/ada.jpg", alt: "" }) : undefined) },
    });
    await fireEvent.load(photo(container));
    expect(root(container)).toHaveAttribute("data-image", "loaded");

    shown.value = false;
    await settled();
    expect(container.querySelector("img")).toBeNull();
    expect(root(container)).not.toHaveAttribute("data-image");
  });

  it("avatar/photo-removed: brings the initials back when your own image loses its address", async () => {
    const src = ref<string | undefined>("/ada.jpg");
    const { container } = render(Avatar, {
      props: { initials: "AL" },
      slots: { image: () => h("img", { src: src.value, alt: "" }) },
    });
    await fireEvent.load(photo(container));

    finished(80); // The browser still has the old photo when its address goes.
    src.value = undefined;
    await settled();
    expect(root(container)).toHaveAttribute("data-image", "failed");
  });

  it("avatar/initials-as-given: shows the initials as they are, and never guesses them", async () => {
    const { container, rerender } = render(Avatar, { props: { alt: "Ada Lovelace" } });
    expect(part(container, "initials")).toBeNull();

    for (const initials of ["ß", "de", "王芳", "+3"]) {
      await rerender({ initials });
      expect(part(container, "initials")!.textContent).toBe(initials);
    }
  });

  it("avatar/not-a-control: takes no focus, and a button around it is named by its alt", async () => {
    const user = userEvent.setup();
    const { unmount } = render(Avatar, { props: { alt: "Ada Lovelace", initials: "AL", status: "online" } });
    await user.tab();
    expect(document.body).toHaveFocus();
    unmount();

    render(() => h("button", { type: "button" }, h(Avatar, { alt: "Account, Ada Lovelace", initials: "AL" })));
    await user.tab();
    expect(screen.getByRole("button", { name: "Account, Ada Lovelace" })).toHaveFocus();
  });

  it("avatar/native-attributes: puts attributes, classes and listeners on the root", async () => {
    const onClick = vi.fn();
    const { container } = render(Avatar, {
      props: { initials: "AL" },
      attrs: { id: "ada", class: "brand", title: "Ada", lang: "en", onClick },
    });

    const avatar = container.firstElementChild!;
    expect(avatar).toHaveClass("avatar", "brand");
    expect(avatar).toHaveAttribute("id", "ada");
    expect(avatar).toHaveAttribute("title", "Ada");
    expect(avatar).toHaveAttribute("lang", "en");
    await userEvent.click(avatar);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("avatar/native-attributes: puts src, srcset, sizes and loading on the photo", () => {
    const { container } = render(Avatar, {
      props: { src: "/ada.jpg", srcset: "/ada-80.jpg 80w, /ada-160.jpg 160w", sizes: "2.5rem", loading: "lazy" },
    });

    expect(photo(container)).toHaveAttribute("src", "/ada.jpg");
    expect(photo(container)).toHaveAttribute("srcset", "/ada-80.jpg 80w, /ada-160.jpg 160w");
    expect(photo(container)).toHaveAttribute("sizes", "2.5rem");
    expect(photo(container)).toHaveAttribute("loading", "lazy");
  });

  it("avatar/own-image: takes an image of your own in the photo's place, and falls back the same way", async () => {
    const { container } = render(Avatar, {
      props: { src: "/unused.jpg", initials: "AL" },
      slots: { image: () => h("img", { srcset: "/ada-80.jpg 2x", alt: "", referrerpolicy: "no-referrer" }) },
    });

    expect(container.querySelectorAll("img")).toHaveLength(1);
    expect(photo(container).parentElement).toBe(root(container));
    expect(photo(container)).toHaveAttribute("referrerpolicy", "no-referrer");
    await fireEvent.error(photo(container));
    expect(root(container)).toHaveAttribute("data-image", "failed");
  });

  it("avatar/own-image: falls back when your own image failed before the script ran", async () => {
    finished(0);
    const { container } = render(Avatar, {
      props: { initials: "AL" },
      slots: { image: () => h("img", { srcset: "/ada-80.jpg 2x", alt: "" }) },
    });

    await nextTick();
    expect(root(container)).toHaveAttribute("data-image", "failed");
  });

  it("avatar/groupable: is one element with nothing around it", () => {
    const { container } = render(() => [h(Avatar, { initials: "AL" }), h(Avatar, { initials: "GH", status: "busy" })]);

    expect([...container.children].map((child) => child.className)).toEqual(["avatar", "avatar"]);
  });

  it("avatar/deterministic-dom: renders the same markup from the same props, on the server too", async () => {
    const props = { src: "/ada.jpg", alt: "Ada Lovelace", initials: "AL", status: "away" } as const;
    const { container } = render(Avatar, { props });
    const first = container.innerHTML;
    const second = render(Avatar, { props }).container.innerHTML;

    expect(second).toBe(first);
    // Vue's comments aren't part of the markup.
    const parse = (html: string) => {
      const template = document.createElement("template");
      template.innerHTML = html.replaceAll(/<!--[^]*?-->/g, "");
      return template.content;
    };
    const server = parse(await renderToString(createSSRApp(() => h(Avatar, props))));
    expect(server.isEqualNode(parse(first))).toBe(true);
    // Its parts, in their order, and only the ones it was given.
    const parts = [...root(container).children].map((child) => child.getAttribute("data-slot"));
    expect(parts).toEqual(["initials", "image", "status"]);
    const bare = render(Avatar).container;
    expect([...root(bare).children].map((child) => child.getAttribute("data-slot"))).toEqual(["icon"]);
  });

  it("avatar/data-attributes: marks its parts, its status and its look on the root", async () => {
    const { container, rerender } = render(Avatar, { props: { initials: "AL" } });

    const look = { "data-color": "neutral", "data-variant": "soft", "data-shape": "circle", "data-size": "md" };
    for (const [attribute, value] of Object.entries(look)) {
      expect(root(container)).toHaveAttribute(attribute, value);
    }
    expect(root(container)).not.toHaveAttribute("data-status");
    expect(root(container)).not.toHaveAttribute("data-image");
    expect(part(container, "status")).toBeNull();

    await rerender({ status: "busy", src: "/ada.jpg", size: "xl", shape: "square" });
    expect(root(container)).toHaveAttribute("data-status", "busy");
    expect(root(container)).toHaveAttribute("data-size", "xl");
    expect(root(container)).toHaveAttribute("data-shape", "square");
    expect(part(container, "status")!.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(part(container, "image")).toBe(photo(container));
  });
});
```
:::
::

## Sources

- [WAI-ARIA 1.2: img](https://www.w3.org/TR/wai-aria-1.2/#img), for one role and one name on a picture made of several parts
- [HTML Standard: embedded content](https://html.spec.whatwg.org/multipage/embedded-content.html), for `src`, `srcset`, `sizes`, `loading` and an image with an empty `alt`
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 1.1.1: Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html), for the avatar's name and for hiding one that repeats the text beside it
- [Understanding SC 1.4.1: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), for a shape per status and for colors that only decorate
- [Understanding SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [SC 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the initials, the icon and the status
- [Understanding SC 1.4.4: Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), for a box that grows with its initials
- [Understanding SC 2.4.4: Link Purpose (In Context)](https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html) and [SC 4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), for naming a link or a button around an avatar
- [Understanding SC 2.5.3: Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html), for text used as a symbol, like a "B" for bold
- [Understanding SC 2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), for 24 × 24px targets and rounded corners
- [W3C: Decorative images](https://www.w3.org/WAI/tutorials/images/decorative/) and [Functional images](https://www.w3.org/WAI/tutorials/images/functional/), for an avatar beside a name and one inside a control
- [W3C: Personal names around the world](https://www.w3.org/International/questions/qa-personal-names), for why no rule finds everyone's initials
- [CSS Color Adjustment: forced colors mode](https://www.w3.org/TR/css-color-adjust-1/), for what happens to backgrounds, shadows and gradients
- [MDN: HTMLImageElement.complete](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/complete), for finding a photo that failed before the script ran
- [MDN: text-transform](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-transform), for what capitals do to "ß" and to the Turkish `i`
- [web.dev: Browser-level image lazy loading](https://web.dev/articles/browser-level-image-lazy-loading), for which photos to load lazily
- [Primer: Avatar](https://primer.style/product/components/avatar/) and [Atlassian: Avatar](https://atlassian.design/components/avatar/usage), for an empty name beside a visible one, circles for people and squares for teams
- [Fluent UI: Avatar's source](https://github.com/microsoft/fluentui/tree/master/packages/react-components/react-avatar/library/src), for the `img` role on the root and the scripts its initials leave out
- [Radix Primitives: Avatar](https://www.radix-ui.com/primitives/docs/components/avatar), for waiting before the fallback shows
- [Nuxt UI: Avatar](https://ui.nuxt.com/docs/components/avatar), for taking an image's own attributes as props
