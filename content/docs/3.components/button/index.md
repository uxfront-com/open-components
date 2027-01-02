---
title: Button
description: How to build a button that looks right, works for everyone, feels familiar to every developer and can be checked by your agents.
seo:
  title: "Accessible Button - Guidelines"
navigation:
  title: Overview
  category: Actions
---

Buttons let people act on what's in front of them, whether that's saving a form, sending a message, opening a dialog or deleting a file. They're the most common interactive component in any interface, and also the one we most often get wrong. Think of a `<div>` that you can't reach with the keyboard, a form that gets sent twice, or a spinner that throws your focus back to the top of the page.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/button/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a button looks, from its parts, variants and colors to its sizes, icons, states and tokens.
:::

:::card{to="/docs/components/button/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a button behaves for every person, input and setting, so it's accessible, predictable, clear in every state and adaptive.
:::

:::card{to="/docs/components/button/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Button, with one consistent, typed API that composes with links, routers and other components.
:::

:::card{to="/docs/components/button/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a button, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on this page run on the Button from [Inkline](https://inkline.io), a UI library built to follow this standard, in the framework you pick. You can try things out as you read.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Button with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/button/ax#deterministic).

::inkline-example{example="button/ButtonPlayground" title="Button playground" controls :height="691"}
::

| Aspect   | Button                                                                                       |
| -------- | -------------------------------------------------------------------------------------------- |
| Element  | `<button type="button">`, or `<a href>` when it takes you somewhere                          |
| Role     | `button`, or `link` when it has an `href`                                                    |
| Name     | Its label, which stays in the page as hidden text when the button is icon-only               |
| Keyboard | `Enter` and `Space` activate it, while links only respond to `Enter`                         |
| States   | Hover, active, focus, disabled, loading, pressed and expanded                                |
| Variants | `solid`, `outline`, `soft`, `subtle`, `ghost` and `link`                                     |
| Colors  | `primary`, `secondary`, `neutral`, `success`, `info`, `warning` and `error`                  |
| Sizes    | `xs`, `sm`, `md`, `lg` and `xl`                                                              |
| Pattern  | [WAI-ARIA APG Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/)                      |
| WCAG 2.2 | 1.4.3, 1.4.11, 2.1.1, 2.4.7, 2.5.2, 2.5.3, 2.5.8, 4.1.2 and 4.1.3, among others              |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A button meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Button, so they're the ones to check when you build or review one. **Usage** rules are met by the screens that use it, like keeping one primary action per view, so they're the ones to check when you review a screen. **Both** rules need the two to work together, like naming an icon-only button: the Button keeps its label as hidden text, as long as you give it one.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and about half the rules rest on it and name the success criteria behind them. A few come from **HTML**, **WAI-ARIA** or the **APG**. The rest are our own **Open Components** rules, like never changing a button's size between states.

Where a rule goes further than WCAG asks at level AA, its basis says so. Some come from level **AAA**, like the 44 × 44px hit area on touch screens. A rule that asks for more than its criterion says **beyond**, like the underline on `link` buttons. WCAG would let you swap that underline for a 3:1 contrast with the text around it.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/button/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/button/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/button/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/button/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page, and draws its link example. You can copy it into your design system and change how it looks. Keep how it behaves.

It shows the [Spinner](/docs/components/spinner#reference-implementation) while it's loading, so copy that too. Every component that announces something to screen readers shares `announce.ts`, so you only need one copy of it. `tokens.css` goes in your theme.

The tests are in `Button.test.ts`, and `announce.test.ts` for the announcer. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [Button.vue]
<script setup lang="ts">
import { computed, onMounted, useTemplateRef, watch } from "vue";
import Spinner from "../spinner/Spinner.vue";
import { announce, prepareAnnouncer } from "./announce";

export interface ButtonProps {
  /** How much attention the button asks for. */
  variant?: "solid" | "outline" | "soft" | "subtle" | "ghost" | "link";
  /** What the action means. */
  color?: "primary" | "secondary" | "neutral" | "success" | "info" | "warning" | "error";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** The label, when it's plain text. The default slot takes precedence. */
  label?: string;
  /** Shows only the leading icon. The label is hidden, but it still names the button. */
  iconOnly?: boolean;
  /** "button" by default, so the button never submits a form by accident. */
  type?: "button" | "submit" | "reset";
  /** Renders a link (`<a href>`) that looks like a button, for navigation. */
  href?: string;
  disabled?: boolean;
  /** Keeps the disabled button in the tab order, so people can find it and learn why. */
  focusableWhenDisabled?: boolean;
  /** Blocks activation and shows a spinner, keeping the button's focus and size. */
  loading?: boolean;
  /** Announced to screen readers when loading starts. */
  loadingLabel?: string;
}

const {
  variant = "solid",
  color = "neutral",
  size = "md",
  label,
  iconOnly = false,
  type = "button",
  href,
  disabled = false,
  focusableWhenDisabled = false,
  loading = false,
  loadingLabel = "Loading",
} = defineProps<ButtonProps>();

const emit = defineEmits<{
  /** Not emitted while the button is disabled or loading. */
  click: [event: MouseEvent];
}>();

defineSlots<{
  /** The label. */
  default?: () => unknown;
  /** An icon before the label, which is also the icon of an icon-only button. */
  leading?: () => unknown;
  /** An icon after the label. */
  trailing?: () => unknown;
}>();

// The button can't be activated while it's disabled or loading.
const inactive = computed(() => disabled || loading);
// A loading button was just pressed, so it keeps its focus, which native
// `disabled` would drop. Links can't be natively disabled at all.
const focusable = computed(() => loading || focusableWhenDisabled);
const nativeDisabled = computed(() => disabled && !focusable.value && !href);

function onClick(event: MouseEvent) {
  if (inactive.value) {
    // aria-disabled doesn't stop activation on its own, so cancel the form
    // submission or navigation, and keep the click from reaching other listeners.
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }
  emit("click", event);
}

watch(
  () => loading,
  (isLoading) => {
    if (isLoading) {
      announce(loadingLabel);
    }
  },
);

const root = useTemplateRef<HTMLElement>("root");

onMounted(() => {
  prepareAnnouncer();

  if (import.meta.env.DEV) {
    const el = root.value;
    const named = el?.textContent?.trim() || el?.hasAttribute("aria-label") || el?.hasAttribute("aria-labelledby");
    if (el && !named) {
      console.warn("[Button] has no accessible name: give it a label, even when icon-only.", el);
    }
  }
});
</script>

<template>
  <component
    :is="href ? 'a' : 'button'"
    ref="root"
    class="button"
    :type="href ? undefined : type"
    :href="href && !inactive ? href : undefined"
    :role="href && inactive ? 'link' : undefined"
    :tabindex="href && inactive && focusable ? 0 : undefined"
    :disabled="nativeDisabled"
    :aria-disabled="(inactive && !nativeDisabled) || undefined"
    :data-variant="variant"
    :data-color="color"
    :data-size="size"
    :data-icon-only="iconOnly ? '' : undefined"
    :data-loading="loading ? '' : undefined"
    @click="onClick"
  >
    <span v-if="$slots.leading" data-slot="leading" aria-hidden="true">
      <slot name="leading" />
    </span>
    <span v-if="$slots.default || label" data-slot="label">
      <slot>{{ label }}</slot>
    </span>
    <span v-if="$slots.trailing && !iconOnly" data-slot="trailing" aria-hidden="true">
      <slot name="trailing" />
    </span>
    <Spinner v-if="loading" data-slot="spinner" />
  </component>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The button's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style outside a layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .button {
    /* Set per size. */
    --button--height: 2.25rem;
    --button--padding: 1rem;
    --button--gap: 0.5rem;
    --button--font-size: 0.875rem;
    --button--icon--size: 1rem;
    --button--radius: 0.5rem;
    /* Set per color, from the theme tokens. */
    --button--fill: var(--color--neutral);
    --button--fill-contrast: var(--color--neutral-contrast);
    --button--text: var(--color--neutral-text);
    /* The state layer lays the label's color over the background (8% on hover, 12% when pressed). */
    --button--state: 0%;

    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--button--gap);
    box-sizing: border-box;
    /* A min-height rather than a height, so the button grows with larger text and wrapped labels. */
    min-height: var(--button--height);
    min-width: var(--button--height);
    padding: 0.125rem var(--button--padding);
    margin: 0;
    /* Transparent, until forced colors mode draws it as the button's outline. */
    border: 1px solid transparent;
    border-radius: var(--button--radius);
    background-color: transparent;
    background-image: linear-gradient(
      color-mix(in srgb, currentColor var(--button--state), transparent) 0 0
    );
    font-family: inherit;
    font-size: var(--button--font-size);
    font-weight: 500;
    line-height: 1.25;
    text-align: center;
    text-decoration: none;
    vertical-align: middle;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }

  /* Sizes */
  .button[data-size="xs"] {
    --button--height: 1.5rem;
    --button--padding: 0.5rem;
    --button--gap: 0.25rem;
    --button--font-size: 0.75rem;
    --button--icon--size: 0.875rem;
    --button--radius: 0.375rem;
  }
  .button[data-size="sm"] {
    --button--height: 2rem;
    --button--padding: 0.75rem;
    --button--radius: 0.375rem;
  }
  .button[data-size="lg"] {
    --button--height: 2.5rem;
    --button--padding: 1.25rem;
    --button--font-size: 1rem;
    --button--icon--size: 1.25rem;
  }
  .button[data-size="xl"] {
    --button--height: 3rem;
    --button--padding: 1.5rem;
    --button--font-size: 1rem;
    --button--icon--size: 1.25rem;
    --button--radius: 0.75rem;
  }

  /* Colors */
  .button[data-color="primary"] {
    --button--fill: var(--color--primary);
    --button--fill-contrast: var(--color--primary-contrast);
    --button--text: var(--color--primary-text);
  }
  .button[data-color="secondary"] {
    --button--fill: var(--color--secondary);
    --button--fill-contrast: var(--color--secondary-contrast);
    --button--text: var(--color--secondary-text);
  }
  .button[data-color="success"] {
    --button--fill: var(--color--success);
    --button--fill-contrast: var(--color--success-contrast);
    --button--text: var(--color--success-text);
  }
  .button[data-color="info"] {
    --button--fill: var(--color--info);
    --button--fill-contrast: var(--color--info-contrast);
    --button--text: var(--color--info-text);
  }
  .button[data-color="warning"] {
    --button--fill: var(--color--warning);
    --button--fill-contrast: var(--color--warning-contrast);
    --button--text: var(--color--warning-text);
  }
  .button[data-color="error"] {
    --button--fill: var(--color--error);
    --button--fill-contrast: var(--color--error-contrast);
    --button--text: var(--color--error-text);
  }

  /* Variants, from the most emphasis to the least */
  .button[data-variant="solid"] {
    background-color: var(--button--fill);
    color: var(--button--fill-contrast);
  }
  .button[data-variant="outline"] {
    border-color: color-mix(in srgb, currentColor 40%, transparent);
    color: var(--button--text);
  }
  .button[data-variant="soft"],
  .button[data-variant="subtle"] {
    background-color: color-mix(in srgb, var(--button--fill) 12%, transparent);
    color: var(--button--text);
  }
  .button[data-variant="subtle"] {
    border-color: color-mix(in srgb, currentColor 25%, transparent);
  }
  .button[data-variant="ghost"] {
    color: var(--button--text);
  }
  .button[data-variant="link"] {
    min-width: 0;
    padding-inline: 0;
    background-image: none;
    color: var(--button--text);
    /* Underlined at rest, so it doesn't rely on color alone to stand out from the text around it. */
    text-decoration-line: underline;
    text-underline-offset: 0.25em;
  }

  /* States. Each one reads the attribute that exposes it, so what people see and
     what assistive technologies report can't drift apart. */
  @media (hover: hover) {
    .button:hover {
      --button--state: 8%;
    }
    .button[data-variant="link"]:hover:not(:disabled, [aria-disabled="true"]) {
      text-decoration-thickness: 2px;
    }
  }
  .button:active,
  .button[aria-pressed="true"],
  .button[aria-expanded="true"] {
    --button--state: 12%;
  }
  .button:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }
  .button:disabled,
  .button[aria-disabled="true"] {
    --button--state: 0%;
    cursor: not-allowed;
  }
  .button:disabled:not([data-loading]),
  .button[aria-disabled="true"]:not([data-loading]) {
    opacity: 0.5;
  }
  .button[data-loading] {
    cursor: progress;
  }

  /* Parts */
  [data-slot="leading"],
  [data-slot="trailing"] {
    display: inline-flex;
    flex-shrink: 0;
    width: var(--button--icon--size);
    height: var(--button--icon--size);
  }
  [data-slot="leading"] > :slotted(*),
  [data-slot="trailing"] > :slotted(*) {
    width: 100%;
    height: 100%;
  }
  .button[data-icon-only] {
    padding-inline: 0;
  }

  /* While loading, the spinner covers the content, which stays in place so the
     size doesn't change, and in the accessibility tree so the name doesn't either. */
  .button[data-loading] > :not([data-slot="spinner"]) {
    opacity: 0;
  }
  /* The Spinner turns, and pulses with reduced motion, while the Button places and
     sizes it. `.button >` outranks the Spinner's own `.spinner`, whichever loads first. */
  .button > [data-slot="spinner"] {
    --spinner--size: var(--button--icon--size);

    position: absolute;
    inset: 0;
    margin: auto;
  }

  /* When the button is icon-only, the label is visually hidden, but it still names the button. */
  .button[data-icon-only] > [data-slot="label"] {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* On touch screens, every size gets a hit area of at least 44 × 44px. */
  @media (any-pointer: coarse) {
    .button::before {
      content: "";
      position: absolute;
      top: 50%;
      left: 50%;
      width: max(100%, 2.75rem);
      height: max(100%, 2.75rem);
      translate: -50% -50%;
    }
  }

  /* With more contrast, borders are drawn in the label's color at full strength. */
  @media (prefers-contrast: more) {
    .button[data-variant="outline"],
    .button[data-variant="subtle"] {
      border-color: currentColor;
    }
  }

  /* Forced colors mode drops backgrounds and gradients, so mark states with system colors. */
  @media (forced-colors: active) {
    .button:focus-visible {
      outline-color: Highlight;
    }
    .button[aria-pressed="true"],
    .button[aria-expanded="true"] {
      /* We set a system color pair ourselves, so opt out, or the browser puts a
         Canvas backplate behind the label. */
      forced-color-adjust: none;
      background-color: Highlight;
      color: HighlightText;
    }
    .button:disabled,
    .button[aria-disabled="true"] {
      border-color: GrayText;
      color: GrayText;
      opacity: 1;
    }
    .button[data-variant="link"] {
      padding-inline: 0.25rem;
    }
  }
}
</style>
```
```ts [announce.ts]
import { topModal } from "../dialog/modal";

/**
 * Announces a message to screen reader users through one polite live region,
 * shared by every component on the page.
 *
 * Screen readers only announce changes to a live region that's already in the
 * page, so components prepare it when they mount, long before anything is
 * announced. Each message is a new node, so repeating a message announces it again.
 *
 * While a modal Dialog is open, the rest of the page is inert, and screen readers
 * don't hear a region outside it. So the region goes inside the Dialog on top, which
 * prepares its own as it opens, and the page's comes back into use once it closes.
 */
const regions = new WeakMap<Element, HTMLElement>();
// When each region went into the page.
const addedAt = new WeakMap<HTMLElement, number>();
// The messages held for a region that's still new, in order.
const waiting = new WeakMap<HTMLElement, Array<string>>();

// A region made in the same task as its first message isn't heard by NVDA or JAWS, and
// Safari needs about this long to notice a new one, so a message for a new region waits.
const NEW_REGION_DELAY = 100;
// How long a message stays in the region, long enough for the slowest screen reader to read it.
const MESSAGE_LIFETIME = 5000;

export function prepareAnnouncer(): HTMLElement {
  const container = topModal() ?? document.body;
  const existing = regions.get(container);
  if (existing?.isConnected) {
    return existing;
  }
  const region = document.createElement("div");
  region.setAttribute("role", "status");
  // `status` is atomic, so a screen reader would read every message still in the region
  // again with each new one. Only the new node is read with this.
  region.setAttribute("aria-atomic", "false");
  // Visually hidden, but not with display: none, which would take it out of the accessibility tree.
  region.style.cssText =
    "position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
  container.append(region);
  regions.set(container, region);
  addedAt.set(region, performance.now());
  return region;
}

export function announce(message: string) {
  const prepared = regions.get(topModal() ?? document.body)?.isConnected;
  say(message, prepareAnnouncer(), prepared ? 0 : NEW_REGION_DELAY);
}

/**
 * Announces a message that shows as its component mounts, like an Alert's. A Button in it,
 * or beside it, may have prepared the region in the same task, so this waits until the
 * region is old enough to be heard, whoever added it.
 */
export function announceOnMount(message: string) {
  const region = prepareAnnouncer();
  const age = performance.now() - (addedAt.get(region) ?? 0);
  say(message, region, Math.max(0, NEW_REGION_DELAY - age));
}

function say(message: string, region: HTMLElement, wait: number) {
  const held = waiting.get(region);
  if (held) {
    // Another message is already waiting for this region, so this one goes after it.
    held.push(message);
  } else if (wait) {
    const messages = [message];
    waiting.set(region, messages);
    setTimeout(() => {
      waiting.delete(region);
      messages.forEach((text) => add(text, region));
    }, wait);
  } else {
    add(message, region);
  }
}

function add(message: string, region: HTMLElement) {
  const node = document.createElement("div");
  node.textContent = message;
  region.append(node);
  setTimeout(() => node.remove(), MESSAGE_LIFETIME);
}
```
```ts [announce.test.ts]
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { announce, announceOnMount, prepareAnnouncer } from "./announce";

const region = () => document.querySelector<HTMLElement>('[role="status"]')!;
const messages = () => [...region().children].map((node) => node.textContent);

beforeEach(() => {
  region()?.remove();
  vi.useFakeTimers();
  // The clock starts at 0, where every region looks new. A page has been open for a while.
  vi.advanceTimersByTime(10_000);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("announce", () => {
  it("makes every message wait for a region it just added, and says them in order", () => {
    announce("Payment received");
    announce("Your plan is active");
    vi.advanceTimersByTime(60);
    announce("3 files uploaded");
    expect(messages()).toEqual([]);

    vi.advanceTimersByTime(40);
    expect(messages()).toEqual(["Payment received", "Your plan is active", "3 files uploaded"]);

    // The region has been there long enough by now, so the next one goes in at once.
    announce("Link copied");
    expect(messages()).toHaveLength(4);
  });

  it("speaks at once through a region that was prepared ahead", () => {
    prepareAnnouncer();
    announce("Changes saved");
    expect(messages()).toEqual(["Changes saved"]);
  });

  it("removes each message 5 seconds after it went in", () => {
    announce("Payment received");
    vi.advanceTimersByTime(100);
    announce("Link copied");
    vi.advanceTimersByTime(4999);
    expect(messages()).toHaveLength(2);
    vi.advanceTimersByTime(1);
    expect(messages()).toEqual([]);
  });

  it("starts over with a new region when the old one was taken out of the page", () => {
    announce("Lost with its region");
    region().remove();
    announce("Payment received");
    vi.advanceTimersByTime(100);
    expect(messages()).toEqual(["Payment received"]);
  });
});

describe("announceOnMount", () => {
  it("waits for a region that a component beside it prepared in the same task", () => {
    prepareAnnouncer();
    announceOnMount("Payment received");
    announce("Link copied");
    expect(messages()).toEqual([]);

    vi.advanceTimersByTime(100);
    expect(messages()).toEqual(["Payment received", "Link copied"]);
  });

  it("waits only for what's left of the region's first 100ms", () => {
    prepareAnnouncer();
    vi.advanceTimersByTime(70);
    announceOnMount("Payment received");
    vi.advanceTimersByTime(29);
    expect(messages()).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(messages()).toEqual(["Payment received"]);
  });

  it("speaks at once through a region that has been in the page for a while", () => {
    prepareAnnouncer();
    vi.advanceTimersByTime(100);
    announceOnMount("Payment received");
    expect(messages()).toEqual(["Payment received"]);
  });

  it("adds the region itself when nothing has, and waits for it", () => {
    announceOnMount("Payment received");
    expect(messages()).toEqual([]);
    vi.advanceTimersByTime(100);
    expect(messages()).toEqual(["Payment received"]);
  });
});
```
```css [tokens.css]
/*
 * The theme tokens the button reads, which are three per color plus the focus
 * ring. The values come from the Tailwind CSS palette, and every pairing passes
 * WCAG AA (4.5:1) in every variant, at rest, on hover and when pressed, on both
 * white and zinc-900.
 *
 * light-dark() follows `color-scheme`, so set `color-scheme: light dark` to follow
 * the system, or `light` and `dark` on your theme classes.
 */
:root {
  /* The solid fill, the label on top of it, and the label on the page. */
  --color--primary: light-dark(oklch(51.1% 0.262 276.966), oklch(67.3% 0.182 276.935));
  --color--primary-contrast: light-dark(oklch(100% 0 0), oklch(14.1% 0.005 285.823));
  --color--primary-text: light-dark(oklch(45.7% 0.24 277.023), oklch(78.5% 0.115 274.713));

  --color--secondary: light-dark(oklch(52.5% 0.223 3.958), oklch(71.8% 0.202 349.761));
  --color--secondary-contrast: light-dark(oklch(100% 0 0), oklch(14.1% 0.005 285.823));
  --color--secondary-text: light-dark(oklch(45.9% 0.187 3.815), oklch(82.3% 0.12 346.018));

  --color--neutral: light-dark(oklch(21% 0.006 285.885), oklch(96.7% 0.001 286.375));
  --color--neutral-contrast: light-dark(oklch(100% 0 0), oklch(14.1% 0.005 285.823));
  --color--neutral-text: light-dark(oklch(27.4% 0.006 286.033), oklch(92% 0.004 286.32));

  --color--success: light-dark(oklch(44.8% 0.119 151.328), oklch(79.2% 0.209 151.711));
  --color--success-contrast: light-dark(oklch(100% 0 0), oklch(14.1% 0.005 285.823));
  --color--success-text: light-dark(oklch(44.8% 0.119 151.328), oklch(87.1% 0.15 154.449));

  --color--info: light-dark(oklch(50% 0.134 242.749), oklch(74.6% 0.16 232.661));
  --color--info-contrast: light-dark(oklch(100% 0 0), oklch(14.1% 0.005 285.823));
  --color--info-text: light-dark(oklch(44.3% 0.11 240.79), oklch(82.8% 0.111 230.318));

  --color--warning: oklch(82.8% 0.189 84.429);
  --color--warning-contrast: light-dark(oklch(27.9% 0.077 45.635), oklch(14.1% 0.005 285.823));
  --color--warning-text: light-dark(oklch(47.3% 0.137 46.201), oklch(87.9% 0.169 91.605));

  --color--error: light-dark(oklch(50.5% 0.213 27.518), oklch(70.4% 0.191 22.216));
  --color--error-contrast: light-dark(oklch(100% 0 0), oklch(14.1% 0.005 285.823));
  --color--error-text: light-dark(oklch(44.4% 0.177 26.899), oklch(80.8% 0.114 19.571));

  /* One focus color for every component, with 3:1 or more against the page. */
  --color--focus: light-dark(oklch(51.1% 0.262 276.966), oklch(67.3% 0.182 276.935));
}
```
```ts [Button.test.ts]
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { h, ref } from "vue";
import type { ComponentPublicInstance } from "vue";
import Button from "./Button.vue";

const icon = () => h("svg");

describe("Button", () => {
  it("is a button, named by its label, that never submits by accident", () => {
    render(Button, { slots: { default: "Save changes" } });

    const button = screen.getByRole("button", { name: "Save changes" });
    expect(button).toHaveAttribute("type", "button");
  });

  it("activates with a click, Enter and Space", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(Button, { props: { onClick }, slots: { default: "Save" } });

    await user.click(screen.getByRole("button", { name: "Save" }));
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it("activates a link with Enter, but not with Space, like any other link", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(Button, { props: { href: "#settings", onClick }, slots: { default: "Settings" } });

    await user.tab();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does nothing while disabled, and leaves the tab order", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(Button, { props: { onClick, disabled: true }, slots: { default: "Save" } });

    const button = screen.getByRole("button", { name: "Save" });
    await user.click(button);
    await user.tab();
    expect(button).toBeDisabled();
    expect(button).not.toHaveFocus();
    expect(onClick).not.toHaveBeenCalled();
  });

  it("stays in the tab order when disabled, if asked to", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(Button, {
      props: { onClick, disabled: true, focusableWhenDisabled: true },
      slots: { default: "Save" },
    });

    const button = screen.getByRole("button", { name: "Save" });
    await user.tab();
    await user.keyboard("{Enter}");
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(onClick).not.toHaveBeenCalled();
  });

  it("keeps its focus and name while loading, and can't be activated again", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(Button, { props: { onClick }, slots: { default: "Save" } });

    const button = screen.getByRole("button", { name: "Save" });
    await user.click(button);
    await rerender({ onClick, loading: true });
    await user.keyboard("{Enter}");
    await user.click(button);

    expect(button).toHaveFocus();
    expect(button).toHaveAccessibleName("Save");
    // Browsers move focus off a natively disabled button (jsdom doesn't).
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("announces that it's loading", async () => {
    const { rerender } = render(Button, {
      props: { loadingLabel: "Saving" },
      slots: { default: "Save" },
    });

    await rerender({ loadingLabel: "Saving", loading: true });
    expect(await screen.findByRole("status")).toHaveTextContent("Saving");
  });

  it("doesn't submit its form while loading, even on Enter in a field", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    render({
      render: () =>
        h("form", { onSubmit }, [
          h("input", { "aria-label": "Name" }),
          h(Button, { type: "submit", loading: true }, () => "Save"),
        ]),
    });

    await user.type(screen.getByRole("textbox", { name: "Name" }), "Ada{Enter}");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("renders a link for navigation, with no href while disabled", async () => {
    const { rerender } = render(Button, {
      props: { href: "/settings" },
      slots: { default: "Settings" },
    });

    const link = screen.getByRole("link", { name: "Settings" });
    expect(link).toHaveAttribute("href", "/settings");
    expect(link).not.toHaveAttribute("type");

    await rerender({ href: "/settings", disabled: true });
    expect(link).not.toHaveAttribute("href");
    expect(link).toHaveAttribute("aria-disabled", "true");
  });

  it("renders the button itself, so attributes, listeners and refs land on it", async () => {
    const user = userEvent.setup();
    const onFocus = vi.fn();
    const instance = ref<ComponentPublicInstance>();
    render({
      render: () => h(Button, { ref: instance, class: "pill", name: "intent", onFocus }, () => "Save"),
    });

    const button = screen.getByRole("button", { name: "Save" });
    await user.tab();
    expect(button).toHaveClass("button", "pill");
    expect(button).toHaveAttribute("name", "intent");
    expect(onFocus).toHaveBeenCalled();
    expect(instance.value?.$el).toBe(button);
  });

  it("names an icon-only button by its hidden label", () => {
    render(Button, { props: { label: "Settings", iconOnly: true }, slots: { leading: icon } });

    expect(screen.getByRole("button", { name: "Settings" })).toBeVisible();
  });

  it("hides its icons from assistive technologies, so they don't add to its name", () => {
    const titled = () => h("svg", [h("title", "Plus")]);
    render(Button, { slots: { default: "New project", leading: titled, trailing: titled } });

    expect(screen.getByRole("button", { name: "New project" })).toBeInTheDocument();
  });

  it("passes ARIA states through, for toggle and menu buttons", () => {
    render(Button, { attrs: { "aria-pressed": "true" }, slots: { default: "Mute" } });
    render(Button, {
      attrs: { "aria-haspopup": "menu", "aria-expanded": "true" },
      slots: { default: "Options" },
    });

    expect(screen.getByRole("button", { name: "Mute", pressed: true })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Options", expanded: true })).toHaveAttribute(
      "aria-haspopup",
      "menu",
    );
  });

  it("mirrors its props as data attributes", () => {
    render(Button, {
      props: { variant: "soft", color: "primary", size: "lg" },
      slots: { default: "Save" },
    });

    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveAttribute("data-variant", "soft");
    expect(button).toHaveAttribute("data-color", "primary");
    expect(button).toHaveAttribute("data-size", "lg");
  });

  it("renders its parts in a fixed order, and keeps its element across states", async () => {
    const { rerender } = render(Button, {
      slots: { default: "Save", leading: icon, trailing: icon },
    });

    const button = screen.getByRole("button", { name: "Save" });
    const parts = () => [...button.children].map((part) => part.getAttribute("data-slot"));
    expect(parts()).toEqual(["leading", "label", "trailing"]);

    await rerender({ loading: true });
    expect(screen.getByRole("button", { name: "Save" })).toBe(button);
    expect(parts()).toEqual(["leading", "label", "trailing", "spinner"]);
  });

  it("warns in development when it has no accessible name", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(Button, { slots: { leading: icon } });

    expect(warn).toHaveBeenCalledWith(expect.stringContaining("no accessible name"), expect.anything());
    warn.mockRestore();
  });
});
```
:::
::

## Sources

- [WAI-ARIA Authoring Practices: Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/), [Menu Button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) and [Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [HTML Standard: the button element](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element)
- [CSS Color Adjustment: forced colors mode](https://www.w3.org/TR/css-color-adjust-1/)
- [Material Design 3: state layers](https://m3.material.io/foundations/interaction/states/state-layers)
- [React Aria: Button](https://react-spectrum.adobe.com/react-aria/Button.html), for the pending state
- [Primer: Button](https://primer.style/product/components/button/), for the loading state
- [Base UI: Button](https://base-ui.com/react/components/button), for focusable disabled buttons
- [Styleframe: Button](https://www.styleframe.dev/docs/theme/components/button), for the color and variant vocabulary
