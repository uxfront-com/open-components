---
title: Avatar Group
description: How to build a row of avatars that says who's here, lists the people it hides by mouse, touch and keyboard, and keeps your place as people come and go.
seo:
  title: "Accessible Avatar Group - Guidelines"
navigation:
  title: Overview
  category: Data display
---

Avatar groups show who's on a project, in a conversation or behind a review, in the space of a few faces. When there are more people than room, a count like "+3" stands for the rest.

The faces are the easy part, since the [Avatar](/docs/components/avatar) settles how each one looks and what it's called. What goes wrong is between them. Think of a "+3" that shows its names on hover and never opens on a phone, a row that a keyboard user tabs through backwards, or a face that leaves and takes the keyboard focus with it.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/avatar-group/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How an avatar group looks, from its parts, its five sizes and its overlap to the ring between faces, its count and its tokens.
:::

:::card{to="/docs/components/avatar-group/ux" icon="i-lucide-user" title="User Experience (UX)"}
How an avatar group behaves for every person and input, from what screen readers hear to how people find the hidden names and where focus goes.
:::

:::card{to="/docs/components/avatar-group/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Avatar Group, with one typed list of people, a count that works out its own number and a slot for a face of your own.
:::

:::card{to="/docs/components/avatar-group/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check an avatar group, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Avatar Group from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can open the counts and read the hidden names as you go.

Inkline's Avatar Group has the standard's names for its props and its slot, and the same defaults. It spells `aria-labelledby` as `ariaLabelledby`. With Astro picked, the playground shows React. In the other examples, a count that opens a panel still does, and focus stays on the count, since Inkline's Astro preview runs no client code.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for an Avatar Group with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/avatar-group/ax#deterministic).

An avatar group is a named list of [Avatars](/docs/components/avatar), with a [Popover](/docs/components/popover) for the people who don't fit. Each of the two is the shipped component, unchanged. The group owns what's between them: who shows, how the faces overlap, what the count says and where focus goes when someone leaves.

Set `max` to 3 in the playground, and the count goes from "+3" to "+5". Its people have initials and no photos, so you can see the colors too.

::inkline-example{example="avatar-group/AvatarGroupPlayground" title="Avatar Group playground" controls :height="420"}
::

| Aspect   | Avatar Group                                                                                          |
| -------- | ----------------------------------------------------------------------------------------------------- |
| Element  | A `<div>` holding a `<ul>`, with an `<li>` and an Avatar per face, then the count                     |
| Role     | `list`, with a `listitem` per face. The count is a `button`, a `link` with `countHref`, or an image with `plain` |
| Name     | `label`, like "Team", or a visible heading through `aria-labelledby`                                  |
| Count    | Shows "+3", and its name is "+3 more people"                                                          |
| Keyboard | `Tab` to each face that's a link, then the count. `Enter` or `Space` opens the panel, and `Escape` closes it |
| Shows    | 5 faces by default, the first on top                                                                  |
| Parts    | The list, an item per face, the count, and a panel with the hidden names                              |
| Focus    | Moves only when what had it is gone, to the nearest thing left                                        |
| WCAG 2.2 | 1.1.1, 1.3.1, 1.3.2, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.3, 2.4.11, 2.5.3, 2.5.8 and 4.1.2              |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. An avatar group meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it. Its faces meet the [Avatar's rules](/docs/components/avatar#checklist) too, and its panel meets the [Popover's](/docs/components/popover#checklist).

The scope says who meets a rule. **Component** rules are met by the Avatar Group, so they're the ones to check when you build or review one. **Usage** rules are met by the screens that use it, like giving the list a name, so they're the ones to check when you review a screen. The one **Both** rule is about the ring: the group draws it, and your card says which color is behind it.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and 12 of the 30 rules name the success criteria behind them. The rest are our own **Open Components** rules, like putting the first face on top.

A rule that asks for more than its criterion says **beyond** in its basis. There are three:

- `avatar-group/name`, since WCAG asks for no name on a list.
- `avatar-group/focus-on-top`, since WCAG asks only that a focused control isn't entirely hidden, and we ask for its whole ring.
- `avatar-group/focus-kept`, since WCAG asks for an order that keeps its meaning, and we say where focus goes.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/avatar-group/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/avatar-group/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/avatar-group/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/avatar-group/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves: the named list, the count that opens the hidden names and where focus goes when someone leaves.

It renders the reference implementations of the [Avatar](/docs/components/avatar#reference-implementation) and the [Popover](/docs/components/popover#reference-implementation), and the Popover renders the [Button](/docs/components/button#reference-implementation)'s. Copy those too, along with the Button's `announce.ts` and `tokens.css`.

The tests are in `AvatarGroup.test.ts`, each named after the rule it checks. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [AvatarGroup.vue]
<script setup lang="ts">
import { computed, onBeforeUpdate, onMounted, onUpdated, useAttrs, useId, useTemplateRef } from "vue";
import Avatar from "../avatar/Avatar.vue";
import type { AvatarProps } from "../avatar/Avatar.vue";
import Popover from "../popover/Popover.vue";

export interface AvatarGroupPerson {
  /** The person's key, unique in the group, like their ID. */
  value: string;
  /** Names their face, and stands for them in the panel when the group hides them. */
  name: string;
  /** Their photo's address. */
  src?: string;
  /** The same photo at other sizes, as on an `<img>`. */
  srcset?: string;
  /** Shown until the photo loads, and when there's none, like "AL". */
  initials?: string;
  /** Draws a dot on their face, and adds its word to their name. */
  status?: AvatarProps["status"];
  /** The status's word, for other languages. */
  statusLabel?: string;
  /** Makes their face, or their name in the panel, a link. */
  href?: string;
  /** A color of their own, like one your app picks from their name. It never means anything. */
  color?: AvatarProps["color"];
}

export interface AvatarGroupProps {
  /** Everyone in the group, the most relevant first. The group shows the first few and never changes the list. */
  people: Array<AvatarGroupPerson>;
  /** Names the list, like "Team", for screen readers. Or point `aria-labelledby` at a visible heading. */
  label?: string;
  /** How many faces show before the count, at least 1. */
  max?: number;
  /** How many people there really are, when `people` holds only the ones your app has loaded. */
  total?: number;
  /** Makes the count a link to a page with everyone, in place of the button that opens the panel. */
  countHref?: string;
  /** Makes the count plain text, for a group inside a link or beside everyone's names. */
  plain?: boolean;
  /** The count's name and the panel's title for one hidden person. `{count}` stands for the number. */
  personLabel?: string;
  /** The same for several. Keep the "+{count}" people see in it, so voice control users can say it. */
  peopleLabel?: string;
  /** The panel's last line, for the people your app hasn't loaded. */
  restLabel?: string;
  /** The name of the panel's close button. */
  closeLabel?: string;
  /** Every face's size, which the overlap depends on. */
  size?: AvatarProps["size"];
  shape?: AvatarProps["shape"];
  /** The color of every face whose person has none of their own. */
  color?: AvatarProps["color"];
  variant?: AvatarProps["variant"];
}

const {
  people,
  label,
  max = 5,
  total = 0,
  countHref,
  plain = false,
  personLabel = "+{count} more person",
  peopleLabel = "+{count} more people",
  restLabel = "and {count} more",
  closeLabel = "Close",
  size = "md",
  shape = "circle",
  color = "neutral",
  variant = "soft",
} = defineProps<AvatarGroupProps>();

defineSlots<{
  /** Draws one face your way, like in your router's link. Give your Avatar the group's size and shape. */
  person?: (props: { person: AvatarGroupPerson }) => unknown;
}>();

// The name belongs to the list, not to the wrapper around it, so these go to the <ul>
// and everything else, like a class or an id, to the root.
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
const NAMING = new Set(["aria-label", "aria-labelledby", "aria-describedby"]);
const rootAttrs = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => !NAMING.has(key))));
const listAttrs = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => NAMING.has(key))));

