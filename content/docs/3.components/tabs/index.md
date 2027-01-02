---
title: Tabs
description: How to build tabs that open from every input and from a link, keep what people typed in each panel and can be checked by your agents.
seo:
  title: "Accessible Tabs - Guidelines"
navigation:
  title: Overview
  category: Navigation
---

Tabs split one page into panels and show one at a time, like an account's Profile, Billing and Security. People get a shorter page. The part they came for is one press away.

They look simple, and they break in quiet ways. Think of tabs that keyboard users can see but can't move between, a form that loses what people typed when they look at another tab, or a page that shows nothing at all until its script has loaded.

This page walks you through building them the right way. We'll look at:

::card-group
:::card{to="/docs/components/tabs/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How tabs look, from their parts, sizes and orientation to icons, counts, more tabs than fit, their states and their tokens.
:::

:::card{to="/docs/components/tabs/ux" icon="i-lucide-user" title="User Experience (UX)"}
How tabs behave for every person, input and setting, from their keys and links to panels that load and a page whose script hasn't run.
:::

:::card{to="/docs/components/tabs/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Tabs, from one list of tabs and a slot for their panels to the value they can bind and the types that catch mistakes.
:::

:::card{to="/docs/components/tabs/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, open and check tabs, from their accessibility tree and a link to every panel to their contract, their DOM and their tests.
:::
::

## At a glance

The examples on this page run on the Tabs from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. With Astro picked, the playground shows React. The other examples have no arrow keys there, and a press shows a panel beside the open one, since Inkline's Astro preview runs no client code.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Tabs with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, and it writes out the markup from the [DOM contract](/docs/components/tabs/ax#deterministic).

::inkline-example{example="tabs/TabsPlayground" title="Tabs playground" controls :height="420"}
::

| Aspect | Tabs |
| ------ | ---- |
| Element | A `<div>` around a list of links, `<a role="tab">`, and a panel for each |
| Role | `tablist`, with a `tab` for each `tabpanel` |
| Name | The list's `label`, or a visible heading with `aria-labelledby`. Each panel has its tab's name |
| Keyboard | `Tab` goes to the open tab, then to its panel. The arrow keys, `Home` and `End` move between tabs. `Enter` and `Space` open one when `activation` is `manual` |
| Pointer | A press opens a tab when people let go. With `Ctrl` or `Cmd`, it opens the panel's link in a new browser tab |
| States | Open and closed. A tab can be disabled |
| Panels | All in the page, with the closed ones hidden by `hidden="until-found"` |
| Links | A link to a panel, or to anything inside one, opens its tab |
| Orientation | `horizontal`, or `vertical` with the tabs beside the panel while there's room |
| Pattern | The APG's [Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) pattern |
| WCAG 2.2 | 1.4.1, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.7, 2.5.8, 3.2.1 and 4.1.2, among others |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. Tabs meet the standard when they meet every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Tabs, and those are the ones to check when you build or review one. **Usage** rules are met by the screens that use it, like keeping site navigation out of tabs, and you check them when you review a screen.

**Both** rules need the two to work together, like the list's name: you write it, and the Tabs puts it on the list.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA. Many of the rules come from **WAI-ARIA** and the **APG**, the ARIA Authoring Practices Guide, whose Tabs pattern sets the keys. The rest are our own **Open Components** rules, like keeping what people typed in a panel that closes.

Where a rule goes further than WCAG asks at level AA, its basis says so. One comes from level **AAA**, reduced motion. A rule that asks for more than its criterion says **beyond**, like a tab stop on every panel, where WCAG and the APG ask for one only on some.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/tabs/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/tabs/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/tabs/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/tabs/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule in the [checklist](/docs/components/tabs#checklist), apart from `tabs/heard-as-tabs`, which we haven't checked with a screen reader yet. You can copy it into your design system and change how it looks. Keep how it behaves: a link for every tab, one tab stop, `hidden` on the wrapper and never on the panel, and panels that stay in the page.

It's one component and a stylesheet. Copy the [Button](/docs/components/button#reference-implementation)'s `tokens.css` into your theme too, for its colors.

The tests are in `Tabs.test.ts`, and each one that checks a rule names it. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [Tabs.vue]
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useAttrs, useTemplateRef, watchEffect } from "vue";
import "./tabs.css";

export interface TabItem {
  /** The tab's key, unique in its list. It ends the panel's ID, so it's part of every link to it. */
  value: string;
  /** The tab's text, a word or two, which also names its panel. */
  label: string;
  /** Keeps the tab in its place, where the arrow keys still reach it, but nobody can open it. */
  disabled?: boolean;
}

export interface TabsProps {
  /**
   * What every ID starts with, so a panel is always at `#<id>-<value>`. It's required, since a
   * generated one could change between two renders and break the links people shared.
   */
  id: string;
  /** The tabs, in order, each with a panel of its own. */
  tabs: Array<TabItem>;
  /** Names the list, like "Account", for screen readers. Or point `aria-labelledby` at a visible heading. */
  label?: string;
  /** Where the tabs sit: in a row above the panel, or in a column beside it, with Up and Down in place of Left and Right. */
  orientation?: "horizontal" | "vertical";
  /** Whether the arrow keys open a tab as they reach it, or wait for `Enter` or `Space`, for panels that take time to load. */
  activation?: "automatic" | "manual";
  size?: "sm" | "md" | "lg";
}

const {
  id,
  tabs,
  label,
  orientation = "horizontal",
  activation = "automatic",
  size = "md",
} = defineProps<TabsProps>();

/** The open tab's value, which `v-model` binds. Without it, the Tabs keeps its own, starting on the first enabled tab. */
const model = defineModel<string>();

defineSlots<{
  /** A panel's content. It stays in the page while the panel is closed, so it keeps its state. */
  panel?: (props: { tab: TabItem }) => unknown;
  /** What a tab says, when it's more than its label, like a count after it. Never a button or a link. */
  tab?: (props: { tab: TabItem }) => unknown;
  /** An icon before a tab's label, hidden from assistive technologies. */
  leading?: (props: { tab: TabItem }) => unknown;
}>();

// The name belongs to the list, not to the wrapper around it, so these go to the tablist
// and everything else, like a class or a listener, to the root.
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
const NAMING = new Set(["aria-label", "aria-labelledby", "aria-describedby"]);
const pick = (naming: boolean) => Object.fromEntries(Object.entries(attrs).filter(([key]) => NAMING.has(key) === naming));
const rootAttrs = computed(() => pick(false));
const listAttrs = computed(() => pick(true));

const panelId = (tab: TabItem) => `${id}-${tab.value}`;
const tabId = (tab: TabItem) => `${id}-tab-${tab.value}`;

const find = (value: string | undefined) => tabs.find((tab) => tab.value === value);

// One tab is always open: the one `model` names, or else the first people can open.
const opened = computed(() => (find(model.value) ?? tabs.find((tab) => !tab.disabled) ?? tabs[0])?.value);

// People, links and find in page open a tab through here, and none of them opens a disabled
// one. Only `model` does. Opening the open tab again changes nothing, so it reports nothing.
function open(tab: TabItem) {
  if (!tab.disabled && tab.value !== opened.value) {
    model.value = tab.value;
  }
}

const list = useTemplateRef<HTMLElement>("list");
const panels = useTemplateRef<HTMLElement>("panels");

// The arrow keys, the single tab stop and hiding closed panels all need the script, so none
// of them is in the server's markup, where every tab is a link people can reach and follow.
const ready = ref(false);

// The list is one tab stop: the tab with focus, which in `manual` can be a closed one, or
// else the open tab.
const focused = ref<string>();
const stop = computed(() => (find(focused.value) ? focused.value : opened.value));
const isTabStop = (tab: TabItem) => (ready.value ? tab.value === stop.value : !tab.disabled);

// "until-found" hides a closed panel, and lets find in page and links still open it. Nothing
// but `model` opens a disabled tab, so its panel is plainly hidden.
function hiddenFor(tab: TabItem) {
  if (!ready.value || tab.value === opened.value) {
    return undefined;
  }
  return tab.disabled ? "" : "until-found";
}

const hasModifier = (event: KeyboardEvent | MouseEvent) => event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;

// Enter on a link is a click too. A press with a modifier is the browser's, like Ctrl and a
// click, which opens the panel's link in a new browser tab.
function onClick(event: MouseEvent, tab: TabItem) {
  if (hasModifier(event)) {
    return;
  }
  // Not followed, so trying four tabs doesn't take four presses of Back to undo.
  event.preventDefault();
  open(tab);
}

// The tab a key goes to, or none. The arrows wrap, and follow what people see, so Left goes
// to the next tab where the page reads right to left.
function destination(key: string, index: number) {
  const rtl = !!list.value && getComputedStyle(list.value).direction === "rtl";
  const [previous, next] =
    orientation === "vertical" ? ["ArrowUp", "ArrowDown"] : rtl ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"];
  const moves = new Map([
    [previous, (index - 1 + tabs.length) % tabs.length],
    [next, (index + 1) % tabs.length],
    ["Home", 0],
    ["End", tabs.length - 1],
  ]);
  return moves.get(key);
}

function onKeydown(event: KeyboardEvent, tab: TabItem, index: number) {
  if (hasModifier(event)) {
    return;
  }
  // A link does nothing on Space, and the page would scroll.
  if (event.key === " ") {
    event.preventDefault();
    open(tab);
    return;
  }
  const to = destination(event.key, index);
  const target = to === undefined ? undefined : tabs[to];
  if (to === undefined || !target) {
    return;
  }
  event.preventDefault();
  (list.value?.children[to] as HTMLElement | undefined)?.focus();
  if (activation === "automatic") {
    open(target);
  }
}

// What the address points at, looked up as it's written, then decoded, the way the browser
// does. One that can't be decoded, like `#50%`, points at nothing. A router can empty the
// address while the page starts, and `:target` is still where the browser went.
function linked() {
  const hash = location.hash.slice(1);
  if (!hash) {
    return document.querySelector(":target");
  }
  const exact = document.getElementById(hash);
  if (exact) {
    return exact;
  }
  try {
    return document.getElementById(decodeURIComponent(hash));
  } catch {
    return null;
  }
}

// A link to a panel, or to anything inside one, opens its tab.
function openLinked() {
  const target = linked();
  const index = [...(panels.value?.children ?? [])].findIndex((item) => item.contains(target));
  const tab = target ? tabs[index] : undefined;
  if (tab) {
    open(tab);
  }
}

onMounted(() => {
  openLinked();
  ready.value = true;
  window.addEventListener("hashchange", openLinked);

  if (import.meta.env.DEV) {
    watchEffect(() => {
      if (!label && !listAttrs.value["aria-label"] && !listAttrs.value["aria-labelledby"]) {
        console.warn("[Tabs] has a list with no name, so screen readers can't say what its tabs are for: give it a label, or aria-labelledby.", list.value);
      }
      const values = tabs.map((tab) => tab.value);
      for (const value of new Set(values.filter((other, index) => values.indexOf(other) !== index))) {
        console.warn(`[Tabs] has more than one tab with the value "${value}": give each one its own, since IDs are made from it.`, list.value);
      }
      for (const part of [id, ...values]) {
        if (!part || /\s/.test(part)) {
          console.warn(`[Tabs] can't make an ID from "${part}": use an id and values with at least one character and no spaces.`, list.value);
        }
      }
      if (model.value !== undefined && tabs.length > 0 && !find(model.value)) {
        console.warn(`[Tabs] has no tab with the value "${model.value}", so it opened the first one it could.`, list.value);
      }
    });
  }
});

onBeforeUnmount(() => window.removeEventListener("hashchange", openLinked));
</script>

<template>
  <div class="tabs" v-bind="rootAttrs" :data-orientation="orientation" :data-activation="activation" :data-size="size">
    <!-- Each tab is a link to its panel, so it opens before the script runs, and people can
         copy it. role="tab" replaces the link's role, so screen readers still say "tab". -->
    <div
      ref="list"
      data-slot="list"
      role="tablist"
      :aria-label="label"
      :aria-orientation="orientation === 'vertical' ? 'vertical' : undefined"
      v-bind="listAttrs"
    >
      <a
        v-for="(tab, index) in tabs"
        :id="tabId(tab)"
        :key="tab.value"
        data-slot="tab"
        role="tab"
        :href="tab.disabled ? undefined : `#${panelId(tab)}`"
        :aria-controls="panelId(tab)"
        :aria-selected="tab.value === opened"
        :aria-disabled="tab.disabled || undefined"
        :tabindex="isTabStop(tab) ? 0 : -1"
        @click="onClick($event, tab)"
        @keydown="onKeydown($event, tab, index)"
        @focus="focused = tab.value"
        @blur="focused = undefined"
      >
        <span v-if="$slots.leading" data-slot="leading" aria-hidden="true"><slot name="leading" :tab="tab" /></span>
        <slot name="tab" :tab="tab">{{ tab.label }}</slot>
      </a>
    </div>

    <!-- hidden goes on the item around a panel, never on the panel: an until-found element
         stays in the tab order and the accessibility tree, and only what's in it goes. -->
    <div ref="panels" data-slot="panels">
      <div
        v-for="tab in tabs"
        :key="tab.value"
        data-slot="item"
        :data-state="tab.value === opened ? 'open' : 'closed'"
        :hidden.attr="hiddenFor(tab)"
        @beforematch="open(tab)"
      >
        <div :id="panelId(tab)" data-slot="panel" role="tabpanel" :aria-labelledby="tabId(tab)" tabindex="0">
          <slot name="panel" :tab="tab" />
        </div>
      </div>
    </div>
  </div>
</template>
```

```css [tabs.css]
/* What the Tabs draws. The root sets every variable, so one class on it restyles the list, its
   tabs and the panels.

   The same layer order as Tailwind CSS. These styles go in `components`, so they win over the
   resets in `base`, and give way to utilities and to any style outside a layer, like a class of
   yours that sets the variables. */
@layer theme, base, components, utilities;

@layer components {
  .tabs {
    /* Between the list and the panel. */
    --tabs--gap: 1rem;
    /* Room for a tab's focus ring, between the tabs and between their rows. */
    --tabs--list--gap: 0.25rem;
    /* Decoration, since the open tab's mark says which one is open, so it doesn't need 3:1. */
    --tabs--list--border-color: color-mix(in srgb, currentColor 20%, transparent);
    /* Vertical tabs: how wide the list starts, and the least room its panel needs beside it. */
    --tabs--list--width: 12rem;
    --tabs--panel--min-width: 18rem;
    --tabs--panel--radius: 0.25rem;

    --tabs--tab--min-height: 2.5rem;
    --tabs--tab--padding-block: 0.375rem;
    --tabs--tab--padding-inline: 0.75rem;
    --tabs--tab--gap: 0.5rem;
    --tabs--tab--radius: 0.25rem;
    --tabs--tab--font-size: 0.875rem;
    /* The text color at 70%, which has 4.5:1 against the page and the hover tint. */
    --tabs--tab--color: color-mix(in srgb, var(--color--neutral-text) 70%, transparent);
    --tabs--tab--hover--background: color-mix(in srgb, currentColor 8%, transparent);
    --tabs--tab--open--color: var(--color--neutral-text);
    --tabs--tab--disabled--opacity: 0.5;
    /* What shows the open tab, with 3:1 against the page, so it never rests on the text's color. */
    --tabs--mark--size: 2px;
    --tabs--mark--color: var(--color--neutral-text);
    --tabs--icon--size: 1rem;

    color: var(--color--neutral-text);
    line-height: 1.25;
  }

  /* Sizes */
  .tabs[data-size="sm"] {
    --tabs--tab--min-height: 2rem;
    --tabs--tab--padding-block: 0.25rem;
    --tabs--tab--padding-inline: 0.5rem;
    --tabs--tab--gap: 0.375rem;
    --tabs--tab--font-size: 0.8125rem;
    --tabs--icon--size: 0.875rem;
  }
  .tabs[data-size="lg"] {
    --tabs--tab--min-height: 3rem;
    --tabs--tab--padding-block: 0.5rem;
    --tabs--tab--padding-inline: 1rem;
    --tabs--tab--font-size: 1rem;
    --tabs--icon--size: 1.125rem;
  }

  /* The list. Tabs that don't fit wrap onto more rows, so every one stays in sight, down to
     320px and at 400% zoom, with no script. */
  .tabs > [data-slot="list"] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--tabs--list--gap);
    margin-block-end: var(--tabs--gap);
    border: 0 solid var(--tabs--list--border-color);
    border-block-end-width: 1px;
  }

  /* A min-height and no height, and labels that wrap, so nothing is cut off with larger text
     or wider spacing. */
  .tabs > [data-slot="list"] > [data-slot="tab"] {
    display: inline-flex;
    align-items: center;
    gap: var(--tabs--tab--gap);
    box-sizing: border-box;
    min-width: 1.5rem;
    max-width: 100%;
    min-height: var(--tabs--tab--min-height);
    padding-block: var(--tabs--tab--padding-block);
    padding-inline: var(--tabs--tab--padding-inline);
    /* The mark's room, which every tab keeps, so opening one moves nothing. */
    border: 0 solid transparent;
    border-block-end-width: var(--tabs--mark--size);
    border-start-start-radius: var(--tabs--tab--radius);
    border-start-end-radius: var(--tabs--tab--radius);
    color: var(--tabs--tab--color);
    font-size: var(--tabs--tab--font-size);
    font-weight: 500;
    overflow-wrap: anywhere;
    text-decoration: none;
    cursor: pointer;
    /* No delay or double-tap zoom on a tap. */
    touch-action: manipulation;
  }
  .tabs > [data-slot="list"] > [data-slot="tab"][aria-selected="true"] {
    border-color: var(--tabs--mark--color);
    color: var(--tabs--tab--open--color);
  }
  .tabs > [data-slot="list"] > [data-slot="tab"][aria-disabled="true"] {
    /* Faded from the full text color, since a closed tab's at half would be too faint to read. */
    color: var(--tabs--tab--open--color);
    opacity: var(--tabs--tab--disabled--opacity);
    cursor: not-allowed;
  }
  @media (hover: hover) {
    .tabs > [data-slot="list"] > [data-slot="tab"]:hover:not([aria-disabled="true"]) {
      background-color: var(--tabs--tab--hover--background);
    }
  }
  /* Outside the tab, so the ring never covers the mark. In `manual`, a closed tab can have
     focus, and people still have to see which one is open. */
  .tabs > [data-slot="list"] > [data-slot="tab"]:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 0;
  }
  .tabs [data-slot="tab"] > [data-slot="leading"] {
    display: inline-flex;
    flex: none;
  }
  /* An icon for some tabs and not for others leaves no gap. */
  .tabs [data-slot="tab"] > [data-slot="leading"]:empty {
    display: none;
  }
  .tabs [data-slot="tab"] > [data-slot="leading"] > svg {
    width: var(--tabs--icon--size);
    height: var(--tabs--icon--size);
  }

  /* The panels */
  .tabs > [data-slot="panels"] {
    min-width: 0;
  }
  .tabs > [data-slot="panels"] > [data-slot="item"] > [data-slot="panel"] {
    border-radius: var(--tabs--panel--radius);
    overflow-wrap: break-word;
  }
  .tabs > [data-slot="panels"] > [data-slot="item"] > [data-slot="panel"]:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }
  /* Before the script runs, which then writes `hidden`. A closed panel shows once the address
     points at it, or at something in it, so each tab's link opens its panel with no script. */
  .tabs > [data-slot="panels"] > [data-slot="item"][data-state="closed"]:not([hidden]):not(:has(:target)) {
    display: none;
  }

  /* Vertical tabs sit in a column beside their panel. With no room for both, the panel's share
     wraps below, so the column ends up above it, and stays a column, as its keys say it is. */
  .tabs[data-orientation="vertical"] {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: var(--tabs--gap);
  }
  .tabs[data-orientation="vertical"] > [data-slot="list"] {
    flex: 1 1 var(--tabs--list--width);
    flex-flow: column nowrap;
    margin-block-end: 0;
    border-block-end-width: 0;
    border-inline-end-width: 1px;
  }
  .tabs[data-orientation="vertical"] > [data-slot="panels"] {
    flex: 999 1 var(--tabs--panel--min-width);
  }
  .tabs[data-orientation="vertical"] > [data-slot="list"] > [data-slot="tab"] {
    border-block-end-width: 0;
    border-inline-end-width: var(--tabs--mark--size);
    border-start-end-radius: 0;
    border-end-start-radius: var(--tabs--tab--radius);
  }

  /* With a touch screen, or any other coarse pointer, tabs are as tall as a fingertip, as the
     Button's targets are. */
  @media (any-pointer: coarse) {
    .tabs:is([data-size="sm"], [data-size="md"]) {
      --tabs--tab--min-height: 2.75rem;
    }
  }

  /* Forced colors mode draws a transparent border too, so closed tabs take the page's color,
     and the mark stays on the open tab alone. It would also give every tab a link's color. */
  @media (forced-colors: active) {
    .tabs > [data-slot="list"] > [data-slot="tab"] {
      border-color: Canvas;
      color: CanvasText;
    }
    .tabs > [data-slot="list"] > [data-slot="tab"][aria-selected="true"] {
      border-color: CanvasText;
      color: CanvasText;
    }
    .tabs > [data-slot="list"] > [data-slot="tab"][aria-disabled="true"] {
      color: GrayText;
      opacity: 1;
    }
    .tabs > [data-slot="list"] > [data-slot="tab"]:focus-visible,
    .tabs > [data-slot="panels"] > [data-slot="item"] > [data-slot="panel"]:focus-visible {
      outline-color: Highlight;
    }
  }
}
```

```ts [Tabs.test.ts]
import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MockInstance } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Tabs from "./Tabs.vue";
import type { TabItem } from "./Tabs.vue";

