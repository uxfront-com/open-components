---
title: Accordion
description: How to build an accordion whose sections open before any script loads, that people can find by heading, and that never closes what they're reading.
seo:
  title: "Accessible Accordion - Guidelines"
navigation:
  title: Overview
  category: Data display
---

Accordions let people open the sections of a page they need and skip the rest, like the questions in an FAQ. The browser has had one built in for years, with `<details>`. Most accordions are still built by hand, and that's where they go wrong.

Think of a closed section with a link in it that still takes focus, headers that are only bold text, or a section that closes while someone's reading it. Keyboard users press `Tab` and nothing on screen shows where they are, screen reader users can't jump from one question to the next, and someone who magnifies the page loses their place.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/accordion/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How an accordion looks, from its parts and what goes in a section to the icon that shows its state, its states and its tokens.
:::

:::card{to="/docs/components/accordion/ux" icon="i-lucide-user" title="User Experience (UX)"}
How an accordion behaves for every person, input and setting, so it's accessible, predictable, clear in every state and adaptive.
:::

:::card{to="/docs/components/accordion/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Accordion, with one consistent, typed API that works before any script loads and follows every way a section opens.
:::

:::card{to="/docs/components/accordion/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check an accordion, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Accordion from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can open the sections and tab through them as you read.

Inkline's Accordion has the standard's names for its props and slots, and adds three props of its own: `color`, `variant` and `size`. The playground lets you change all three.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for an Accordion with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/accordion/ax#deterministic).

::inkline-example{example="accordion/AccordionPlayground" title="Accordion playground" controls :height="420"}
::

| Aspect   | Accordion                                                                                           |
| -------- | --------------------------------------------------------------------------------------------------- |
| Element  | A `<div>`, with a `<details>` for each section and a heading in its `<summary>`                     |
| Role     | The browser's own, with no `role` attribute                                                         |
| Name     | Each section's heading                                                                              |
| Keyboard | `Tab` to each header, and `Enter` or `Space` to open and close it                                   |
| States   | Open and closed, from `open`, along with hover and focus                                            |
| Parts    | In each section, a trigger with the heading and an icon, and the content with its body              |
| Pattern  | [`<details>`](https://html.spec.whatwg.org/multipage/interactive-elements.html) in HTML, and the APG's [Accordion](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/) for its headings and keys |
| WCAG 2.2 | 1.1.1, 1.3.1, 1.4.3, 1.4.11, 2.1.1, 2.4.6, 2.4.7, 2.5.8 and 4.1.2, among others                     |

An accordion hides content, so it's the wrong place for anything everyone needs to read. [Accordion or something else?](/docs/components/accordion/ux#accordion-or-something-else) says when to pick one.

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. An accordion meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Accordion, so they're the ones to check when you build or review one. **Usage** rules are met by the pages that use it, like writing headings that say what's inside, so they're the ones to check when you review a screen. **Both** rules need the two to work together, like the heading's level: the Accordion gives every section the one you pick, as long as you pick one that fits the page.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and about a quarter of the rules rest on it and name the success criteria behind them. A few come from **HTML**, **WAI-ARIA** and the **APG**. The rest are our own **Open Components** rules, like printing every section.

Where a rule goes further than WCAG asks at level AA, its basis says so. Some come from level **AAA**, like opening with no animation for people who ask for less motion. A rule that asks for more than its criterion says **beyond**, like opening a section that has an error in it. WCAG would let the page say it in other ways.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/accordion/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/accordion/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/accordion/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/accordion/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves.

It's two components, and the styles for both are in `AccordionItem.vue`. It reads the same theme tokens as the Button, so copy [`tokens.css`](/docs/components/button#reference-implementation) from the Button's reference implementation into your theme too.

The tests are in `Accordion.test.ts`. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [Accordion.vue]
<script lang="ts">
import type { InjectionKey } from "vue";

export interface AccordionProps {
  /** The level of every section's heading, which fits the page's outline: 3 under a section's `<h2>`. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Opens one section at a time. The sections share it as their HTML `name`, so give each Accordion on a page its own. Leave it out, and people can open as many as they like. */
  name?: string;
}

/** What the Accordion shares with its sections, which they read from it rather than from props of their own. */
export interface AccordionContext {
  readonly headingLevel: NonNullable<AccordionProps["headingLevel"]>;
  readonly name: string | undefined;
}

export const accordionKey: InjectionKey<AccordionContext> = Symbol("Accordion");
</script>

<script setup lang="ts">
import { provide } from "vue";

const { headingLevel = 3, name } = defineProps<AccordionProps>();

defineSlots<{
  /** The sections, one AccordionItem for each. */
  default?: () => unknown;
}>();

// Getters, so the sections read the Accordion's props as they are on every render.
provide(accordionKey, {
  get headingLevel() {
    return headingLevel;
  },
  get name() {
    return name;
  },
});
</script>

<template>
  <div class="accordion">
    <slot />
  </div>
</template>
```

```vue [AccordionItem.vue]
<script setup lang="ts">
import { inject, nextTick, onMounted, useTemplateRef } from "vue";
import { accordionKey } from "./Accordion.vue";

export interface AccordionItemProps {
  /** The section's heading, when it's plain text. The `headingContent` slot takes precedence. */
  heading?: string;
}

const { heading } = defineProps<AccordionItemProps>();

/** Whether the section is open, which `v-model:open` binds. Without it, the section keeps its own state, and `open` is where it starts. */
const open = defineModel<boolean>("open", { default: false });

defineSlots<{
  /** What the section holds, which shows while it's open. */
  default?: () => unknown;
  /** The heading, when it's more than plain text. Nothing people can press goes in it, since the whole header is one control. */
  headingContent?: () => unknown;
}>();

const accordion = inject(accordionKey, undefined);

const root = useTemplateRef<HTMLDetailsElement>("root");
const trigger = useTemplateRef<HTMLElement>("trigger");

// Opening a section closes the one with the same `name`. If that one was above, everything moves
// up, and the header people just pressed can be off the screen. By the next frame the browser has
// opened and closed both, and hasn't drawn them yet, so people never see the header leave.
// `nearest` scrolls only when it has to, and leaves room for `scroll-padding`, like under a
// sticky header. Enter and Space are clicks too. Find in page and links scroll on their own.
function onPress() {
  if (!accordion?.name) {
    return;
  }
  requestAnimationFrame(() => {
    if (root.value?.open) {
      trigger.value?.scrollIntoView({ block: "nearest" });
    }
  });
}

// The browser opens and closes the section, for a press, a key, find in page, a link to
// something inside it, or another section with the same `name`. It fires `toggle` for all of
// them, a moment later, so `open` follows whichever it was. The event can come after the section
// is gone from the page, so this reads the element from it.
async function onToggle(event: Event) {
  const details = event.currentTarget as HTMLDetailsElement;
  open.value = details.open;

  // An app that binds `open` can keep it as it was, and the section then goes back to it.
  await nextTick();
  details.open = open.value;
}

onMounted(() => {
  const details = root.value;
  // The section works before this script loads, so people may have opened or closed it already.
  open.value = details?.open ?? open.value;

  if (import.meta.env.DEV && !trigger.value?.textContent?.trim()) {
    console.warn("[AccordionItem] has no heading: give it one that says what's inside.", details);
  }
});
</script>

<template>
  <!-- <summary> has its role, its state and its keys from the browser. A `role` or an `aria-expanded`
       of ours could only disagree with them, so there's neither. The chevron repeats the state for
       the eye, so it's hidden from assistive technologies.

       `open` is bound as an object, since Vue sets a plain `:open` again as it hydrates the
       server's markup, and that would close a section people had already opened. -->
  <details ref="root" class="accordion-item" :name="accordion?.name" v-bind="{ open }" @toggle="onToggle">
    <summary ref="trigger" data-slot="trigger" @click="onPress">
      <component :is="`h${accordion?.headingLevel ?? 3}`" data-slot="heading">
        <slot name="headingContent">{{ heading }}</slot>
      </component>
      <svg data-slot="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
    </summary>
    <div data-slot="content">
      <div data-slot="body">
        <slot />
      </div>
    </div>
  </details>
</template>

<style>
/* These styles aren't scoped, since the Accordion's variables live here too, beside what reads
   them. The layers are in Tailwind CSS's order. The Accordion's styles go in `components`, so
   they win over the resets in `base`, and give way to utilities and to any style outside a
   layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  /* On the Accordion, so one class on it restyles every section, and on a section without one. */
  .accordion,
  .accordion-item:not(.accordion .accordion-item) {
    /* Decoration: the headings and the icons mark the sections, so it doesn't need 3:1. */
    --accordion--border-color: color-mix(in srgb, currentColor 20%, transparent);
    --accordion--padding-inline: 0.5rem;
    /* As tall as a finger needs, with one line of text. */
    --accordion--trigger--min-height: 2.75rem;
    --accordion--trigger--padding-block: 0.75rem;
    --accordion--trigger--hover--background: color-mix(in srgb, currentColor 6%, transparent);
    --accordion--icon--size: 1rem;
    --accordion--body--padding-block: 0.25rem 1rem;
    --accordion--duration: 200ms;

    box-sizing: border-box;
    min-width: 0;
    color: var(--color--neutral-text);
    font-family: inherit;
    font-size: 0.875rem;
    line-height: 1.5;
  }

  /* Borders, since forced colors mode keeps them and drops backgrounds and shadows. */
  .accordion-item + .accordion-item {
    border-block-start: 1px solid var(--accordion--border-color);
  }

  /* The header. All of it is the control, and it grows with its heading. */
  .accordion-item > [data-slot="trigger"] {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    box-sizing: border-box;
    min-height: var(--accordion--trigger--min-height);
    padding: var(--accordion--trigger--padding-block) var(--accordion--padding-inline);
    cursor: pointer;
    /* The browser's own marker, which the icon replaces. */
    list-style: none;
  }
  .accordion-item > [data-slot="trigger"]::-webkit-details-marker {
    display: none;
  }
  .accordion-item > [data-slot="trigger"] > [data-slot="heading"] {
    flex: 1;
    /* Long words wrap rather than push the icon out. */
    min-width: 0;
    margin: 0;
    color: inherit;
    font-size: inherit;
    font-weight: 600;
    line-height: inherit;
    overflow-wrap: break-word;
  }
  .accordion-item > [data-slot="trigger"] > [data-slot="icon"] {
    flex-shrink: 0;
    width: var(--accordion--icon--size);
    height: var(--accordion--icon--size);
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .accordion-item > [data-slot="content"] {
    /* Clips the body while the height moves, in a row that can get shorter than it. */
    min-height: 0;
    overflow: hidden;
  }
  .accordion-item > [data-slot="content"] > [data-slot="body"] {
    /* Inside the clip, so there's room for the focus ring of a link at the edge. */
    padding-block: var(--accordion--body--padding-block);
    padding-inline: var(--accordion--padding-inline);
    overflow-wrap: break-word;
  }

  /* States, all of them read from the browser's own. Down is closed, and up is open. */
  .accordion-item[open] > [data-slot="trigger"] > [data-slot="icon"] {
    rotate: 180deg;
  }
  .accordion-item > [data-slot="trigger"]:focus-visible {
    /* Inside the header, so the sections around it never cover it. */
    outline: 2px solid var(--color--focus);
    outline-offset: -2px;
  }
  @media (hover: hover) {
    .accordion-item > [data-slot="trigger"]:hover {
      background-color: var(--accordion--trigger--hover--background);
    }
  }

  /* The height, on the box the browser wraps the content in, whose one row goes from nothing to
     as tall as the content. A closed section stays `content-visibility: hidden`, which is what
     keeps it from focus and from screen readers. A browser without ::details-content leaves
     this out, and opens and closes with no animation. */
  .accordion-item::details-content {
    display: grid;
    grid-template-rows: 0fr;
  }
  .accordion-item[open]::details-content {
    grid-template-rows: 1fr;
  }
  @media screen and (prefers-reduced-motion: no-preference) {
    .accordion-item > [data-slot="trigger"] > [data-slot="icon"] {
      transition: rotate var(--accordion--duration);
    }
    /* Not with a `name`: the section closing above would keep moving the header people pressed. */
    .accordion-item:not([name], [open])::details-content {
      /* The content stays drawn until it has closed. */
      transition:
        grid-template-rows var(--accordion--duration),
        content-visibility var(--accordion--duration) allow-discrete;
    }
    /* It grows for a press, when its header has the pointer or the focus. For a link into it or
       for find in page it opens at once, since the browser scrolls to the content right away,
       and content that's still growing would leave people somewhere else. */
    .accordion-item[open]:not([name])::details-content {
      transition: grid-template-rows 0s;
    }
    .accordion-item[open]:not([name]):has(> [data-slot="trigger"]:is(:hover, :focus))::details-content {
      transition-duration: var(--accordion--duration);
    }
  }

  /* On paper nobody can open a section, so they all print. */
  @media print {
    .accordion-item::details-content {
      grid-template-rows: 1fr;
      content-visibility: visible;
    }
  }

  /* With more contrast, the dividers are drawn in the text color at full strength. */
  @media (prefers-contrast: more) {
    .accordion-item + .accordion-item {
      --accordion--border-color: currentColor;
    }
  }

  /* Forced colors mode draws the dividers and the icon in the system's own colors, and the
     focus ring in Highlight. */
  @media (forced-colors: active) {
    .accordion-item > [data-slot="trigger"]:focus-visible {
      outline-color: Highlight;
    }
  }
}
</style>
```

```ts [Accordion.test.ts]
import { fireEvent, render, screen, waitFor } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import type { VNode } from "vue";
import { renderToString } from "vue/server-renderer";
import Accordion from "./Accordion.vue";
import type { AccordionProps } from "./Accordion.vue";
import AccordionItem from "./AccordionItem.vue";

const DELIVERY = "How long does delivery take?";
const RETURNS = "Can I return something?";

const link = (): VNode => h("a", { href: "/orders" }, "Track your order");
const sections = () => [
  h(AccordionItem, { heading: DELIVERY }, () => ["Two to four working days. ", link()]),
  h(AccordionItem, { heading: RETURNS }, () => "Yes, within 30 days."),
];
const renderAccordion = (props: AccordionProps = {}, items: () => Array<VNode> = sections) =>
  render({ render: () => h(Accordion, props, items) });

const header = (name: string) => screen.getByRole("heading", { name }).closest("summary")!;
const section = (name: string) => header(name).closest("details")!;

// jsdom opens and closes a <details> on a click on its <summary>, and fires `toggle`. It has
// no layout, no keys for a <summary> and no groups by `name`, so the checklist checks those in
// a browser. A key is a click there too, as in every browser.
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("Accordion", () => {
  it("accordion/native-disclosure: is a <details> per section, whose first child is its <summary>, with no role or aria-expanded", () => {
    const { container } = renderAccordion();

    const items = [...container.querySelectorAll(".accordion > details")];
    expect(items).toHaveLength(2);
    for (const item of items) {
      expect(item.firstElementChild?.tagName).toBe("SUMMARY");
    }
    expect(container.querySelector("[role], [aria-expanded], [aria-controls], [tabindex]")).not.toBeInTheDocument();
  });

  it("accordion/state-icon: has an icon that's hidden from assistive technologies", () => {
    renderAccordion();

    const icon = header(DELIVERY).querySelector("[data-slot='icon']");
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(header(DELIVERY).lastElementChild).toBe(icon);
  });

  it("accordion/heading: holds one heading in each header, and nothing else people can press", () => {
    renderAccordion();

    for (const name of [DELIVERY, RETURNS]) {
      expect(header(name).querySelectorAll("h1, h2, h3, h4, h5, h6")).toHaveLength(1);
      expect(header(name).querySelector("a, button, input, select, textarea, [tabindex]")).not.toBeInTheDocument();
    }
  });

  it("accordion/heading: takes a heading that's more than plain text from headingContent, over heading", () => {
    renderAccordion({}, () => [
      h(AccordionItem, { heading: "Plain" }, { headingContent: () => ["Returns ", h("em", "in the EU")] }),
    ]);

    expect(screen.getByRole("heading", { name: "Returns in the EU" })).toBeInTheDocument();
    expect(screen.queryByText("Plain")).not.toBeInTheDocument();
  });

  it("accordion/heading-level: gives every section the Accordion's level, and level 3 by default", async () => {
    const { rerender } = render(Accordion, { slots: { default: sections } });
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);

    await rerender({ headingLevel: 2 });
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(2);
    expect(screen.queryByRole("heading", { level: 3 })).not.toBeInTheDocument();
  });

  it("accordion/heading-level: falls back to level 3 for a section without an Accordion", () => {
    render(AccordionItem, { props: { heading: DELIVERY } });

    expect(screen.getByRole("heading", { name: DELIVERY, level: 3 })).toBeInTheDocument();
    expect(section(DELIVERY)).not.toHaveAttribute("name");
  });

  it("accordion/no-region: doesn't make a section's content a landmark", async () => {
    renderAccordion();
    await userEvent.click(header(DELIVERY));

    expect(section(DELIVERY).querySelector("[role='region'], section, [aria-labelledby]")).not.toBeInTheDocument();
  });

  it("accordion/several-open: keeps a section open as another opens", async () => {
    renderAccordion();

    await userEvent.click(header(DELIVERY));
    await userEvent.click(header(RETURNS));
    expect(section(DELIVERY).open).toBe(true);
    expect(section(RETURNS).open).toBe(true);
    expect(section(DELIVERY)).not.toHaveAttribute("name");
  });

  it("accordion/several-open: gives every section the Accordion's name, for the browser to open one at a time", () => {
    renderAccordion({ name: "help" });

    expect(section(DELIVERY)).toHaveAttribute("name", "help");
    expect(section(RETURNS)).toHaveAttribute("name", "help");
  });

  describe("accordion/header-in-view", () => {
    // jsdom has no layout, so this only checks when the header is scrolled to. That it
    // stays on screen is checked in a browser.
    const scrolled = () => {
      const scrollIntoView = vi.fn();
      Element.prototype.scrollIntoView = scrollIntoView;
      return scrollIntoView;
    };

    it("scrolls to a pressed header with a name, only as far as it takes", async () => {
      const scrollIntoView = scrolled();
      renderAccordion({ name: "help" });

      await userEvent.click(header(RETURNS));
      await waitFor(() => expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ block: "nearest" }));
      expect(scrollIntoView.mock.contexts[0]).toBe(header(RETURNS));
    });

    it("never scrolls without a name, or for a section that closed or that nobody pressed", async () => {
      const nextFrame = () => new Promise((resolve) => {
          requestAnimationFrame(resolve);
        });
      const scrollIntoView = scrolled();
      const { unmount } = renderAccordion();
      await userEvent.click(header(RETURNS));
      await nextFrame();
      unmount();

      renderAccordion({ name: "help" });
      section(RETURNS).open = true;
      await fireEvent(section(RETURNS), new Event("toggle"));
      await userEvent.click(header(RETURNS));
      await nextFrame();
      expect(section(RETURNS).open).toBe(false);
      expect(scrollIntoView).not.toHaveBeenCalled();
    });
  });

  it("accordion/no-arrow-keys: leaves the arrow keys, Home and End to the page", async () => {
    renderAccordion();
    header(DELIVERY).focus();

    for (const key of ["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End"]) {
      const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
      header(DELIVERY).dispatchEvent(event);
      await nextTick();
      expect(event.defaultPrevented).toBe(false);
      expect(header(DELIVERY)).toHaveFocus();
      expect(section(DELIVERY).open).toBe(false);
    }
  });

  describe("accordion/controllable", () => {
    it("keeps its own state, and starts open with open", async () => {
      renderAccordion({}, () => [h(AccordionItem, { heading: DELIVERY, open: true }), h(AccordionItem, { heading: RETURNS })]);
      expect(section(DELIVERY).open).toBe(true);
      expect(section(RETURNS).open).toBe(false);

      await userEvent.click(header(DELIVERY));
      await fireEvent(section(DELIVERY), new Event("toggle"));
      expect(section(DELIVERY).open).toBe(false);
    });

    it("follows v-model:open, and keeps it in step with every way the browser opens a section", async () => {
      const open = ref(false);
      render({
        render: () =>
          h(AccordionItem, { heading: DELIVERY, open: open.value, "onUpdate:open": (value: boolean) => (open.value = value) }),
      });

      open.value = true;
      await nextTick();
      expect(section(DELIVERY).open).toBe(true);

      await userEvent.click(header(DELIVERY));
      await waitFor(() => expect(open.value).toBe(false));

      // What find in page and a link into the section do.
      section(DELIVERY).open = true;
      await waitFor(() => expect(open.value).toBe(true));
    });

    it("goes back to the app's value when the app keeps it as it was", async () => {
      const onUpdate = vi.fn();
      render({ render: () => h(AccordionItem, { heading: DELIVERY, open: true, "onUpdate:open": onUpdate }) });

      await userEvent.click(header(DELIVERY));
      await waitFor(() => expect(onUpdate).toHaveBeenCalledWith(false));
      await waitFor(() => expect(section(DELIVERY).open).toBe(true));
    });
  });

  it("stays quiet when a section leaves the page right after it's pressed, before the browser says it opened", async () => {
    const onError = vi.fn();
    const shown = ref(true);
    const { container } = render(
      { render: () => (shown.value ? h(AccordionItem, { heading: DELIVERY }) : null) },
      { global: { config: { errorHandler: onError } } },
    );
    const details = section(DELIVERY);
    const toggled = new Promise((resolve) => {
      details.addEventListener("toggle", resolve);
    });

    details.open = true;
    shown.value = false;
    await toggled;
    expect(container.querySelector("details")).not.toBeInTheDocument();
    expect(onError).not.toHaveBeenCalled();
  });

  describe("accordion/works-without-script", () => {
    const app = (open = ref(false)) =>
      createSSRApp({
        render: () =>
          h(Accordion, () =>
            h(AccordionItem, { heading: DELIVERY, open: open.value, "onUpdate:open": (value: boolean) => (open.value = value) }, () => "Two to four working days."),
          ),
      });

    it("opens and closes from the server's markup alone", async () => {
      document.body.innerHTML = await renderToString(app());

      await userEvent.click(header(DELIVERY));
      expect(section(DELIVERY).open).toBe(true);
      await userEvent.click(header(DELIVERY));
      expect(section(DELIVERY).open).toBe(false);
      document.body.innerHTML = "";
    });

    it("keeps a section that people opened before the script loaded, and tells the app", async () => {
      // Vue points out in development that the page isn't as the server sent it, which is the point here.
      vi.spyOn(console, "warn").mockImplementation(() => {});
      vi.spyOn(console, "error").mockImplementation(() => {});
      const root = document.createElement("div");
      document.body.append(root);
      root.innerHTML = await renderToString(app());
      await userEvent.click(header(DELIVERY));

      const open = ref(false);
      const client = app(open);
      client.mount(root);
      await nextTick();
      expect(open.value).toBe(true);
      expect(section(DELIVERY).open).toBe(true);
      client.unmount();
      root.remove();
    });
  });

  it("accordion/root-element: puts attributes, listeners and refs on the <div> and on each <details>", async () => {
    const onToggle = vi.fn();
    const accordion = ref<{ $el: HTMLElement }>();
    const item = ref<{ $el: HTMLElement }>();
    const { container } = render({
      render: () =>
        h(Accordion, { ref: accordion, id: "help", class: "wide" }, () =>
          h(AccordionItem, { ref: item, id: "delivery", class: "first", lang: "en", heading: DELIVERY, onToggle }),
        ),
    });

    expect(accordion.value?.$el).toBe(container.firstElementChild);
    expect(container.firstElementChild).toHaveAttribute("id", "help");
    expect(container.firstElementChild).toHaveClass("accordion", "wide");
    expect(item.value?.$el).toBe(section(DELIVERY));
    expect(section(DELIVERY)).toHaveAttribute("id", "delivery");
    expect(section(DELIVERY)).toHaveAttribute("lang", "en");
    expect(section(DELIVERY)).toHaveClass("accordion-item", "first");
    await userEvent.click(header(DELIVERY));
    await waitFor(() => expect(onToggle).toHaveBeenCalledOnce());
  });

  it("accordion/dev-warnings: warns in development about a section with no heading, and only then", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    renderAccordion();
    expect(warn).not.toHaveBeenCalled();

    renderAccordion({}, () => [h(AccordionItem, () => "Two to four working days.")]);
    expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("no heading"), expect.any(HTMLDetailsElement));
  });

  it("accordion/dev-warnings: stays quiet in production", () => {
    vi.stubEnv("DEV", false);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    renderAccordion({}, () => [h(AccordionItem, () => "Two to four working days.")]);
    expect(warn).not.toHaveBeenCalled();
  });

  it("accordion/found-by-heading: finds a section by its heading, open or closed, and opens it from there", async () => {
    renderAccordion();

    const heading = screen.getByRole("heading", { name: DELIVERY });
    await userEvent.click(heading);
    expect(section(DELIVERY).open).toBe(true);
    expect(screen.getByRole("heading", { name: DELIVERY })).toBe(heading);
  });

  it("accordion/deterministic-dom: renders the same markup every time, with no generated ids", () => {
    const first = renderAccordion({ name: "help" }).container.innerHTML;
    const { container } = renderAccordion({ name: "help" });

    expect(container.innerHTML).toBe(first);
    expect(container.innerHTML).not.toMatch(/\s(id|for|aria-controls|aria-labelledby)=/);
  });

  it("accordion/data-attributes: marks its parts with data-slot, in a fixed order, and its state with open alone", async () => {
    renderAccordion();

    const parts = () => [...section(RETURNS).querySelectorAll("[data-slot]")].map((part) => part.getAttribute("data-slot"));
    expect(parts()).toEqual(["trigger", "heading", "icon", "content", "body"]);
    const closed = section(RETURNS).outerHTML;
    await userEvent.click(header(RETURNS));
    expect(section(RETURNS)).toHaveAttribute("open");
    expect(section(RETURNS).outerHTML.replace(' open=""', "")).toBe(closed);
  });
});
```
:::
::

## Sources

We read all of these on December 22, 2026.

- [HTML Standard: Interactive elements](https://html.spec.whatwg.org/multipage/interactive-elements.html), for `<details>`, a heading in `<summary>`, `name` and its warning about opening one section at a time
- [HTML Accessibility API Mappings](https://w3c.github.io/html-aam/index.html), for the roles browsers give `<summary>`
- [ARIA in HTML](https://www.w3.org/TR/html-aria/) and [its pull request #435](https://github.com/w3c/html-aria/pull/435), for why `<summary>` takes no `role` and no `aria-expanded`
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), for a section's state
- [Understanding SC 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [SC 2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), for what WCAG asks, and doesn't, of a link in a closed section
- [Understanding SC 3.3.1: Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html), for errors in a closed section
- [WAI-ARIA Authoring Practices: Accordion](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/), for the heading around each header, the keys, and when a panel shouldn't be a region
- [W3C issue 553: the roles screen readers say for `<summary>`](https://github.com/w3c/html-aria/issues/553), one person's test from September 2025
- [The state of details](https://hellogreg.org/posts/the-state-of-details/), for headings in `<summary>`, updated in mid-2026
- [TetraLogical: Accessible components library, compatibility](https://tetralogical.com/resources/accessible-components-library/compatibility/), for the heading with VoiceOver and TalkBack
- [APG issue 3391](https://github.com/w3c/aria-practices/issues/3391) and [Freedom Scientific issue 105](https://github.com/FreedomScientific/VFO-standards-support/issues/105), for the heading that JAWS used to drop
- [Chrome for Developers: Accordion](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/accordion), for the arrow keys, the icon's place and its account of JAWS and TalkBack
- [GOV.UK Design System: Accordion](https://design-system.service.gov.uk/components/accordion/), for when not to use one, disabled sections and "Show all sections"
- [NN/g: Accordions on desktop](https://www.nngroup.com/articles/accordions-on-desktop/) and [Accordion icons](https://www.nngroup.com/articles/accordion-icons/), for when content should show, and which icon to use
- [Eric Eggert: Exclusive accordions](https://yatil.net/blog/exclusive-accordions), for how closing a section moves the page
- [CSS Working Group issue 2084](https://github.com/w3c/csswg-drafts/issues/2084) and [Collapsed details in print and find in page](https://sennenac.com/writing/collapsed-details-hidden-print-pdf-find/), for printing closed sections
- [MDN: ::details-content](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/::details-content) and [forced-colors](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors), for the animated height and for what stays in a contrast theme
- [caniuse: `name` on `<details>`](https://caniuse.com/mdn-html_elements_details_name) and [find in page](https://caniuse.com/mdn-html_elements_details_search_match_opens), for the browser versions