// At least one face, whatever `max` says, since a count with no faces says nothing about who's here.
// `Infinity` shows everyone.
const limit = computed(() => (Number.isFinite(max) ? Math.max(1, Math.floor(max)) : people.length));
const shown = computed(() => people.slice(0, limit.value));
const hidden = computed(() => people.slice(limit.value));
// The people the app knows are there and hasn't loaded, so the group has no names for them.
const rest = computed(() => Math.max(0, total - people.length));
const count = computed(() => hidden.value.length + rest.value);

const fill = (template: string, number: number) => template.replaceAll("{count}", String(number));
// Starts with the "+3" people see, so saying what's on the screen presses it.
const countLabel = computed(() => fill(count.value === 1 ? personLabel : peopleLabel, count.value));

const face = (person: AvatarGroupPerson): AvatarProps => ({
  alt: person.name,
  src: person.src,
  srcset: person.srcset,
  initials: person.initials,
  status: person.status,
  statusLabel: person.statusLabel,
  color: person.color ?? color,
  size,
  shape,
  variant,
});

const root = useTemplateRef<HTMLElement>("root");
const list = useTemplateRef<HTMLElement>("list");
const popoverId = useId();

const CONTROL = 'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])';
const parts = (slot: string) => [...(root.value?.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`) ?? [])];
const control = (part: HTMLElement | undefined) =>
  (part?.matches(CONTROL) ? part : part?.querySelector<HTMLElement>(CONTROL)) ?? null;

const focused = (target: HTMLElement | null) => {
  target?.focus();
  return !!target && document.activeElement === target;
};

// The last resort, when nothing left can take focus: the list does, for as long as it holds
// it, so it never stops a click or a Tab otherwise.
function focusList(element: HTMLElement) {
  element.setAttribute("tabindex", "-1");
  element.addEventListener("blur", () => element.removeAttribute("tabindex"), { once: true });
  element.focus();
}

// People come and go while someone has focus in the group. This looks where focus is just
// before the group's markup changes, and once more after. Only when it was lost does it move,
// to whatever took that place, so keyboard users never fall back to the top of the page.
let before: { active: HTMLElement; item: number; row: number } | undefined;

onBeforeUpdate(() => {
  const active = document.activeElement as HTMLElement | null;
  const within = (slot: string) => parts(slot).findIndex((part) => part.contains(active));
  before = active && root.value?.contains(active) ? { active, item: within("item"), row: within("row") } : undefined;
});

onUpdated(() => {
  // Focus wasn't here, it never left, or something else took it.
  if (!before || (document.activeElement && document.activeElement !== document.body)) {
    return;
  }
  const { active, item, row } = before;
  // A face that only changed places can lose focus as the browser moves it, and gets it back.
  if (root.value?.contains(active) && focused(active)) {
    return;
  }
  const items = parts("item");
  const rows = parts("row");
  const at = item < 0 ? items.length : item;
  const candidates = [
    ...(row < 0 ? [] : [...rows.slice(row), ...rows.slice(0, row).reverse()]),
    ...items.slice(at),
    ...parts("count"),
    ...items.slice(0, at).reverse(),
  ];
  if (!candidates.some((part) => focused(control(part))) && list.value) {
    focusList(list.value);
  }
});

onMounted(() => {
  if (import.meta.env.DEV && !label && !listAttrs.value["aria-label"] && !listAttrs.value["aria-labelledby"]) {
    console.warn(
      "[AvatarGroup] has no name, so screen readers can't say who its people are: give it a label, or aria-labelledby.",
      root.value,
    );
  }
});
</script>

<template>
  <div ref="root" class="avatar-group" :data-size="size" :data-shape="shape" v-bind="rootAttrs">
    <!-- A real list, so screen readers say who the people are and how many show, like "list,
         Team, 5 items". role="list" keeps it a list in Safari, which drops the role from a
         list without bullets. -->
    <ul ref="list" data-slot="list" role="list" :aria-label="label" v-bind="listAttrs">
      <!-- The first face has the highest level, so it's on top and the markup keeps its order. -->
      <li
        v-for="(person, index) in shown"
        :key="person.value"
        data-slot="item"
        :style="{ '--avatar-group--level': shown.length - index }"
      >
        <slot name="person" :person="person">
          <a v-if="person.href" data-slot="link" :href="person.href"><Avatar v-bind="face(person)" /></a>
          <Avatar v-else v-bind="face(person)" />
        </slot>
      </li>
    </ul>
    <!-- After the list and not in it, so the list counts the faces and the count says how many more. -->
    <template v-if="count > 0">
      <a v-if="countHref" data-slot="count" :href="countHref" :aria-label="countLabel">+{{ count }}</a>
      <!-- An image, since plain text can't take a name. -->
      <span v-else-if="plain" data-slot="count" role="img" :aria-label="countLabel">+{{ count }}</span>
      <template v-else>
        <!-- popovertarget opens the panel on a press, so touch and the keyboard get the names
             too, before any script loads. -->
        <button
          data-slot="count"
          type="button"
          :popovertarget="popoverId"
          aria-haspopup="dialog"
          :aria-label="countLabel"
        >+{{ count }}</button>
        <Popover :id="popoverId" :title="countLabel" :close-label="closeLabel">
          <ul data-slot="rows" role="list">
            <li v-for="person in hidden" :key="person.value" data-slot="row">
              <a v-if="person.href" :href="person.href">{{ person.name }}</a>
              <template v-else>{{ person.name }}</template>
            </li>
            <li v-if="rest" data-slot="rest">{{ fill(restLabel, rest) }}</li>
          </ul>
        </Popover>
      </template>
    </template>
  </div>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The group's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style outside a layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .avatar-group {
    /* The Avatar's height at the group's size, which the count shares. Set it too if you
       change the avatars' size. */
    --avatar-group--item--size: 2.5rem;
    /* How far each face reaches over the next one. */
    --avatar-group--overlap: 0.625rem;
    /* The space between rows, when the faces wrap. */
    --avatar-group--row-gap: 0.25rem;
    /* The color behind the group, so each face reads as cut out of the one under it. */
    --avatar-group--ring--color: Canvas;
    --avatar-group--ring--width: 2px;
    --avatar-group--count--radius: 999px;
    --avatar-group--count--font-size: 0.875rem;
    /* Opaque, since the last face lies over it. */
    --avatar-group--count--background: color-mix(in srgb, var(--color--neutral) 12%, Canvas);
    --avatar-group--count--color: var(--color--neutral-text);

    /* Keeps the faces' levels to the group, so none covers a menu elsewhere on the page. */
    isolation: isolate;
    display: inline-flex;
    /* With the faces on several rows, the count stays beside the last. */
    align-items: flex-end;
    max-width: 100%;
    vertical-align: middle;
  }

  /* The Avatar's sizes, size for size. The overlap is a quarter of each. */
  .avatar-group[data-size="xs"] {
    --avatar-group--item--size: 1.5rem;
    --avatar-group--overlap: 0.375rem;
    --avatar-group--count--font-size: 0.625rem;
  }
  .avatar-group[data-size="sm"] {
    --avatar-group--item--size: 2rem;
    --avatar-group--overlap: 0.5rem;
    --avatar-group--count--font-size: 0.75rem;
  }
  .avatar-group[data-size="lg"] {
    --avatar-group--item--size: 3rem;
    --avatar-group--overlap: 0.75rem;
    --avatar-group--count--font-size: 1rem;
  }
  .avatar-group[data-size="xl"] {
    --avatar-group--item--size: 4rem;
    --avatar-group--overlap: 1rem;
    --avatar-group--count--font-size: 1.25rem;
  }
  .avatar-group[data-shape="square"] {
    --avatar-group--count--radius: 0.375rem;
  }
  /* An overlap would leave 18px of an `xs` face to press, under the 24px WCAG 2.5.8 asks for.
     One face people can press stops it for the whole group, so the faces stay even. */
  .avatar-group[data-size="xs"]:has(> [data-slot="list"] :is(a, button)) {
    --avatar-group--overlap: 0rem;
  }

  /* Every face steps back over the one before it, the first of each row too. The padding takes
     that step in, so every row starts on the group's edge, in either direction. */
  .avatar-group > [data-slot="list"] {
    display: flex;
    flex-wrap: wrap;
    row-gap: var(--avatar-group--row-gap);
    min-width: 0;
    margin: 0;
    padding: 0;
    padding-inline-start: var(--avatar-group--overlap);
    list-style: none;
    outline: none;
  }
  .avatar-group [data-slot="item"] {
    position: relative;
    z-index: var(--avatar-group--level);
    display: flex;
    margin: 0;
    margin-inline-start: calc(var(--avatar-group--overlap) * -1);
    padding: 0;
  }
  /* The face people point at comes to the front, and the one with focus goes before it, so
     nothing covers its ring. Both are past any level a group reaches. */
  .avatar-group [data-slot="item"]:hover {
    z-index: 10000;
  }
  .avatar-group [data-slot="item"]:focus-within {
    z-index: 10001;
  }

  /* The ring is a border, since forced colors mode keeps borders and drops shadows. It's
     deep, so it reaches an Avatar from the `person` slot too. */
  .avatar-group [data-slot="item"] :deep(.avatar) {
    --avatar--status--ring--color: var(--avatar-group--ring--color);
    border: var(--avatar-group--ring--width) solid var(--avatar-group--ring--color);
    background-clip: padding-box;
  }
  .avatar-group [data-slot="link"] {
    display: flex;
  }

  /* The focus ring follows the face's shape, with the group's ring as the gap between them. */
  .avatar-group [data-slot="item"] :deep(:is(a, button):focus-visible:has(.avatar)) {
    outline: none;
  }
  .avatar-group [data-slot="item"] :deep(:is(a, button):focus-visible .avatar) {
    outline: 2px solid var(--color--focus);
  }
  .avatar-group > [data-slot="list"]:focus-visible {
    border-radius: 0.375rem;
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }

  /* The count, as tall as a face. The last face lies over its start, so it's wider by that
     much, and the part people see and press is never under 24px. */
  .avatar-group > [data-slot="count"] {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    min-width: calc(var(--avatar-group--item--size) + var(--avatar-group--overlap));
    height: var(--avatar-group--item--size);
    margin: 0;
    margin-inline-start: calc(var(--avatar-group--overlap) * -1);
    padding: 0 0.25rem;
    padding-inline-start: calc(var(--avatar-group--overlap) + 0.25rem);
    border: var(--avatar-group--ring--width) solid var(--avatar-group--ring--color);
    border-radius: var(--avatar-group--count--radius);
    background-color: var(--avatar-group--count--background);
    background-clip: padding-box;
    color: var(--avatar-group--count--color);
    font: inherit;
    font-size: var(--avatar-group--count--font-size);
    font-weight: 500;
    line-height: 1;
    text-decoration: none;
    white-space: nowrap;
    /* Keeps the plus before the number in right-to-left text too. */
    unicode-bidi: plaintext;
  }
  .avatar-group > button[data-slot="count"] {
    cursor: pointer;
  }
  /* Its corners can be pressed too, since a full 24px square doesn't fit in an `xs` circle. */
  .avatar-group > :is(a, button)[data-slot="count"]::after {
    position: absolute;
    inset: calc(var(--avatar-group--ring--width) * -1);
    content: "";
  }
  @media (hover: hover) {
    .avatar-group > :is(a, button)[data-slot="count"]:hover {
      --avatar-group--count--background: color-mix(in srgb, var(--color--neutral) 20%, Canvas);
    }
  }
  .avatar-group > :is(a, button)[data-slot="count"]:active,
  .avatar-group > [data-slot="count"][aria-expanded="true"] {
    --avatar-group--count--background: color-mix(in srgb, var(--color--neutral) 28%, Canvas);
  }
  .avatar-group > [data-slot="count"]:focus-visible {
    z-index: 10001;
    outline: 2px solid var(--color--focus);
  }

  /* The panel's names, one to a line, each tall enough to press. */
  .avatar-group [data-slot="rows"] {
    display: grid;
    gap: 0.25rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .avatar-group :is([data-slot="row"], [data-slot="rest"]) {
    min-width: 0;
    margin: 0;
    padding: 0;
    line-height: 1.5rem;
  }
  .avatar-group [data-slot="row"] > a {
    display: inline-block;
    max-width: 100%;
    min-width: 1.5rem;
    border-radius: 0.125rem;
    color: var(--color--primary-text);
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  .avatar-group [data-slot="row"] > a:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 0;
  }

  /* Forced colors mode drops the backgrounds, so the ring takes the text's color and marks
     the edge of each face and of the count. */
  @media (forced-colors: active) {
    .avatar-group {
      --avatar-group--ring--color: CanvasText;
    }
    .avatar-group [data-slot="item"] :deep(.avatar) {
      --avatar--status--ring--color: Canvas;
    }
  }
}
</style>
```

```ts [AvatarGroup.test.ts]
import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Avatar from "../avatar/Avatar.vue";
import AvatarGroup from "./AvatarGroup.vue";
import type { AvatarGroupPerson, AvatarGroupProps } from "./AvatarGroup.vue";

// jsdom has no Popover API, so these stand in for the parts the group relies on: a
// `popovertarget` button that opens and closes its panel, `beforetoggle` and `toggle`, and
// Escape. The Popover's own tests cover the rest of it.
const open = new Set<HTMLElement>();

function toggle(el: HTMLElement, newState: "open" | "closed", source: Element | null = null) {
  el.dispatchEvent(Object.assign(new Event("beforetoggle"), { newState, source }));
  if (newState === "open") {
    open.add(el);
  } else {
    open.delete(el);
  }
  // jsdom hides every popover and can't match :popover-open, which shows an open one.
  el.style.display = newState === "open" ? "flex" : "";
  el.dispatchEvent(Object.assign(new Event("toggle"), { newState, source }));
}

beforeAll(() => {
  HTMLElement.prototype.showPopover = function (this: HTMLElement) {
    if (!open.has(this)) {
      toggle(this, "open");
    }
  };
  HTMLElement.prototype.hidePopover = function (this: HTMLElement) {
    if (open.has(this)) {
      toggle(this, "closed");
    }
  };
  document.addEventListener("click", (event) => {
    const invoker = (event.target as Element).closest<HTMLElement>("[popovertarget]");
    const target = invoker && document.getElementById(invoker.getAttribute("popovertarget")!);
    if (target) {
      toggle(target, open.has(target) ? "closed" : "open", invoker);
    }
  });
});

afterEach(() => open.clear());

const NAMES = [
  "Ada Lovelace",
  "Grace Hopper",
  "Alan Turing",
  "Katherine Johnson",
  "Edsger Dijkstra",
  "Linus Torvalds",
  "Margaret Hamilton",
  "Tim Berners-Lee",
];
const slug = (name: string) => name.split(" ")[0]!.toLowerCase();
const PEOPLE: Array<AvatarGroupPerson> = NAMES.map((name) => ({ value: slug(name), name }));
const LINKED: Array<AvatarGroupPerson> = PEOPLE.map((person) => ({ ...person, href: `/people/${person.value}` }));

const root = (container: Element) => container.querySelector<HTMLElement>(".avatar-group")!;
const all = (container: Element, slot: string) => [...container.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`)];
const faces = (container: Element) => all(container, "item").map((item) => item.querySelector(".avatar")!.getAttribute("aria-label"));