const TABS: Array<TabItem> = [
  { value: "profile", label: "Profile" },
  { value: "billing", label: "Billing" },
  { value: "team", label: "Team", disabled: true },
  { value: "security", label: "Security" },
];

// A field in every panel, to type in and to link to.
const panel = ({ tab }: { tab: TabItem }) => [
  h("p", `${tab.label} settings`),
  h("input", { id: `${tab.value}-field`, "aria-label": `${tab.label} field` }),
];

const account = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) =>
  h(Tabs, { id: "account", label: "Account", tabs: TABS, ...props }, { panel, ...slots });

const mount = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) =>
  render({ render: () => account(props, slots) });

const tab = (name: string) => screen.getByRole("tab", { name });
const openTabs = () => screen.getAllByRole("tab", { selected: true }).map((el) => el.textContent?.trim());
// Whether a key on a tab stops there. One that goes on scrolls the page, or does what the browser does with it.
const staysOnTab = (name: string, key: string, init: KeyboardEventInit = {}) =>
  !tab(name).dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }));
// The wrapper around a panel, which is what hides it.
const item = (value: string) => document.getElementById(`account-${value}`)!.parentElement!;

// Follows a link to a fragment, the way the browser does: the address changes, then hashchange.
async function follow(hash: string) {
  history.replaceState(null, "", hash);
  globalThis.dispatchEvent(new HashChangeEvent("hashchange"));
  await nextTick();
}

