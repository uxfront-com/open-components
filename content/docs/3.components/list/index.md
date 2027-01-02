---
title: List
description: How to build a list that says how many things it holds, opens a row wherever people press it and keeps their place as rows come and go.
seo:
  title: "Accessible List - Guidelines"
navigation:
  title: Overview
  category: Data display
---

Lists hold things of one kind, like messages, members or files. People read down the rows, find the one they want, and open it or act on it.

Everyone has built one, and most lose something on the way. Think of a list that a screen reader reads as loose text, with no sign of how many rows there are, a row that opens when people meant to press "Remove", or a "Load more" button that leaves keyboard users under rows they haven't read.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/list/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a list looks, from the parts of a row and its three sizes to its lines, its current row, its states and its tokens.
:::

:::card{to="/docs/components/list/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a list behaves for every person, from when to use one and how a row is pressed to loading more, removing rows and where focus goes.
:::

:::card{to="/docs/components/list/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the List, with one typed array of rows, a slot for each part and no state or events to manage.
:::

:::card{to="/docs/components/list/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a list, from its role and its current row to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the List from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can press the rows, load more of them and remove them as you read.

Inkline's List has the standard's names for its props and slots. Nobody has tried it with a screen reader yet.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a List with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/list/ax#deterministic).

With Astro picked, the examples look the same and their links work. Their buttons do nothing, since Inkline's Astro preview runs no client code. The playground shows React there.

Things that people compare belong in a [Table](/docs/components/table), and things that people pick in a [Checkbox Group](/docs/components/checkbox-group). [Which one to use](/docs/components/list/ux#which-one-to-use) says how to tell.

In the playground, type `alan` into `current` to mark a row as the current one. The panel has controls for the Avatars and the Buttons in the rows too. On a phone, it goes under the list.

::inkline-example{example="list/ListPlayground" title="List playground" controls :height="420"}
::

| Aspect   | List                                                                                          |
| -------- | --------------------------------------------------------------------------------------------- |
| Element  | A `<ul>` with an `<li>` for each row, or an `<ol>` when the order means something             |
| Role     | `list`, always set                                                                            |
| Name     | A heading on the page, or its `label`                                                         |
| A row    | A picture, a label, a description, a detail and actions. Only the label is required           |
| Pressing | The label is a link or a button, stretched over the row. The actions sit above it             |
| Current  | `aria-current` on the row's link or button, and a bar at the row's start edge                 |
| Keyboard | `Tab` reaches a row's link or button, then its actions. There are no other keys               |
| Focus    | Never moves on its own. The page moves it after a load and after a removal                    |
| Sizes    | `sm`, `md` and `lg`, with lines between rows if you want them                                 |
| WCAG 2.2 | 1.1.1, 1.3.1, 1.3.2, 1.4.1, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.3, 2.4.4, 2.4.6, 2.4.7, 2.5.7, 2.5.8, 4.1.2 and 4.1.3 |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A list meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the List, so they're the ones to check when you build or review one. **Usage** rules are met by the page around it, like moving focus after a load, so they're the ones to check when you review a screen.

**Both** rules need the two to work together. The List can take a name for example, and only your page can give it one.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and about half the rules rest on it and name the success criteria behind them. One comes from **HTML** and one from **WAI-ARIA**. The rest are our own **Open Components** rules, like never loading more on scroll.

A rule that asks for more than its criterion says **beyond** in its basis. There are four: `list/list-role`, `list/named`, `list/label-says-it` and `list/action-names`.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/list/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/list/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/list/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/list/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves: a list role that's always there, one link or button for each row, and actions that sit above it.

It's one file, and it needs only the Button's [`tokens.css`](/docs/components/button#reference-implementation) in your theme.

The tests are in `List.test.ts`, each named after the rule it checks. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`. Three of them press the buttons of two small pages in the same file, for [loading more](/docs/components/list/ux#load-more) and [removing a row](/docs/components/list/ux#remove-a-row).

:::code-collapse
::::code-group
```vue [List.vue]
<script lang="ts">
/** One row. Your own fields can sit beside these, and the slots get them all. */
export interface ListItem {
  /** Tells the row from every other one in the list, and is what `current` holds. */
  id: string;
  /** What the row is about, like a person's name. It names the row's link, and it's all a row needs. */
  label: string;
  /** A line or two under the label. */
  description?: string;
  /** A short detail at the end of the row, like a time or a count. */
  meta?: string;
  /** Makes the label a link, and stretches it over the row. */
  href?: string;
}

export interface ListProps<Item extends ListItem = ListItem> {
  /** The rows, in the order they show. */
  items: Array<Item>;
  /** Names the list for screen readers, like "Members". A visible heading is better, through `ariaLabelledby`. */
  label?: string;
  /** The `id` of the heading that names the list, in place of `label`. */
  ariaLabelledby?: string;
  /** `ol` when the order means something, like a ranking. */
  element?: "ul" | "ol";
  /** The `id` of the row people are on. */
  current?: string;
  size?: "sm" | "md" | "lg";
  /** Draws a line between rows. It's decoration. */
  divided?: boolean;
}
</script>

<script setup lang="ts" generic="Item extends ListItem">
const { items, label, ariaLabelledby, element = "ul", current, size = "md", divided = false } = defineProps<ListProps<Item>>();

defineSlots<{
  /** A picture or an icon before the text. Hide it from screen readers when it repeats the label. */
  media?: (props: { item: Item }) => unknown;
  /** The label, when it's more than text: your router's link or a `<button>`, which stretches over the row too. */
  labelContent?: (props: { item: Item }) => unknown;
  /** The description, when it's more than text. */
  description?: (props: { item: Item }) => unknown;
  /** The detail at the end of the row, when it's more than text, like a Badge. */
  meta?: (props: { item: Item }) => unknown;
  /** One or two buttons that act on the row. They sit above the stretched link, so each does only its own job. */
  actions?: (props: { item: Item }) => unknown;
}>();
</script>

<template>
  <!-- Safari drops the role of a list without bullets, on purpose, unless it's set. -->
  <component
    :is="element"
    class="list"
    role="list"
    :aria-label="ariaLabelledby ? undefined : label"
    :aria-labelledby="ariaLabelledby"
    :data-size="size"
    :data-divided="divided ? '' : undefined"
  >
    <!-- Keyed by its id, so adding rows or changing the current one keeps the others, and the focus in them. -->
    <li v-for="item in items" :key="item.id" data-slot="item" :data-current="item.id === current ? '' : undefined">
      <div v-if="$slots.media" data-slot="media">
        <slot name="media" :item="item" />
      </div>
      <div data-slot="content">
        <div data-slot="label">
          <a v-if="item.href" data-slot="link" :href="item.href" :aria-current="item.id === current ? 'page' : undefined">
            <slot name="labelContent" :item="item">{{ item.label }}</slot>
          </a>
          <slot v-else name="labelContent" :item="item">{{ item.label }}</slot>
        </div>
        <div v-if="$slots.description || item.description" data-slot="description">
          <slot name="description" :item="item">{{ item.description }}</slot>
        </div>
      </div>
      <div v-if="$slots.meta || item.meta" data-slot="meta">
        <slot name="meta" :item="item">{{ item.meta }}</slot>
      </div>
      <div v-if="$slots.actions" data-slot="actions">
        <slot name="actions" :item="item" />
      </div>
    </li>
  </component>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The list's styles go in `components`, so a
   class of yours that sets its variables wins without any specificity tricks. */
@layer theme, base, components, utilities;

@layer components {
  .list {
    --list--padding: 0.75rem;
    --list--gap: 0.75rem;
    --list--font-size: 0.875rem;
    --list--media--size: 2.5rem;
    /* The text's color at 75%, which has 4.5:1 on a pressed row too. */
    --list--muted-color: color-mix(in srgb, var(--color--neutral-text) 75%, transparent);
    /* A line between rows is decoration, since the space already separates them, so it doesn't need 3:1. */
    --list--divider--color: color-mix(in srgb, var(--color--neutral-text) 15%, transparent);
    --list--current--color: var(--color--primary);
    --list--radius: 0.375rem;

    /* Keeps the actions' z-index inside the list, so they can't cover a sticky header. */
    isolation: isolate;
    box-sizing: border-box;
    /* In a grid or a flex row, it can get narrower than its content, rather than overflow. */
    min-width: 0;
    margin: 0;
    padding: 0;
    color: var(--color--neutral-text);
    font-family: inherit;
    font-size: var(--list--font-size);
    line-height: 1.5;
    list-style: none;
  }
  .list[data-size="sm"] {
    --list--padding: 0.5rem;
    --list--gap: 0.5rem;
    --list--font-size: 0.8125rem;
    --list--media--size: 1.75rem;
  }
  .list[data-size="lg"] {
    --list--padding: 1rem;
    --list--gap: 1rem;
    --list--font-size: 1rem;
    --list--media--size: 3rem;
  }

  .list > [data-slot="item"] {
    /* The containing block of the stretched link. */
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--list--gap);
    margin: 0;
    padding: var(--list--padding);
    border-radius: var(--list--radius);
  }
  .list[data-divided] {
    /* A tint with round corners would leave a gap at each end of a line. */
    --list--radius: 0;
  }
  /* A border of the row, so nothing extra lands in the list. */
  .list[data-divided] > [data-slot="item"] + [data-slot="item"] {
    border-block-start: 1px solid var(--list--divider--color);
  }

  /* Parts. The text gets the space the others leave, and wraps in it, however long a word is. */
  .list > [data-slot="item"] > [data-slot="content"] {
    flex: 1 1 0;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .list > [data-slot="item"] > :is([data-slot="media"], [data-slot="actions"]) {
    flex: none;
  }
  .list > [data-slot="item"] > [data-slot="media"] > :slotted(:is(svg, img)) {
    display: block;
    width: var(--list--media--size);
    height: var(--list--media--size);
    object-fit: cover;
  }
  .list > [data-slot="item"] > [data-slot="content"] > [data-slot="label"] {
    font-weight: 500;
  }
  .list > [data-slot="item"] > [data-slot="content"] > [data-slot="description"],
  .list > [data-slot="item"] > [data-slot="meta"] {
    color: var(--list--muted-color);
  }
  /* It keeps to its words' width, up to a share of the row, so a long one wraps and leaves the label its space. */
  .list > [data-slot="item"] > [data-slot="meta"] {
    flex: none;
    max-width: 40%;
    font-size: 0.875em;
    overflow-wrap: anywhere;
  }
  .list > [data-slot="item"] > [data-slot="actions"] {
    display: flex;
    gap: 0.25rem;
  }

  /* The label's link or button, the List's own or one in the `labelContent` slot, stretches over
     the row with a pseudo-element. Pressing anywhere on the row presses it, and its name stays the label. */
  .list > [data-slot="item"] > [data-slot="content"] > [data-slot="label"] :deep(:is(a[href], button)) {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: start;
    text-decoration: none;
    outline: none;
  }
  .list > [data-slot="item"] > [data-slot="content"] > [data-slot="label"] :deep(button:enabled) {
    cursor: pointer;
  }
  .list > [data-slot="item"] > [data-slot="content"] > [data-slot="label"] :deep(:is(a[href], button))::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: var(--list--radius);
  }
  /* Everything else people can press sits above it, so it does what it says and nothing more. */
  .list > [data-slot="item"] > [data-slot="actions"],
  .list > [data-slot="item"] > :is([data-slot="media"], [data-slot="meta"]) :deep(:is(a[href], button, input, select, textarea, summary, [tabindex])),
  .list > [data-slot="item"] > [data-slot="content"] > [data-slot="description"] :deep(:is(a[href], button, input, select, textarea, summary, [tabindex])) {
    position: relative;
    z-index: 1;
  }

  /* The current row's bar is a border, and only the current row has one. With forced colors, a
     transparent border on the other rows would show too, and a bar made of a background would be gone. */
  .list > [data-slot="item"][data-current]::before {
    content: "";
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    border-inline-start: 3px solid var(--list--current--color);
  }

  /* States. Only a row with a link or a button in its label has any, and the pointer has to be over
     that one, not over an action. The ring goes around the row, inside its edge, so no other row covers it. */
  .list > [data-slot="item"] > [data-slot="content"] > [data-slot="label"] :deep(:is(a[href], button):focus-visible)::after {
    outline: 2px solid var(--color--focus);
    outline-offset: -2px;
  }
  @media (hover: hover) {
    .list > [data-slot="item"]:has(> [data-slot="content"] > [data-slot="label"] :is(a[href], button:enabled):hover) {
      background-color: color-mix(in srgb, var(--color--neutral-text) 5%, transparent);
    }
  }
  .list > [data-slot="item"]:has(> [data-slot="content"] > [data-slot="label"] :is(a[href], button:enabled):active) {
    background-color: color-mix(in srgb, var(--color--neutral-text) 10%, transparent);
  }

  /* With more contrast, the lines and the quieter text are drawn at full strength. */
  @media (prefers-contrast: more) {
    .list {
      --list--muted-color: var(--color--neutral-text);
      --list--divider--color: var(--color--neutral-text);
    }
  }

  /* Forced colors replace the tint, so the label is underlined under the pointer, and the bar and the ring take the system's colors. */
  @media (forced-colors: active) {
    .list > [data-slot="item"][data-current]::before {
      border-color: Highlight;
    }
    .list > [data-slot="item"] > [data-slot="content"] > [data-slot="label"] :deep(:is(a[href], button):focus-visible)::after {
      outline-color: Highlight;
    }
    .list > [data-slot="item"] > [data-slot="content"] > [data-slot="label"] :deep(:is(a[href], button:enabled):hover) {
      text-decoration: underline;
    }
  }
}
</style>
```

```ts [List.test.ts]
import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { createSSRApp, defineComponent, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import List from "./List.vue";
import type { ListItem } from "./List.vue";

const PEOPLE = [
  { id: "ada", label: "Ada Lovelace", description: "Mathematician", meta: "Owner", href: "#ada", initials: "AL" },
  { id: "alan", label: "Alan Turing", description: "Logician", meta: "Member", href: "#alan", initials: "AT" },
  { id: "grace", label: "Grace Hopper", description: "Rear admiral", meta: "Member", href: "#grace", initials: "GH" },
];
const LABELS = PEOPLE.map(({ id, label }) => ({ id, label }));

// Every part, with two buttons in each row.
const FULL = {
  props: { items: PEOPLE, label: "Members", current: "alan" },
  slots: {
    media: ({ item }: { item: ListItem }) => h("img", { alt: "", src: `/${item.id}.jpg` }),
    actions: ({ item }: { item: ListItem }) => [
      h("button", { type: "button" }, `Message ${item.label}`),
      h("button", { type: "button" }, `Remove ${item.label}`),
    ],
  },
};

// Rows whose label is a button of the page's own, which says when it's the current one.
const withButtons = (current?: string, onPress: (id: string) => void = () => {}) => ({
  props: { items: LABELS, label: "Members", current },
  slots: {
    labelContent: ({ item }: { item: ListItem }) =>
      h(
        "button",
        { type: "button", "aria-current": item.id === current ? "true" : undefined, onClick: () => onPress(item.id) },
        item.label,
      ),
  },
});

// A page that loads its files three at a time, and moves focus to the first new row.
const FILES = ["Budget.xlsx", "Contract.pdf", "Drawings.zip", "Engine.svg", "Invoice.pdf", "Minutes.docx", "Notes.md", "Offer.pdf"];
const FilesPage = defineComponent(() => {
  const section = ref<HTMLElement>();
  const count = ref(3);
  async function loadMore() {
    const first = count.value;
    count.value = Math.min(first + 3, FILES.length);
    // The new rows have to be in the page before one of them can take focus.
    await nextTick();
    section.value?.querySelectorAll<HTMLElement>('[data-slot="link"]')[first]?.focus();
  }
  return () =>
    h("section", { ref: section }, [
      h(List, { items: FILES.slice(0, count.value).map((name) => ({ id: name, label: name, href: `#${name}` })), label: "Files" }),
      h("p", { role: "status" }, `${count.value} of ${FILES.length} files`),
      count.value < FILES.length ? h("button", { type: "button", onClick: loadMore }, "Load more") : null,
    ]);
});

// A page whose rows can be removed, with a heading in the list's place once they're gone.
const ReviewersPage = defineComponent(() => {
  const section = ref<HTMLElement>();
  const people = ref(LABELS);
  async function remove(id: string) {
    const index = people.value.findIndex((person) => person.id === id);
    people.value = people.value.filter((person) => person.id !== id);
    await nextTick();
    const buttons = section.value!.querySelectorAll<HTMLElement>('[data-slot="actions"] button');
    // The next row's button, the last one's, or the heading.
    const next = buttons[Math.min(index, buttons.length - 1)];
    (next ?? section.value!.querySelector("h2"))?.focus();
  }
  const actions = ({ item }: { item: ListItem }) =>
    h("button", { type: "button", onClick: () => remove(item.id) }, `Remove ${item.label}`);
  return () =>
    h("section", { ref: section }, [
      people.value.length
        ? h(List, { items: people.value, label: "Reviewers" }, { actions })
        : h("h2", { tabindex: -1 }, "No reviewers yet"),
    ]);
});

const parts = (element: Element) =>
  [...element.querySelectorAll("[data-slot]")].map((part) => part.getAttribute("data-slot"));

describe("List", () => {
  describe("list/list-role", () => {
    it("is a <ul> with an explicit list role, since Safari drops it from a list without bullets", () => {
      render(List, { props: { items: LABELS, label: "Members" } });
      const list = screen.getByRole("list", { name: "Members" });
      expect(list.tagName).toBe("UL");
      expect(list).toHaveAttribute("role", "list");
    });

    it("is an <ol> with the same role when the order means something", () => {
      render(List, { props: { items: LABELS, label: "Members", element: "ol" } });
      const list = screen.getByRole("list", { name: "Members" });
      expect(list.tagName).toBe("OL");
      expect(list).toHaveAttribute("role", "list");
    });
  });

  describe("list/items", () => {
    it("has an <li> for each row, in order, and nothing else", () => {
      render(List, FULL);
      const list = screen.getByRole("list");
      expect([...list.children].map((row) => row.tagName)).toEqual(["LI", "LI", "LI"]);
      const rows = within(list).getAllByRole("listitem");
      expect(rows.map((row) => within(row).getByRole("link").textContent)).toEqual(PEOPLE.map(({ label }) => label));
    });
  });

  describe("list/dividers", () => {
    it("draws lines with an attribute on the list, and adds no element", async () => {
      const { rerender } = render(List, { props: { items: LABELS, label: "Members" } });
      const list = screen.getByRole("list");
      expect(list).not.toHaveAttribute("data-divided");
      const rows = list.innerHTML;
      await rerender({ divided: true });
      expect(list).toHaveAttribute("data-divided");
      expect(list.innerHTML).toBe(rows);
    });
  });

  describe("list/named", () => {
    it("takes its name from its label", () => {
      render(List, { props: { items: LABELS, label: "Members" } });
      expect(screen.getByRole("list")).toHaveAccessibleName("Members");
    });

    it("takes its name from a heading, in place of its label", () => {
      render({
        render: () => [
          h("h2", { id: "today" }, "Today"),
          h(List, { items: LABELS, "aria-labelledby": "today", label: "Members" }),
        ],
      });
      const list = screen.getByRole("list", { name: "Today" });
      expect(list).not.toHaveAttribute("aria-label");
    });
  });

  describe("list/row-press", () => {
    it("presses the row's button or the action, never both", async () => {
      const user = userEvent.setup();
      const open = vi.fn();
      const remove = vi.fn();
      const { props, slots } = withButtons(undefined, open);
      render(List, {
        props,
        slots: {
          ...slots,
          actions: ({ item }: { item: ListItem }) =>
            h("button", { type: "button", onClick: () => remove(item.id) }, `Remove ${item.label}`),
        },
      });

      await user.click(screen.getByRole("button", { name: "Alan Turing" }));
      expect(open).toHaveBeenCalledExactlyOnceWith("alan");
      expect(remove).not.toHaveBeenCalled();

      await user.click(screen.getByRole("button", { name: "Remove Grace Hopper" }));
      expect(remove).toHaveBeenCalledExactlyOnceWith("grace");
      expect(open).toHaveBeenCalledTimes(1);
    });

    it("follows the row's link, and not from an action", async () => {
      const user = userEvent.setup();
      const followed = vi.fn((event: MouseEvent) => event.preventDefault());
      render(List, FULL);
      screen.getAllByRole("link").forEach((link) => link.addEventListener("click", followed));

      await user.click(screen.getByRole("button", { name: "Message Ada Lovelace" }));
      expect(followed).not.toHaveBeenCalled();
      await user.click(screen.getByRole("link", { name: "Ada Lovelace" }));
      expect(followed).toHaveBeenCalledTimes(1);
    });
  });

  describe("list/keyboard", () => {
    it("reaches each row's link, then its actions, with Tab and no other key", async () => {
      const user = userEvent.setup();
      render(List, FULL);
      const reached: Array<string | null> = [];
      for (let presses = 0; presses < 4; presses++) {
        await user.tab();
        reached.push(document.activeElement?.textContent ?? null);
      }
      expect(reached).toEqual(["Ada Lovelace", "Message Ada Lovelace", "Remove Ada Lovelace", "Alan Turing"]);

      await user.keyboard("{ArrowDown}{ArrowUp}{Home}{End}");
      expect(screen.getByRole("link", { name: "Alan Turing" })).toHaveFocus();
      expect(document.querySelector("[tabindex]")).toBeNull();
    });
  });

  describe("list/no-nesting", () => {
    it.each([
      ["a link", FULL],
      ["a button", { ...withButtons(), slots: { ...FULL.slots, ...withButtons().slots } }],
    ])("keeps the actions out of a row that's %s", (_, options) => {
      const { container } = render(List, options);
      expect(screen.getAllByRole("button", { name: /^Remove/ })).toHaveLength(3);
      expect(container.querySelector(":is(a, button) :is(a, button, input, select, textarea)")).toBeNull();
    });
  });

  describe("list/slots", () => {
    it("gives every slot its row, with the app's own fields", () => {
      const slot = (name: string) => vi.fn(({ item }) => `${name} ${item.initials}`);
      const slots = {
        media: slot("media"),
        labelContent: slot("label"),
        description: slot("description"),
        meta: slot("meta"),
        actions: slot("actions"),
      };
      render(List, { props: { items: PEOPLE, label: "Members" }, slots });
      const [first] = screen.getAllByRole("listitem");
      for (const name of ["media", "label", "description", "meta", "actions"]) {
        expect(first!.querySelector(`[data-slot="${name}"]`)).toHaveTextContent(`${name} AL`);
      }
      Object.values(slots).forEach((fill) => {
        expect(fill.mock.calls.map(([props]) => props.item)).toEqual(PEOPLE);
      });
    });
  });

  describe("list/router-links", () => {
    it("puts a router's link or a button where its own link goes, and adds no link around it", () => {
      render(List, {
        props: { items: LABELS, label: "Members" },
        slots: { labelContent: ({ item }: { item: ListItem }) => h("a", { href: `/people/${item.id}` }, item.label) },
      });
      const link = screen.getByRole("link", { name: "Ada Lovelace" });
      expect(link.parentElement).toHaveAttribute("data-slot", "label");
      expect(link).toHaveAttribute("href", "/people/ada");
      expect(screen.getAllByRole("link")).toHaveLength(3);
    });
  });

  describe("list/root-element", () => {
    it("puts classes, attributes and listeners on the list", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(List, {
        props: { items: LABELS, label: "Members" },
        attrs: { class: "team", id: "members", dir: "rtl", onClick },
      });
      const list = screen.getByRole("list");
      expect(list).toHaveClass("list", "team");
      expect(list).toHaveAttribute("id", "members");
      expect(list).toHaveAttribute("dir", "rtl");
      await user.click(screen.getByText("Ada Lovelace"));
      expect(onClick).toHaveBeenCalledTimes(1);
    });
  });

  describe("list/stable-rows", () => {
    it("keeps every row, and the focus in it, as rows come and the current one changes", async () => {
      const { rerender } = render(List, { ...FULL, props: { ...FULL.props, items: PEOPLE.slice(1) } });
      const row = screen.getAllByRole("listitem")[0]!;
      const button = screen.getByRole("button", { name: "Remove Alan Turing" });
      button.focus();

      // The same people as new objects, as after a refetch, with one before them.
      await rerender({ items: PEOPLE.map((person) => ({ ...person })), current: "grace" });
      expect(screen.getAllByRole("listitem")).toHaveLength(3);
      expect(screen.getAllByRole("listitem")[1]).toBe(row);
      expect(button).toHaveFocus();
    });
  });

  describe("list/current-attribute", () => {
    it("marks the current row's link as the page people are on, and no <li>", () => {
      render(List, FULL);
      expect(screen.getByRole("link", { current: "page" })).toHaveTextContent("Alan Turing");
      expect(document.querySelectorAll("[aria-current]")).toHaveLength(1);
      expect(document.querySelector("li[aria-current]")).toBeNull();
    });

    it("leaves the attribute to the page on a button in the label", () => {
      render(List, withButtons("grace"));
      expect(screen.getByRole("button", { current: true })).toHaveTextContent("Grace Hopper");
      expect(document.querySelectorAll("[aria-current]")).toHaveLength(1);
      expect(document.querySelector("[data-current]")).toHaveTextContent("Grace Hopper");
    });
  });

  describe("list/optional-parts", () => {
    const ALL = ["item", "media", "content", "label", "description", "meta", "actions"];

    it("needs nothing but a label", () => {
      render(List, { props: { items: LABELS.slice(0, 1), label: "Members" } });
      expect(parts(screen.getByRole("list"))).toEqual(["item", "content", "label"]);
    });

    it.each(["media", "description", "meta", "actions"])("leaves no element for the %s when it isn't given", (missing) => {
      const { href: _href, ...ada } = PEOPLE[0]!;
      const slots = Object.fromEntries(Object.entries(FULL.slots).filter(([name]) => name !== missing));
      render(List, { props: { items: [{ ...ada, [missing]: undefined }], label: "Members" }, slots });
      expect(parts(screen.getByRole("list"))).toEqual(ALL.filter((name) => name !== missing));
    });
  });

  describe("list/reading-order", () => {
    it("has a row's parts in the order they show", () => {
      render(List, FULL);
      const [first] = screen.getAllByRole("listitem");
      expect(parts(first!)).toEqual(["media", "content", "label", "link", "description", "meta", "actions"]);
      expect(first).toHaveTextContent("Ada LovelaceMathematicianOwnerMessage Ada LovelaceRemove Ada Lovelace");
    });
  });

  describe("list/deterministic-dom", () => {
    it("renders the same markup each time, on the server too", async () => {
      const markup = () => renderToString(createSSRApp({ render: () => h(List, FULL.props, FULL.slots) }));
      const server = await markup();
      expect(await markup()).toBe(server);
      const { container } = render(List, FULL);
      // Vue's own comments aren't part of the list's markup, and neither is the order of its attributes.
      const tree = (html: string) => {
        const root = document.createElement("div");
        root.innerHTML = html.replaceAll(/<!--.*?-->/gs, "");
        return root;
      };
      expect(tree(server).isEqualNode(tree(container.innerHTML))).toBe(true);
      expect(server).not.toMatch(/\sid=/);
    });
  });

  describe("list/data-attributes", () => {
    it("has its size on the list, and marks the current row alone", async () => {
      const { rerender } = render(List, FULL);
      const list = screen.getByRole("list");
      expect(list).toHaveAttribute("data-size", "md");
      expect([...list.children].map((row) => row.hasAttribute("data-current"))).toEqual([false, true, false]);
      await rerender({ size: "lg", current: undefined });
      expect(list).toHaveAttribute("data-size", "lg");
      expect(list.querySelector("[data-current]")).toBeNull();
    });
  });

  // Moving focus and saying the count are the page's part, so these press the buttons of the two pages above.
  describe("the page around it", () => {
    it("list/load-more-focus: moves focus to the first new row's link, with the button there or gone", async () => {
      const user = userEvent.setup();
      render(FilesPage);
      await user.tab();
      while (document.activeElement?.tagName !== "BUTTON") {
        await user.tab();
      }
      await user.keyboard("{Enter}");
      expect(screen.getByRole("link", { name: "Engine.svg" })).toHaveFocus();

      screen.getByRole("button", { name: "Load more" }).focus();
      await user.keyboard("{Enter}");
      expect(screen.getByRole("link", { name: "Notes.md" })).toHaveFocus();
      expect(screen.queryByRole("button", { name: "Load more" })).toBeNull();
    });

    it("list/load-more-announced: says how many rows there are, once for each load", async () => {
      const user = userEvent.setup();
      render(FilesPage);
      const status = screen.getByText("3 of 8 files");
      expect(status).toHaveAttribute("role", "status");
      const said: Array<string | null> = [];
      const observer = new MutationObserver(() => said.push(status.textContent));
      observer.observe(status, { childList: true, characterData: true, subtree: true });

      await user.click(screen.getByRole("button", { name: "Load more" }));
      await user.click(screen.getByRole("button", { name: "Load more" }));
      await nextTick();
      observer.disconnect();
      expect(said).toEqual(["6 of 8 files", "8 of 8 files"]);
    });

    it("list/focus-after-removal: moves focus to the next row, the previous one, then the heading in the list's place", async () => {
      const user = userEvent.setup();
      render(ReviewersPage);
      screen.getByRole("button", { name: "Remove Alan Turing" }).focus();
      await user.keyboard("{Enter}");
      expect(screen.getByRole("button", { name: "Remove Grace Hopper" })).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(screen.getByRole("button", { name: "Remove Ada Lovelace" })).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(screen.queryByRole("list")).toBeNull();
      expect(screen.getByRole("heading", { name: "No reviewers yet" })).toHaveFocus();
    });
  });
});
```
::::
:::

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [HTML Standard: Grouping content](https://html.spec.whatwg.org/multipage/grouping-content.html), for when a list is a `<ul>`, an `<ol>` or a `<dl>`
- [HTML Standard: The a element](https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-a-element), for no link or button inside a link
- [WAI-ARIA 1.2: aria-selected](https://www.w3.org/TR/wai-aria-1.2/#aria-selected), for the roles that can be selected, which a list's item isn't
- [Understanding SC 1.3.1: Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), for the list, its items and a real heading over each group
- [Understanding SC 1.3.2: Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html), for the order of a row's parts
- [Understanding SC 1.1.1: Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html), for a picture that repeats the label
- [Understanding SC 1.4.1: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) and [1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the current row's bar, the focus ring, and a line that needs no contrast
- [Understanding SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), for the text, the quieter words included
- [Understanding SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), for no sideways scroll at 320px
- [Understanding SC 2.1.1: Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) and [2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), for reaching every row and seeing where you are
- [Understanding SC 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [4.1.3: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), for where focus goes after a load or a removal, and what's announced
- [Understanding SC 2.4.4: Link Purpose (In Context)](https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html) and [2.4.6: Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html), for what a row's link and its actions are called
- [Understanding SC 2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) and [2.5.7: Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), for the size of an action, and buttons beside any dragging
- [Understanding SC 4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), for `aria-current` on the current row's control
- [WebKit bug 122320](https://bugs.webkit.org/show_bug.cgi?id=122320#c16), [170179](https://bugs.webkit.org/show_bug.cgi?id=170179) and [304137](https://bugs.webkit.org/show_bug.cgi?id=304137), for a list role that Safari drops by design, and `role="list"` as the way to keep it
- [Scott O'Hara: Lists and Safari](https://www.scottohara.me/blog/2019/01/12/lists-and-safari.html) and [MDN: list-style-type](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/list-style-type), for the same advice
- [a11ysupport.io: aria-current](https://a11ysupport.io/tests/tech__aria__aria-current), for where screen readers say it, in tests that are 5 to 8 years old
- [WAI-ARIA Authoring Practices: Listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/), for why a list people select from can't hold links or buttons
- [WAI-ARIA Authoring Practices: Feed](https://www.w3.org/WAI/ARIA/apg/patterns/feed/), for a stream that loads as people scroll
- [WAI-ARIA Authoring Practices: Developing a Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/), for the focus that's lost when a row goes
- [Adrian Roselli: Block Links, Cards, Clickable Regions, Etc.](https://adrianroselli.com/2020/02/block-links-cards-clickable-regions-etc.html), for what a link around a whole row sounds like, and the text people can't select
- [Adrian Roselli: Where to put focus when deleting a thing](https://adrianroselli.com/2023/08/where-to-put-focus-when-deleting-a-thing.html), for moving focus to the same button in another row
- [Inclusive Components: Cards](https://inclusive-components.design/cards/), for stretching a link with a pseudo-element
- [Jama: Load more list items](https://jamasoftwareengineering.github.io/accessibility-cookbook/patterns/load-more-list-items.html), for focus on the first new item, and one message for each load
- [GitHub: Screen readers can navigate timelines as lists](https://github.blog/changelog/2026-10-08-screen-readers-can-navigate-timelines-as-lists), for moving focus into the new items and saying how many loaded
- [GOV.UK Design System: Pagination](https://design-system.service.gov.uk/components/pagination/) and [NN/g: Infinite scrolling](https://www.nngroup.com/articles/infinite-scrolling-tips/), for not loading on scroll
- [GOV.UK Design System: Summary list](https://design-system.service.gov.uk/components/summary-list/), for names with their values
- [Material Design: Lists](https://m3.material.io/components/lists/guidelines), [Primer: Action list](https://primer.style/product/components/action-list/guidelines/) and [shadcn/ui: Item](https://ui.shadcn.com/docs/components/item), for the parts of a row and which can be left out