// A page whose people change, with a button after the group.
function page(props: Partial<AvatarGroupProps> = {}) {
  const people = ref(props.people ?? LINKED);
  const result = render({
    render: () => [
      h(AvatarGroup, { label: "Team", ...props, people: people.value }),
      h("button", { type: "button" }, "Invite"),
    ],
  });
  const change = async (next: Array<AvatarGroupPerson>) => {
    people.value = next;
    await nextTick();
  };
  const leave = (...names: Array<string>) => change(people.value.filter((person) => !names.includes(person.value)));
  return { ...result, people, change, leave };
}

const link = (name: string) => screen.getByRole("link", { name });

describe("AvatarGroup", () => {
  it("avatar-group/list: is a named list with one item for each face shown", () => {
    render(AvatarGroup, { props: { people: PEOPLE, label: "Team" } });

    const list = screen.getByRole("list", { name: "Team" });
    expect(list.tagName).toBe("UL");
    // Safari drops the role of a list without bullets, unless it's set.
    expect(list).toHaveAttribute("role", "list");
    expect(within(list).getAllByRole("listitem")).toHaveLength(5);
    // The count comes after the list, so the list counts the faces alone.
    expect(within(list).queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "+3 more people" }).previousElementSibling).toBe(list);
  });

  it("avatar-group/face-name: names each face by the person, with their status's word", () => {
    render(AvatarGroup, {
      props: {
        label: "Team",
        people: [
          { value: "ada", name: "Ada Lovelace", initials: "AL", status: "away" },
          { value: "grace", name: "Grace Hopper", status: "online", statusLabel: "En ligne", href: "/people/grace" },
          { value: "alan", name: "Alan Turing" },
        ],
      },
    });

    expect(screen.getByRole("img", { name: "Ada Lovelace, Away" })).toBeInTheDocument();
    expect(link("Grace Hopper, En ligne")).toHaveAttribute("href", "/people/grace");
    expect(screen.getByRole("img", { name: "Alan Turing" })).toBeInTheDocument();
  });

  it("avatar-group/face-name: shows each person's photo, over their initials", () => {
    const ada = { value: "ada", name: "Ada Lovelace", src: "/ada.png", srcset: "/ada@2x.png 2x", initials: "AL" };
    render(AvatarGroup, { props: { label: "Team", people: [ada] } });

    const face = screen.getByRole("img", { name: "Ada Lovelace" });
    expect(face.querySelector("img")).toHaveAttribute("src", "/ada.png");
    expect(face.querySelector("img")).toHaveAttribute("srcset", "/ada@2x.png 2x");
    expect(face).toHaveTextContent("AL");
  });

  describe("avatar-group/count-name", () => {
    it.each([
      ["a button", {}, "button"],
      ["a link", { countHref: "/team" }, "link"],
      ["plain text", { plain: true }, "img"],
    ] as const)("shows +3 and says 3 more people, as %s", (_, props, role) => {
      render(AvatarGroup, { props: { people: PEOPLE, label: "Team", ...props } });
      expect(screen.getByRole(role, { name: "+3 more people" })).toHaveTextContent(/^\+3$/);
    });

    it("says one person in the singular, and takes other languages' words", async () => {
      const { rerender } = render(AvatarGroup, { props: { people: PEOPLE, label: "Team", max: 7 } });
      expect(screen.getByRole("button", { name: "+1 more person" })).toHaveTextContent("+1");

      await rerender({ max: 6, peopleLabel: "+{count} weitere Personen ({count})" });
      expect(screen.getByRole("button", { name: "+2 weitere Personen (2)" })).toBeInTheDocument();
    });
  });

  describe("avatar-group/count-true", () => {
    it.each([
      ["8 people", { people: PEOPLE }, 5, "+3"],
      ["max 2", { people: PEOPLE, max: 2 }, 2, "+6"],
      ["a total past the people given", { people: PEOPLE, total: 248 }, 5, "+243"],
      ["a total under the people given", { people: PEOPLE, total: 3 }, 5, "+3"],
      ["nobody loaded but the faces", { people: PEOPLE.slice(0, 3), total: 10 }, 3, "+7"],
      ["max 0, which still shows one", { people: PEOPLE, max: 0 }, 1, "+7"],
      ["max -4", { people: PEOPLE, max: -4 }, 1, "+7"],
      ["max 2.9", { people: PEOPLE, max: 2.9 }, 2, "+6"],
    ])("adds up to everyone with %s", (_, props, shown, text) => {
      const { container } = render(AvatarGroup, { props: { label: "Team", ...props } });
      expect(all(container, "item")).toHaveLength(shown);
      expect(all(container, "count").map((count) => count.textContent)).toEqual([text]);
    });

    it.each([
      ["5 people", { people: PEOPLE.slice(0, 5) }],
      ["one person", { people: PEOPLE.slice(0, 1) }],
      ["nobody", { people: [] }],
      ["no limit", { people: PEOPLE, max: Number.POSITIVE_INFINITY }],
    ])("has no count and no panel with %s", (_, props) => {
      const { container } = render(AvatarGroup, { props: { label: "Team", ...props } });
      expect(all(container, "item")).toHaveLength(props.people.length);
      expect(all(container, "count")).toEqual([]);
      expect(container.querySelector("[popover]")).toBeNull();
    });
  });

  describe("avatar-group/hidden-names", () => {
    it("opens a list of the hidden names with the keyboard, and Tab reaches each one", async () => {
      const user = userEvent.setup();
      page();
      screen.getByRole("button", { name: "+3 more people" }).focus();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

      await user.keyboard("{Enter}");
      const panel = screen.getByRole("dialog", { name: "+3 more people" });
      expect(within(panel).getAllByRole("listitem").map((row) => row.textContent)).toEqual(NAMES.slice(5));
      // The Popover moves focus to the first name. Its own tests cover that.
      for (const name of NAMES.slice(5)) {
        expect(within(panel).getByRole("link", { name })).toHaveFocus();
        expect(link(name)).toHaveAttribute("href", `/people/${slug(name)}`);
        await user.tab();
      }
    });

    it("opens on a press, never on hover, and lists names without links as text", async () => {
      const user = userEvent.setup();
      render(AvatarGroup, { props: { people: PEOPLE, label: "Team", closeLabel: "Schließen" } });
      const count = screen.getByRole("button", { name: "+3 more people" });

      await user.hover(count);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      await user.click(count);
      const panel = screen.getByRole("dialog");
      expect(within(panel).getAllByRole("listitem").map((row) => row.textContent)).toEqual(NAMES.slice(5));
      expect(within(panel).queryByRole("link")).not.toBeInTheDocument();
      expect(within(panel).getByRole("button", { name: "Schließen" })).toBeInTheDocument();
    });

    it("says how many people it has no names for, in words of their own", async () => {
      const user = userEvent.setup();
      const { container, rerender } = render(AvatarGroup, { props: { people: PEOPLE, label: "Team", total: 248 } });
      await user.click(screen.getByRole("button", { name: "+243 more people" }));
      expect(all(container, "row")).toHaveLength(3);
      expect(all(container, "rest").map((line) => line.textContent)).toEqual(["and 240 more"]);
      expect(all(container, "rows")[0]!.lastElementChild).toBe(all(container, "rest")[0]);

      await rerender({ restLabel: "und {count} weitere" });
      expect(all(container, "rest").map((line) => line.textContent)).toEqual(["und 240 weitere"]);
    });

    it("says it opens a dialog, and never submits a form it's in", () => {
      const { container } = render(AvatarGroup, { props: { people: PEOPLE, label: "Team" } });
      const count = screen.getByRole("button", { name: "+3 more people" });
      expect(count).toHaveAttribute("aria-haspopup", "dialog");
      expect(count).toHaveAttribute("type", "button");
      // Safari drops the role of a list without bullets here too.
      expect(all(container, "rows")[0]).toHaveAttribute("role", "list");
    });

    it("goes to the page with everyone when the count is a link, even with plain", () => {
      render(AvatarGroup, { props: { people: PEOPLE, label: "Team", countHref: "/team", plain: true } });
      expect(link("+3 more people")).toHaveAttribute("href", "/team");
    });

    it("has no panel when the count is a link or plain text", () => {
      for (const props of [{ countHref: "/team" }, { plain: true }]) {
        const { container, unmount } = render(AvatarGroup, { props: { people: PEOPLE, label: "Team", ...props } });
        expect(container.querySelector("[popover], button")).toBeNull();
        unmount();
      }
    });
  });

  it("avatar-group/order: keeps the people's order in the markup and in Tab, with the first face on top", async () => {
    const user = userEvent.setup();
    const { container } = page();
    expect(faces(container)).toEqual(NAMES.slice(0, 5));
    expect(all(container, "item").map((item) => item.style.getPropertyValue("--avatar-group--level"))).toEqual(["5", "4", "3", "2", "1"]);

    for (const name of NAMES.slice(0, 5)) {
      await user.tab();
      expect(link(name)).toHaveFocus();
    }
    await user.tab();
    expect(screen.getByRole("button", { name: "+3 more people" })).toHaveFocus();
    // The closed panel holds no stops.
    await user.tab();
    expect(screen.getByRole("button", { name: "Invite" })).toHaveFocus();
  });

  it("avatar-group/one-look: gives every face the group's size, shape, variant and color, and lets a person keep a color", () => {
    const { container } = render(AvatarGroup, {
      props: {
        label: "Team",
        people: [PEOPLE[0]!, { ...PEOPLE[1]!, color: "dark" }, LINKED[2]!],
        size: "lg",
        shape: "square",
        variant: "solid",
        color: "primary",
      },
    });
    const looks = [...container.querySelectorAll<HTMLElement>(".avatar")].map(({ dataset }) => [dataset.size, dataset.shape, dataset.variant, dataset.color]);
    expect(looks).toEqual([
      ["lg", "square", "solid", "primary"],
      ["lg", "square", "solid", "dark"],
      ["lg", "square", "solid", "primary"],
    ]);
  });

  describe("avatar-group/focus-kept", () => {
    it("moves from a face that's gone to the one now in its place", async () => {
      const { leave } = page();
      link("Grace Hopper").focus();
      await leave("grace");
      expect(link("Alan Turing")).toHaveFocus();
    });

    it("moves to the count when no face is left after it, then to the face before", async () => {
      const { leave } = page({ people: LINKED.slice(0, 3), total: 10 });
      link("Alan Turing").focus();
      await leave("alan");
      expect(screen.getByRole("button", { name: "+8 more people" })).toHaveFocus();
    });

    it("moves to the face before when there's no count either", async () => {
      const { leave } = page({ people: LINKED.slice(0, 3) });
      link("Alan Turing").focus();
      await leave("alan");
      expect(link("Grace Hopper")).toHaveFocus();
    });

    it("moves from a name in the panel to the next, then the one before, then the count", async () => {
      const user = userEvent.setup();
      const { container, leave } = page({ total: 20 });
      await user.click(screen.getByRole("button", { name: "+15 more people" }));
      const rows = () => all(container, "row").map((row) => row.querySelector("a")!);
      rows()[1]!.focus();

      await leave("margaret");
      expect(rows().map((row) => row.textContent)).toEqual(["Linus Torvalds", "Tim Berners-Lee"]);
      expect(rows()[1]).toHaveFocus();
      await leave("tim");
      expect(rows()[0]).toHaveFocus();
      await leave("linus");
      expect(screen.getByRole("button", { name: "+15 more people" })).toHaveFocus();
    });

    it("moves to the last face when the count goes, with focus on it or in its panel", async () => {
      const user = userEvent.setup();
      const { leave, change } = page();
      screen.getByRole("button", { name: "+3 more people" }).focus();
      await leave("linus", "margaret", "tim");
      expect(link("Edsger Dijkstra")).toHaveFocus();

      await change(LINKED);
      await user.click(screen.getByRole("button", { name: "+3 more people" }));
      screen.getByRole("button", { name: "Close" }).focus();
      await leave("linus", "margaret", "tim");
      expect(link("Edsger Dijkstra")).toHaveFocus();
    });

    it("moves to the list when nothing left can take focus, until it leaves", async () => {
      const user = userEvent.setup();
      const { change } = page({ people: LINKED.slice(0, 1) });
      link("Ada Lovelace").focus();
      await change([]);
      const list = screen.getByRole("list", { name: "Team" });
      expect(list).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("button", { name: "Invite" })).toHaveFocus();
      expect(list).not.toHaveAttribute("tabindex");
    });

    it("stays on a face that only changed places, and when someone else comes or goes", async () => {
      const { change, leave } = page();
      const ada = link("Ada Lovelace");
      ada.focus();
      await leave("grace");
      expect(ada).toHaveFocus();
      await change([LINKED[2]!, LINKED[3]!, LINKED[0]!]);
      expect(link("Ada Lovelace")).toBe(ada);
      expect(ada).toHaveFocus();
    });

    it("leaves focus where your app puts it in the same change", async () => {
      const people = ref(LINKED);
      render({
        render: () => [
          h("button", { type: "button", onVnodeUpdated: ({ el }) => (el as HTMLElement).focus() }, "Undo"),
          h(AvatarGroup, { label: "Team", people: people.value }),
        ],
      });
      screen.getByRole("link", { name: "Ada Lovelace" }).focus();
      people.value = LINKED.slice(1);
      await nextTick();
      expect(screen.getByRole("button", { name: "Undo" })).toHaveFocus();
    });

    it("never takes focus that was elsewhere, or nowhere", async () => {
      const { leave } = page();
      const invite = screen.getByRole("button", { name: "Invite" });
      invite.focus();
      await leave("ada");
      expect(invite).toHaveFocus();

      // Someone was on a face, then pressed an empty part of the page.
      const grace = link("Grace Hopper");
      grace.focus();
      grace.blur();
      await leave("grace");
      expect(document.body).toHaveFocus();
    });
  });

  it("avatar-group/quiet-changes: announces nobody who comes or goes", async () => {
    const { container, leave, change } = page();
    await leave("ada");
    await change(LINKED);
    const live = '[aria-live], [role="status"], [role="alert"], [role="log"]';
    expect(container.querySelector(live)).toBeNull();
    // The panel's close Button prepares the page's shared live region, and nothing speaks through it.
    expect([...document.querySelectorAll(live)].map((region) => region.textContent).join("")).toBe("");
  });

  it("avatar-group/root-element: puts attributes and listeners on the root, and the name on the list", () => {
    const onClick = vi.fn();
    const { container } = render({
      render: () => [
        h("h2", { id: "team-heading" }, "Team"),
        h(AvatarGroup, { people: PEOPLE, id: "team", class: "mine", "aria-labelledby": "team-heading", "aria-describedby": "team-note", onClick }),
      ],
    });
    expect(root(container)).toHaveAttribute("id", "team");
    expect(root(container)).toHaveClass("avatar-group", "mine");
    expect(root(container)).not.toHaveAttribute("aria-labelledby");
    expect(screen.getByRole("list", { name: "Team" })).toHaveAttribute("aria-labelledby", "team-heading");
    expect(root(container)).not.toHaveAttribute("aria-describedby");
    expect(screen.getByRole("list", { name: "Team" })).toHaveAttribute("aria-describedby", "team-note");
    screen.getByRole("img", { name: "Ada Lovelace" }).click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("avatar-group/own-face: draws a face with the person slot, in its place and at its level", () => {
    const { container } = render(AvatarGroup, {
      props: { people: PEOPLE, label: "Team", max: 2 },
      slots: {
        person: ({ person }: { person: AvatarGroupPerson }) =>
          h("a", { href: `#${person.value}`, class: "router-link" }, h(Avatar, { alt: person.name })),
      },
    });
    const items = all(container, "item");
    expect(items.map((item) => item.firstElementChild!.className)).toEqual(["router-link", "router-link"]);
    expect(items.map((item) => item.style.getPropertyValue("--avatar-group--level"))).toEqual(["2", "1"]);
    expect(link("Ada Lovelace")).toHaveAttribute("href", "#ada");
  });

  it("avatar-group/dev-warnings: warns when the list has no name, and only then", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render({
      render: () => [
        h(AvatarGroup, { people: PEOPLE, label: "Team" }),
        h(AvatarGroup, { people: PEOPLE, "aria-labelledby": "heading" }),
        h(AvatarGroup, { people: PEOPLE, "aria-label": "Team" }),
      ],
    });
    expect(warn).not.toHaveBeenCalled();
    render(AvatarGroup, { props: { people: PEOPLE } });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("has no name"), expect.anything());
    warn.mockRestore();
  });

  describe("avatar-group/deterministic-dom", () => {
    it("renders the same markup each time on the server, with a panel only when people are hidden", async () => {
      const html = (props: AvatarGroupProps) => renderToString(createSSRApp(AvatarGroup, props as never));
      const props: AvatarGroupProps = { people: LINKED, label: "Team" };
      expect(await html(props)).toBe(await html(props));
      expect(await html({ ...props, max: 8 })).not.toMatch(/popover|data-slot="count"/);
    });

    it("gives two groups on one page panels of their own", async () => {
      const user = userEvent.setup();
      const { container } = render({
        render: () => [
          h(AvatarGroup, { people: PEOPLE, label: "Team" }),
          h(AvatarGroup, { people: PEOPLE, label: "Reviewers", max: 6 }),
        ],
      });
      const ids = [...container.querySelectorAll("[popover]")].map(({ id }) => id);
      expect(new Set(ids).size).toBe(2);
      await user.click(screen.getByRole("button", { name: "+2 more people" }));
      expect(screen.getAllByRole("dialog")).toHaveLength(1);
      expect(screen.getByRole("dialog", { name: "+2 more people" })).toBeInTheDocument();
    });
  });

  it("avatar-group/data-attributes: marks each part with data-slot, and the size and shape on the root", () => {
    const { container } = render(AvatarGroup, { props: { people: LINKED, label: "Team", total: 9, size: "sm", shape: "square" } });
    expect(root(container)).toHaveAttribute("data-size", "sm");
    expect(root(container)).toHaveAttribute("data-shape", "square");
    // The parts of an Avatar and of a Popover are their own business.
    const own = [...root(container).querySelectorAll('[data-slot]:not(.avatar *, .popover > *, .popover > [data-slot="header"] *)')];
    expect([...new Set(own.map((part) => part.getAttribute("data-slot")))]).toEqual(["list", "item", "link", "count", "rows", "row", "rest"]);
  });
});
```
:::
::

## Sources

- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/), for the `list`, `group` and `img` roles, and why people in a team are items of a list
- [HTML Standard: The popover attribute](https://html.spec.whatwg.org/multipage/popover.html), for a panel that opens with `popovertarget` and closes on `Escape` or a press outside, with no script
- [CSS Color Adjustment Module Level 1](https://www.w3.org/TR/css-color-adjust-1/), for forced colors, where shadows go and borders stay
- [Scott O'Hara: "Fixing" Lists](https://www.scottohara.me/blog/2019/01/12/lists-and-safari.html), for Safari dropping a list's role when its bullets are removed, and `role="list"` to keep it
- [MDN: The title attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/title), for the people a name on hover leaves out
- [MDN: Intl.PluralRules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules), for picking a plural form in each language
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 1.1.1: Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html), for each face's name and the count's
- [Understanding SC 1.3.1: Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), for people who belong together marked up as a list
- [Understanding SC 1.3.2: Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) and [SC 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), for one order in the markup, on the screen and with `Tab`, and for keeping people's place
- [Understanding SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), for the count's text, and [SC 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the focus ring
- [Understanding SC 1.4.4: Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) and [SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), for faces that grow with the text and wrap
- [Understanding SC 2.1.1: Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), for hidden names that open without a mouse
- [Understanding SC 2.4.11: Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), for what WCAG asks of a focused face, less than the whole ring we ask for
- [Understanding SC 2.5.3: Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html), for a count whose name starts with the "+3" people see
- [Understanding SC 2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), for the 24 × 24px each link and the count keep
- [Understanding SC 4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), for what needs a name, which a list doesn't
- [Atlassian Design System: Avatar group](https://atlassian.design/components/avatar-group/usage), for a list with a name of its own and a limit of five faces
- [Fluent UI: AvatarGroupPopover](https://raw.githubusercontent.com/microsoft/fluentui/master/packages/react-components/react-avatar/library/src/components/AvatarGroupPopover/useAvatarGroupPopover.tsx), for a count that's a button and opens a list
- [Material UI: Avatar](https://mui.com/material-ui/react-avatar/) and [its source](https://raw.githubusercontent.com/mui/material-ui/master/packages/mui-material/src/AvatarGroup/AvatarGroup.js), for `max` and `total`, and for the reversed markup we chose not to use
- [Nuxt UI: AvatarGroup](https://ui.nuxt.com/docs/components/avatar-group), for the first face on top, with the row laid out backwards
- [Primer: Avatar stack](https://primer.style/product/components/avatar-stack/), for a limit of four