// jsdom doesn't skip what's inside an until-found element, the way a browser does. This stands
// in for it. The element itself keeps its box, so one on a panel would still be a tab stop.
const skipped = document.createElement("style");
skipped.textContent = '[hidden="until-found"] > * { display: none }';

let warn: MockInstance<typeof console.warn>;

beforeEach(() => {
  document.head.append(skipped);
  history.replaceState(null, "", "/");
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  skipped.remove();
  warn.mockRestore();
  document.documentElement.removeAttribute("style");
});

describe("Tabs", () => {
  describe("roles, names and states", () => {
    it("tabs/role-and-name: finds the list, each tab and the open panel by role and name", () => {
      mount();
      const list = screen.getByRole("tablist", { name: "Account" });
      expect(within(list).getAllByRole("tab").map((el) => el.textContent)).toEqual(["Profile", "Billing", "Team", "Security"]);
      expect(screen.getByRole("tabpanel", { name: "Profile" })).toHaveTextContent("Profile settings");
    });

    it("tabs/list-named: takes the list's name from label, or from a heading with aria-labelledby", () => {
      render({
        render: () => [
          h("h2", { id: "heading" }, "Your account"),
          h(Tabs, { id: "one", tabs: TABS, "aria-labelledby": "heading" }),
          h(Tabs, { id: "two", tabs: TABS, label: "Team" }),
        ],
      });
      expect(screen.getByRole("tablist", { name: "Your account" })).toBeInTheDocument();
      expect(screen.getByRole("tablist", { name: "Team" })).toBeInTheDocument();
      expect(document.querySelector(".tabs")).not.toHaveAttribute("aria-labelledby");
    });

    it("tabs/selected-state: gives every tab aria-selected, true on the open one alone", async () => {
      mount();
      const states = () => screen.getAllByRole("tab").map((el) => el.getAttribute("aria-selected"));
      expect(states()).toEqual(["true", "false", "false", "false"]);
      await userEvent.click(tab("Security"));
      expect(states()).toEqual(["false", "false", "false", "true"]);
    });

    it("tabs/panel-named: points each tab at its panel, and names each panel by its tab", () => {
      mount();
      for (const el of screen.getAllByRole("tab")) {
        const controlled = document.getElementById(el.getAttribute("aria-controls")!);
        expect(controlled).toHaveAttribute("role", "tabpanel");
        expect(controlled).toHaveAttribute("aria-labelledby", el.id);
      }
    });

    it("tabs/orientation: says when the list is vertical, and leaves out the default", () => {
      const { unmount } = mount();
      expect(screen.getByRole("tablist")).not.toHaveAttribute("aria-orientation");
      unmount();
      mount({ orientation: "vertical" });
      expect(screen.getByRole("tablist")).toHaveAttribute("aria-orientation", "vertical");
    });

    it("tabs/one-panel-exposed: hides every closed panel, on the wrapper and never on the panel", async () => {
      mount();
      await nextTick();
      expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
      expect(item("profile")).not.toHaveAttribute("hidden");
      expect(item("billing")).toHaveAttribute("hidden", "until-found");
      // A disabled tab's panel can't be found or linked to either.
      expect(item("team")).toHaveAttribute("hidden", "");
      expect(document.querySelector('[role="tabpanel"][hidden]')).toBeNull();
    });

    it("tabs/icon-hidden: hides the leading slot, so the label is the tab's whole name", () => {
      mount({}, { leading: () => h("svg", { role: "img", "aria-label": "A picture" }) });
      const leading = tab("Profile").querySelector('[data-slot="leading"]');
      expect(leading).toHaveAttribute("aria-hidden", "true");
      expect(leading?.querySelector("svg")).toBeInTheDocument();
    });

    it("puts the tab slot in the tab, where a count joins its name", () => {
      mount({}, { tab: ({ tab: { label } }: { tab: TabItem }) => [label, " ", h("span", "3 unread")] });
      expect(tab("Profile 3 unread")).toBeInTheDocument();
    });
  });

  describe("keyboard", () => {
    it("tabs/one-tab-stop: Tab stops on the open tab alone, then goes to the panel", async () => {
      const user = userEvent.setup();
      mount({ modelValue: "billing" });
      await nextTick();
      await user.tab();
      expect(tab("Billing")).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("tabpanel", { name: "Billing" })).toHaveFocus();
      await user.tab({ shift: true });
      expect(tab("Billing")).toHaveFocus();
      await user.tab({ shift: true });
      expect(document.body).toHaveFocus();
    });

    it("keeps one tab stop when the tab with focus is removed", async () => {
      const tabs = ref([...TABS]);
      render({ render: () => account({ tabs: tabs.value }) });
      await userEvent.click(tab("Security"));
      tabs.value = TABS.slice(0, 2);
      await nextTick();
      expect(openTabs()).toEqual(["Profile"]);
      expect(screen.getAllByRole("tab").map((el) => el.tabIndex)).toEqual([0, -1]);
    });

    it("tabs/panel-focus: gives every panel a place in the tab order once it's open", async () => {
      mount({}, { panel: () => h("p", "Only text") });
      for (const name of ["Profile", "Billing", "Security"]) {
        await userEvent.click(tab(name));
        await userEvent.tab();
        expect(screen.getByRole("tabpanel", { name })).toHaveFocus();
      }
    });

    it("tabs/arrow-keys: Left and Right move between horizontal tabs", async () => {
      const user = userEvent.setup();
      mount();
      tab("Profile").focus();
      await user.keyboard("{ArrowRight}");
      expect(tab("Billing")).toHaveFocus();
      await user.keyboard("{ArrowLeft}");
      expect(tab("Profile")).toHaveFocus();
    });

    it("tabs/arrow-keys: Left goes to the next tab where the page reads right to left", async () => {
      const user = userEvent.setup();
      document.documentElement.style.direction = "rtl";
      mount();
      tab("Profile").focus();
      await user.keyboard("{ArrowLeft}");
      expect(tab("Billing")).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(tab("Profile")).toHaveFocus();
    });

    it("tabs/vertical-keys: Up and Down move between vertical tabs, and Left and Right don't", async () => {
      const user = userEvent.setup();
      mount({ orientation: "vertical" });
      tab("Profile").focus();
      await user.keyboard("{ArrowDown}");
      expect(tab("Billing")).toHaveFocus();
      await user.keyboard("{ArrowRight}{ArrowLeft}{ArrowLeft}");
      expect(tab("Billing")).toHaveFocus();
      await user.keyboard("{ArrowUp}");
      expect(tab("Profile")).toHaveFocus();
    });

    it("tabs/vertical-keys: leaves Up and Down to the page in a horizontal list", () => {
      mount();
      tab("Profile").focus();
      expect(staysOnTab("Profile", "ArrowDown")).toBe(false);
      expect(staysOnTab("Profile", "ArrowUp")).toBe(false);
      expect(tab("Profile")).toHaveFocus();
    });

    it("tabs/wraps: goes from the last tab to the first, and back", async () => {
      const user = userEvent.setup();
      mount();
      tab("Profile").focus();
      await user.keyboard("{ArrowLeft}");
      expect(tab("Security")).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(tab("Profile")).toHaveFocus();
    });

    it("tabs/home-end: Home and End go to the first and last tab", async () => {
      const user = userEvent.setup();
      mount({ modelValue: "billing" });
      tab("Billing").focus();
      await user.keyboard("{End}");
      expect(tab("Security")).toHaveFocus();
      await user.keyboard("{Home}");
      expect(tab("Profile")).toHaveFocus();
    });

    it("tabs/activation: opens a tab on Space without scrolling the page", async () => {
      mount({ activation: "manual" });
      expect(staysOnTab("Billing", " ")).toBe(true);
      await nextTick();
      expect(openTabs()).toEqual(["Billing"]);
    });

    it.each([
      ["horizontal", ["ArrowRight", "ArrowLeft", "Home", "End"]],
      ["vertical", ["ArrowDown", "ArrowUp", "Home", "End"]],
    ])("moves between %s tabs without scrolling the page", (orientation, keys) => {
      mount({ orientation });
      expect(keys.filter((key) => !staysOnTab("Profile", key))).toEqual([]);
    });

    it("tabs/modifier-keys: leaves a key pressed with a modifier to the browser", () => {
      mount();
      tab("Profile").focus();
      for (const modifier of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) {
        for (const key of ["ArrowRight", "End", " "]) {
          expect(staysOnTab("Profile", key, { [modifier]: true })).toBe(false);
        }
      }
      expect(tab("Profile")).toHaveFocus();
    });

    it("tabs/modifier-keys: leaves a press with a modifier to the browser, like opening a new one", () => {
      const seen = vi.fn((event: MouseEvent) => {
        const { defaultPrevented } = event;
        // jsdom would follow the link.
        event.preventDefault();
        return defaultPrevented;
      });
      mount();
      // Not through Vue, which drops an event sent in the millisecond its listener was added.
      document.addEventListener("click", seen);
      for (const modifier of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) {
        tab("Billing").dispatchEvent(new MouseEvent("click", { [modifier]: true, bubbles: true, cancelable: true }));
      }
      document.removeEventListener("click", seen);
      expect(seen).toHaveBeenCalledTimes(4);
      expect(seen).not.toHaveReturnedWith(true);
      expect(openTabs()).toEqual(["Profile"]);
    });

    it("leaves the keys pressed inside a panel alone", async () => {
      mount();
      const field = screen.getByRole("textbox", { name: "Profile field" });
      await userEvent.type(field, "a b{Home}{ArrowRight}");
      expect(field).toHaveFocus();
      expect(field).toHaveValue("a b");
      expect(openTabs()).toEqual(["Profile"]);
    });
  });

  describe("activation", () => {
    it("tabs/activation: opens a tab as the arrows reach it, by default", async () => {
      mount();
      tab("Profile").focus();
      await userEvent.keyboard("{ArrowRight}");
      expect(openTabs()).toEqual(["Billing"]);
    });

    it("tabs/activation: waits for Enter, Space or a press when it's manual", async () => {
      const user = userEvent.setup();
      mount({ activation: "manual" });
      tab("Profile").focus();
      await user.keyboard("{ArrowRight}");
      expect(tab("Billing")).toHaveFocus();
      expect(openTabs()).toEqual(["Profile"]);
      await user.keyboard("{Enter}");
      expect(openTabs()).toEqual(["Billing"]);
      await user.keyboard("{End} ");
      expect(openTabs()).toEqual(["Security"]);
      await user.click(tab("Profile"));
      expect(openTabs()).toEqual(["Profile"]);
    });

    it("tabs/one-tab-stop: in manual, Tab goes from a closed tab to the open panel, and back to the open tab", async () => {
      const user = userEvent.setup();
      mount({ activation: "manual" });
      await user.tab();
      await user.keyboard("{End}");
      expect(tab("Security")).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("tabpanel", { name: "Profile" })).toHaveFocus();
      await user.tab({ shift: true });
      expect(tab("Profile")).toHaveFocus();
    });

    it("tabs/one-tab-stop: in manual, Shift+Tab from a closed tab leaves the list", async () => {
      const user = userEvent.setup();
      render({ render: () => [h("button", "Before"), account({ activation: "manual" })] });
      tab("Profile").focus();
      await user.keyboard("{ArrowRight}");
      expect(tab("Billing")).toHaveFocus();
      await user.tab({ shift: true });
      expect(screen.getByRole("button", { name: "Before" })).toHaveFocus();
    });

    it("tabs/keeps-focus: leaves focus on the tab that opened", async () => {
      mount();
      await userEvent.click(tab("Billing"));
      expect(tab("Billing")).toHaveFocus();
      await userEvent.keyboard("{End}");
      expect(tab("Security")).toHaveFocus();
    });

    it("tabs/disabled-reachable: the arrows reach a disabled tab", async () => {
      mount({ modelValue: "billing" });
      tab("Billing").focus();
      await userEvent.keyboard("{ArrowRight}");
      expect(tab("Team")).toHaveFocus();
      expect(tab("Team")).toHaveAttribute("aria-disabled", "true");
      expect(openTabs()).toEqual(["Billing"]);
    });

    it("tabs/disabled-inert: a disabled tab has no href, and only value opens it", async () => {
      const user = userEvent.setup();
      const value = ref("billing");
      render({ render: () => account({ modelValue: value.value, "onUpdate:modelValue": (next: string) => (value.value = next) }) });
      expect(tab("Team")).not.toHaveAttribute("href");
      await user.click(tab("Team"));
      await user.keyboard("{Enter} ");
      await follow("#account-team");
      await follow("#team-field");
      item("team").dispatchEvent(new Event("beforematch", { bubbles: true }));
      await nextTick();
      expect(openTabs()).toEqual(["Billing"]);

      value.value = "team";
      await nextTick();
      expect(openTabs()).toEqual(["Team"]);
      expect(screen.getByRole("tabpanel", { name: "Team" })).toBeInTheDocument();
    });
  });

  describe("panels and links", () => {
    it("tabs/keeps-state: keeps what people typed in a panel that closes", async () => {
      mount();
      const field = screen.getByRole("textbox", { name: "Profile field" });
      await userEvent.type(field, "Ada");
      await userEvent.click(tab("Billing"));
      expect(field).not.toBeVisible();
      await userEvent.click(tab("Profile"));
      expect(screen.getByRole("textbox", { name: "Profile field" })).toBe(field);
      expect(field).toHaveValue("Ada");
    });

    // jsdom has no find in page, so the test sends the event the browser sends on a match.
    it("tabs/find-in-page: opens the panel the browser finds a match in", async () => {
      mount();
      await nextTick();
      item("security").dispatchEvent(new Event("beforematch", { bubbles: true }));
      await nextTick();
      expect(openTabs()).toEqual(["Security"]);
      expect(item("security")).not.toHaveAttribute("hidden");
    });

    it("tabs/linkable: opens the panel the address points at, as it mounts and after", async () => {
      history.replaceState(null, "", "#account-billing");
      const value = ref("profile");
      const changed = vi.fn((next: string) => (value.value = next));
      render({ render: () => account({ modelValue: value.value, "onUpdate:modelValue": changed }) });
      await nextTick();
      expect(openTabs()).toEqual(["Billing"]);
      expect(changed.mock.calls).toEqual([["billing"]]);
      await follow("#account-security");
      expect(openTabs()).toEqual(["Security"]);
    });

    // Nuxt's router empties the address while a page starts, and puts it back with no hashchange.
    // jsdom takes :target from the address, so the test says what a browser would.
    it("tabs/linkable: opens the panel the page was loaded at, when a router has cleared the address", async () => {
      const query = document.querySelector.bind(document);
      const target = vi.spyOn(document, "querySelector").mockImplementation((selector: string) => query(selector === ":target" ? "#account-billing" : selector));
      mount();
      await nextTick();
      expect(openTabs()).toEqual(["Billing"]);
      target.mockRestore();
    });

    it.each(["#50%", "#", "#nowhere", "#%E0%A4%A"])("tabs/linkable: opens nothing for %s, and doesn't throw", async (hash) => {
      const failed = vi.spyOn(console, "error").mockImplementation(() => {});
      history.replaceState(null, "", hash);
      expect(() => mount()).not.toThrow();
      await follow(hash);
      expect(openTabs()).toEqual(["Profile"]);
      expect(failed).not.toHaveBeenCalled();
      failed.mockRestore();
    });

    it("tabs/linkable: finds a panel whose id the address has to encode", async () => {
      mount({ tabs: [...TABS, { value: "größe", label: "Größe" }, { value: "50%25", label: "Half" }] });
      await follow(`#${encodeURIComponent("account-größe")}`);
      expect(openTabs()).toEqual(["Größe"]);
      await follow("#account-50%25");
      expect(openTabs()).toEqual(["Half"]);
    });

    it("tabs/link-inside-panel: opens the panel around whatever the address points at", async () => {
      history.replaceState(null, "", "#billing-field");
      mount();
      await nextTick();
      expect(openTabs()).toEqual(["Billing"]);
      await follow("#security-field");
      expect(openTabs()).toEqual(["Security"]);
    });

    it("tabs/link-inside-panel: opens every panel around it when tabs are nested", async () => {
      const inner = () =>
        h(Tabs, { id: "plan", label: "Plan", tabs: [{ value: "month", label: "Monthly" }, { value: "year", label: "Yearly" }] }, {
          panel: ({ tab: { label } }: { tab: TabItem }) => h("p", { id: `${label}-price` }, label),
        });
      mount({}, { panel: ({ tab: { value } }: { tab: TabItem }) => (value === "billing" ? inner() : value) });
      await follow("#Yearly-price");
      expect(openTabs()).toEqual(["Billing", "Yearly"]);

      // The inner tabs' keys and presses stay theirs.
      await userEvent.click(tab("Monthly"));
      await userEvent.keyboard("{ArrowRight}{Home}");
      expect(openTabs()).toEqual(["Billing", "Monthly"]);
    });

    it("tabs/press-keeps-url: changes neither the address nor the history on a plain press", async () => {
      mount();
      const { length } = history;
      await userEvent.click(tab("Billing"));
      await userEvent.keyboard("{ArrowLeft}{Enter}{End} ");
      expect(location.hash).toBe("");
      expect(history).toHaveLength(length);
      expect(tab("Billing")).toHaveAttribute("href", "#account-billing");
    });

    it("stops listening to the address once it's gone", () => {
      const added = vi.spyOn(window, "addEventListener");
      const removed = vi.spyOn(window, "removeEventListener");
      const { unmount } = mount();
      const listener = added.mock.calls.find((call) => String(call[0]) === "hashchange")?.[1];
      expect(listener).toBeTypeOf("function");
      unmount();
      expect(removed).toHaveBeenCalledWith("hashchange", listener);
      added.mockRestore();
      removed.mockRestore();
    });

    it("tabs/before-script: the server leaves every enabled tab a link people can reach, and hides nothing", async () => {
      const host = document.createElement("div");
      host.innerHTML = await renderToString(createSSRApp({ render: () => account() }));
      const tabs = [...host.querySelectorAll('[role="tab"]')];
      expect(tabs.map((el) => el.getAttribute("tabindex"))).toEqual(["0", "0", "-1", "0"]);
      expect(tabs.map((el) => el.getAttribute("href"))).toEqual(["#account-profile", "#account-billing", null, "#account-security"]);
      expect(host.querySelectorAll("[hidden]")).toHaveLength(0);
      const items = [...host.querySelectorAll('[data-slot="item"]')];
      expect(items.map((el) => el.getAttribute("data-state"))).toEqual(["open", "closed", "closed", "closed"]);
      expect(host).toHaveTextContent("Security settings");
    });
  });

  describe("API and markup", () => {
    it("tabs/controllable: works unbound, and reports each change once", async () => {
      const changed = vi.fn();
      mount({ "onUpdate:modelValue": changed });
      expect(openTabs()).toEqual(["Profile"]);
      await userEvent.click(tab("Profile"));
      expect(changed).not.toHaveBeenCalled();
      await userEvent.click(tab("Billing"));
      await userEvent.click(tab("Billing"));
      await userEvent.keyboard("{End}");
      expect(changed.mock.calls).toEqual([["billing"], ["security"]]);
    });

    it("tabs/controllable: follows value, and says nothing when your code changes it", async () => {
      const value = ref("billing");
      const changed = vi.fn();
      render({ render: () => account({ modelValue: value.value, "onUpdate:modelValue": changed }) });
      expect(openTabs()).toEqual(["Billing"]);
      value.value = "security";
      await nextTick();
      expect(openTabs()).toEqual(["Security"]);
      expect(changed).not.toHaveBeenCalled();
    });

    it("opens the first enabled tab when value names none, and the first one when all are disabled", () => {
      const { unmount } = mount({ modelValue: "nope", tabs: [{ value: "a", label: "A", disabled: true }, { value: "b", label: "B" }] });
      expect(openTabs()).toEqual(["B"]);
      unmount();
      mount({ tabs: [{ value: "a", label: "A", disabled: true }] });
      expect(openTabs()).toEqual(["A"]);
    });

    it("renders with no tabs, and picks one up when they arrive", async () => {
      const tabs = ref<Array<TabItem>>([]);
      render({ render: () => account({ tabs: tabs.value }) });
      expect(screen.queryAllByRole("tab")).toHaveLength(0);
      tabs.value = TABS;
      await nextTick();
      expect(openTabs()).toEqual(["Profile"]);
    });

    it("tabs/root-attributes: puts attributes, classes and listeners on the root", () => {
      const clicked = vi.fn();
      mount({ class: "settings", "data-testid": "root", onClick: clicked });
      const root = screen.getByTestId("root");
      expect(root).toHaveClass("tabs", "settings");
      root.click();
      expect(clicked).toHaveBeenCalledTimes(1);
    });

    it("tabs/root-attributes: puts what names or describes the list on the list", () => {
      mount({ "aria-label": "Settings", "aria-describedby": "hint", "data-testid": "settings" });
      const list = screen.getByRole("tablist", { name: "Settings" });
      const root = document.querySelector(".tabs");
      expect(list).toHaveAttribute("aria-describedby", "hint");
      expect(list).not.toHaveAttribute("data-testid");
      expect(root).toHaveAttribute("data-testid", "settings");
      expect(root).not.toHaveAttribute("aria-label");
      expect(root).not.toHaveAttribute("aria-describedby");
    });

    it("tabs/dev-warnings: warns about a list with no name, a repeated value, a bad id and a value no tab has", () => {
      const said = () => warn.mock.calls.map(([message]) => String(message)).filter((message) => message.startsWith("[Tabs]"));
      const { unmount } = mount({ modelValue: "billing" });
      expect(warn).not.toHaveBeenCalled();
      unmount();

      mount({ label: undefined });
      expect(said()).toEqual([expect.stringContaining("no name")]);
      warn.mockClear();
      mount({ label: undefined, "aria-label": "Settings" });
      mount({ label: undefined, "aria-labelledby": "heading" });
      expect(said()).toEqual([]);
      mount({ tabs: [TABS[0], TABS[0]] });
      expect(said()).toEqual([expect.stringContaining('"profile"')]);
      warn.mockClear();
      mount({ tabs: [{ value: "two words", label: "Two" }, { value: "", label: "None" }] });
      expect(said()).toEqual([expect.stringContaining('"two words"'), expect.stringContaining('""')]);
      warn.mockClear();
      mount({ id: "my account" });
      expect(said()).toEqual([expect.stringContaining('"my account"')]);
      warn.mockClear();
      mount({ modelValue: "nope" });
      expect(said()).toEqual([expect.stringContaining('"nope"')]);
    });

    it("tabs/deterministic-dom: renders the same markup twice, and opening a tab changes no element", async () => {
      const html = () => renderToString(createSSRApp({ render: () => account() }));
      expect(await html()).toBe(await html());

      const { container } = mount();
      const elements = () => [...container.querySelectorAll("*")];
      const before = elements();
      const ids = before.map((el) => el.id);
      await userEvent.click(tab("Security"));
      expect(elements()).toEqual(before);
      expect(elements().every((el, index) => el === before[index])).toBe(true);
      expect(elements().map((el) => el.id)).toEqual(ids);
    });

    it("tabs/deterministic-dom: takes over the server's markup without changing an element", async () => {
      const failed = vi.spyOn(console, "error").mockImplementation(() => {});
      const host = document.createElement("div");
      document.body.append(host);
      host.innerHTML = await renderToString(createSSRApp({ render: () => account() }));
      const before = [...host.querySelectorAll("*")];
      const app = createSSRApp({ render: () => account() });
      app.mount(host);
      await nextTick();
      expect([...host.querySelectorAll("*")].every((el, index) => el === before[index])).toBe(true);
      expect(screen.getAllByRole("tab").map((el) => el.tabIndex)).toEqual([0, -1, -1, -1]);
      expect(warn).not.toHaveBeenCalled();
      expect(failed).not.toHaveBeenCalled();
      app.unmount();
      host.remove();
      failed.mockRestore();
    });

    it("puts its defaults in data attributes too: horizontal, automatic and md", () => {
      mount();
      const root = document.querySelector<HTMLElement>(".tabs")!;
      expect({ ...root.dataset }).toEqual({ orientation: "horizontal", activation: "automatic", size: "md" });
    });

    it("tabs/data-attributes: names its parts with data-slot, and puts its state in data attributes", async () => {
      mount({ orientation: "vertical", activation: "manual", size: "lg" }, { leading: () => "•" });
      const root = document.querySelector<HTMLElement>(".tabs")!;
      expect({ ...root.dataset }).toEqual({ orientation: "vertical", activation: "manual", size: "lg" });
      const slots = new Set([...root.querySelectorAll<HTMLElement>("[data-slot]")].map((el) => el.dataset.slot));
      expect([...slots]).toEqual(["list", "tab", "leading", "panels", "item", "panel"]);
      expect(item("profile")).toHaveAttribute("data-state", "open");
      expect(item("billing")).toHaveAttribute("data-state", "closed");
    });
  });
});
```
:::
::

## Sources

- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/#tab), for the `tablist`, `tab` and `tabpanel` roles, hiding the panels that aren't open, and children of a `tab` being presentational. Behind `tabs/same-page`, `tabs/no-close-button`, `tabs/disabled-inert` and most of the AX rules
- [WAI-ARIA Authoring Practices: Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), for the keys, automatic and manual activation, and the panel's tab stop. Behind `tabs/one-tab-stop`, `tabs/arrow-keys`, `tabs/vertical-keys`, `tabs/wraps`, `tabs/home-end`, `tabs/activation` and `tabs/list-named`
- [WAI-ARIA Authoring Practices: Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/), for disabled tabs that take focus and for why slow panels wait. Behind `tabs/disabled-reachable` and `tabs/slow-panels`
- [ARIA in HTML](https://www.w3.org/TR/html-aria/), for the `tab` role being allowed on a link. Behind `tabs/before-script`
- [HTML Standard: the hidden attribute](https://html.spec.whatwg.org/multipage/interaction.html), for `hidden="until-found"` and `beforematch`. Behind `tabs/find-in-page` and `tabs/one-panel-exposed`
- [HTML Standard: scrolling to a fragment](https://html.spec.whatwg.org/multipage/browsing-the-web.html), for how a browser finds what an address points at. Behind `tabs/linkable` and `tabs/link-inside-panel`
- [MDN's browser compatibility data](https://raw.githubusercontent.com/mdn/browser-compat-data/main/html/global_attributes.json) and [WebKit bug 304174](https://webkit.org/b/304174), for which browsers support `until-found`, and Safari's partial support
- [WebKit's HTMLAnchorElement](https://raw.githubusercontent.com/WebKit/WebKit/main/Source/WebCore/html/HTMLAnchorElement.cpp), for links with a `tabindex` staying in Safari's tab order
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), and its Understanding pages for [1.1.1](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html), [1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), [1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [1.4.4](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), [1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), [1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html), [2.1.1](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), [2.4.7](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), [2.5.5](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html), [2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [3.2.1](https://www.w3.org/WAI/WCAG22/Understanding/on-focus.html) and [4.1.2](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html)
- [Nielsen Norman Group: Tabs, Used Right](https://www.nngroup.com/articles/tabs-used-right/), for short labels, and content people compare staying out of tabs. Behind `tabs/right-component`, `tabs/nothing-critical` and `tabs/short-labels`
- [GOV.UK Design System: Tabs](https://design-system.service.gov.uk/components/tabs/) and [its script](https://raw.githubusercontent.com/alphagov/govuk-frontend/main/packages/govuk-frontend/src/govuk/components/tabs/tabs.mjs), for tabs that start as links and when not to use them. It changes the address on a press, and we don't
- [Inclusive Components: Tabbed Interfaces](https://inclusive-components.design/tabbed-interfaces/) and [WebAIM: Tabs](https://webaim.org/techniques/tabs/), for tabs or navigation, and links or buttons
- [Deque: ARIA tab panel accessibility](https://www.deque.com/blog/a11y-support-series-part-1-aria-tab-panel-accessibility/), for the case against a single tab stop, which we read and didn't follow
- [React Aria: Tabs](https://react-aria.adobe.com/Tabs), [Radix: Tabs](https://www.radix-ui.com/primitives/docs/components/tabs) and [Base UI: Tabs](https://base-ui.com/react/components/tabs.md), for the names their props share and where they differ, like which one opens on focus by default
