---
title: Toolbar
description: How to build a toolbar that keyboard users pass with one press of Tab, that keeps every tool's own keys and never loses people's place.
seo:
  title: "Accessible Toolbar - Guidelines"
navigation:
  title: Overview
  category: Actions
---

Toolbars keep the tools for one thing close together, like the ones that format your text or work on a drawing. Keyboard users get in with one press of `Tab`, move between the tools with the arrow keys and leave with the next `Tab`.

Think of 20 tab stops between a title and the text below it, a bar that says it's a toolbar and has no arrow keys, or an Undo button that turns itself off and drops your focus at the top of the page. Some people give up on the way across, some lose the keys they read with, and some lose their place.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/toolbar/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a toolbar looks, from its parts and the lines between its tools to what happens in a column, on a phone and in forced colors.
:::

:::card{to="/docs/components/toolbar/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a toolbar behaves for every person, input and setting, from its arrow keys and its one tab stop to tools that come and go.
:::

:::card{to="/docs/components/toolbar/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Toolbar, with three typed props, and tools that go in as they are, with no wrapper around them.
:::

:::card{to="/docs/components/toolbar/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a toolbar, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Toolbar from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can use the arrow keys as you read.

Inkline's Toolbar has the standard's names for its props and its slot. Nobody has tried it with a screen reader yet.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Toolbar with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/toolbar/ax#deterministic).

With Astro picked, the examples show the toolbar [before its script runs](/docs/components/toolbar/ux#before-the-script-runs), since Inkline's Astro preview runs no client code. `Tab` reaches every tool, and the arrow keys don't move between them. The playground shows React there.

In the playground, change the text's style or its alignment, then step back with Undo. Set `orientation` to `vertical` to turn the bar into a column.

::inkline-example{example="toolbar/ToolbarPlayground" title="Toolbar playground" controls :height="420"}
::

| Aspect   | Toolbar                                                                                             |
| -------- | --------------------------------------------------------------------------------------------------- |
| Element  | A `<div>` around the tools, which go in as they are                                                 |
| Role     | `toolbar` once its keys work, and `group` until then                                                |
| Name     | `label`, or visible text through `ariaLabelledby`                                                   |
| Keyboard | One tab stop. The arrow keys along the bar, `Home` and `End` move between the tools                 |
| Focus    | Comes back to the last tool used, and moves to the tool beside one that goes                        |
| Tools    | Buttons, links, checkboxes, toggle groups, selects, and the buttons that open a menu or a popover   |
| Not in it | Text fields, comboboxes, number inputs and sliders                                                 |
| Layout   | A row that wraps, or a column                                                                       |
| Pattern  | The APG's [Toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/)                              |
| WCAG 2.2 | 1.3.1, 1.4.10, 2.1.1, 2.1.2, 2.4.3, 2.4.7, 2.5.8, 4.1.2 and 4.1.3, among others                     |

One or two buttons, the fields of a form and the links to your site's pages each fit something else better. [Toolbar or something else?](/docs/components/toolbar/ux#toolbar-or-something-else) says which.

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A toolbar meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Toolbar, so they're the ones to check when you build or review one. **Usage** rules are met by the pages that use it, like where a bar for selected things goes, so they're the ones to check when you review a screen. **Both** rules need the two to work together, like the name: the Toolbar puts it where screen readers find it, as long as you write one.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and name the success criteria behind each rule that rests on it. Many of the rules about keys come from the **APG** and **WAI-ARIA**. The rest are our own **Open Components** rules, like ignoring a key that's still held down.

A rule that asks for more than its criterion says **beyond**, like moving across radios without picking one. WCAG covers changes that take people somewhere else, and says nothing about a changed setting.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/toolbar/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/toolbar/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/toolbar/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/toolbar/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves.

`tools.ts` has the keys, the tab stop and the focus, with no framework in it, so it's the file to keep whichever framework you use. `Toolbar.vue` adds the name, the role and the look.

It reads the same theme tokens as the Button, so copy [`tokens.css`](/docs/components/button#reference-implementation) from the Button's reference implementation into your theme too.

The tests are in `Toolbar.test.ts`. They put our Button, Checkbox, Dropdown Menu, Popover, Select and Toggle Group in the toolbar, so copy those too. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [Toolbar.vue]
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
```

```vue [ToolbarSeparator.vue]
<script setup lang="ts">
import { inject } from "vue";
import { toolbarOrientationKey } from "./Toolbar.vue";

const orientation = inject(toolbarOrientationKey, () => "horizontal" as const);
</script>

<template>
  <!-- A line between tools, across the way the toolbar runs. It never takes focus, so the arrow
       keys pass it by. A separator is horizontal unless it says otherwise, so in a column it
       says nothing. -->
  <div class="toolbar-separator" role="separator" :aria-orientation="orientation() === 'vertical' ? undefined : 'vertical'" data-slot="separator" />
</template>

<style scoped>
@layer theme, base, components, utilities;

@layer components {
  .toolbar-separator {
    align-self: stretch;
    flex-shrink: 0;
    /* A border, since forced colors mode keeps borders and drops backgrounds. */
    border: 0 solid var(--toolbar--separator--color);
    border-block-start-width: var(--toolbar--separator--thickness);
  }
  .toolbar-separator[aria-orientation="vertical"] {
    border-block-start-width: 0;
    border-inline-start-width: var(--toolbar--separator--thickness);
  }
}
</style>
```

```ts [tools.ts]
// What the Toolbar does in the page, with no framework in it: one tab stop for every tool, and
// the arrow keys between them. The tools don't know they're in a toolbar.

/** What can be a tool. Anything else keeps its own keys and its own tab stop. */
const TOOL = 'a, button, select, input:is([type="radio"], [type="checkbox"], [type="button"], [type="submit"], [type="reset"])';
/** A control that needs the arrow keys for itself, or takes text. */
const UNSUPPORTED =
  'textarea, [contenteditable]:not([contenteditable="false"]), [role="slider"], [role="spinbutton"], input:not([type="radio"], [type="checkbox"], [type="button"], [type="submit"], [type="reset"], [type="hidden"])';
/** What a tool opens. It can sit in the toolbar's markup, and what's in it isn't a tool. */
const LAYER = '[popover], dialog, [role="menu"], [role="listbox"], [role="dialog"]';
/** A tool whose menu or list is open. Focus can stay on the tool then, and the keys are the list's. */
const OPEN = '[aria-expanded="true"]:is([role="combobox"], [aria-haspopup="menu"], [aria-haspopup="listbox"])';

function inLayer(root: HTMLElement, element: Element) {
  const layer = element.closest(LAYER);
  return layer !== null && layer !== root && root.contains(layer);
}

const isRadio = (element: Element | undefined): element is HTMLInputElement => element?.matches('input[type="radio"]') ?? false;

// Radios without a name are each a group of one.
const inGroup = (radio: HTMLInputElement, other: Element) =>
  other === radio || (isRadio(other) && radio.name !== "" && other.name === radio.name && other.form === radio.form);

// `hidden` counts even where a style like `display: flex` still draws the tool, since Chrome takes
// its focus away all the same. jsdom has no layout, so `hidden` is all it reads.
const isVisible = (element: HTMLElement) => !element.closest("[hidden]") && (element.checkVisibility?.({ visibilityProperty: true }) ?? true);

/** Whether people can get to the element now: it's on show, and nothing around it turned it off. */
const isReachable = (element: HTMLElement) => !element.matches('[aria-hidden="true"], [aria-hidden="true"] *, [inert], [inert] *') && isVisible(element);

// An open native <select> keeps focus too. Browsers without `:open` don't say.
const hasOpenList = (tool: HTMLElement) => tool.matches(OPEN) || (tool.matches("select") && (globalThis.CSS?.supports?.("selector(:open)") ?? false) && tool.matches(":open"));

// The tool never sees a key the toolbar takes, or a menu's button would open its menu.
function take(event: KeyboardEvent) {
  event.preventDefault();
  event.stopPropagation();
}

/** The controls in the toolbar that it doesn't support, for a warning in development. */
export function unsupported(root: HTMLElement): Array<Element> {
  return [...root.querySelectorAll(UNSUPPORTED)].filter((element) => !inLayer(root, element));
}

/** Gives the toolbar its keys and its one tab stop. Returns what takes them away again. */
export function connectToolbar(root: HTMLElement): () => void {
  /** The tools as last seen, in the order they have in the page. */
  let tools: Array<HTMLElement> = [];
  /** The last tool used, which is where people come back to. */
  let current: HTMLElement | undefined;
  /** The tool that has focus. */
  let focused: HTMLElement | undefined;
  /** The key that's down, and the one that was down as the toolbar moved focus. */
  let down: string | undefined;
  let stale: string | undefined;
  /** Each tool's own `tabindex`, from before the toolbar wrote one. */
  const own = new Map<HTMLElement, string | null>();
  /** Every element whose size is watched, on show or not. */
  const watched = new Set<HTMLElement>();

  const controller = new AbortController();
  const { signal } = controller;
  const mutations = new MutationObserver(settle);
  // CSS can hide a tool with no change to the markup. Its size changes, though.
  const sizes = typeof ResizeObserver === "function" ? new ResizeObserver(refresh) : undefined;

  const ownTabindex = (element: HTMLElement) => (own.has(element) ? own.get(element) : element.getAttribute("tabindex"));

  function isTool(element: HTMLElement) {
    if (element.matches(":disabled")) {
      return false;
    }
    // A link with no `href` takes focus only when its own `tabindex` says so, and a button that
    // took itself out of the tab order belongs to another control.
    const tabindex = ownTabindex(element);
    return tabindex !== "-1" && (tabindex === "0" || !element.matches("a:not([href])"));
  }

  // The browser stops on the radio that's on, and on no other radio of its group. When that one
  // is disabled or hidden, `Tab` passes the whole group by, so the stop has to be elsewhere.
  function takesTab(tool: HTMLElement) {
    if (!isRadio(tool) || tool === focused) {
      return true;
    }
    const on = [...root.querySelectorAll("input")].find((other) => inGroup(tool, other) && other.checked);
    return !on || tools.includes(on);
  }

  function writeTabindexes() {
    const stop = current && !takesTab(current) ? (tools.find(takesTab) ?? current) : current;
    for (const [tool, tabindex] of own) {
      if (!tools.includes(tool)) {
        restore(tool, tabindex);
      }
    }
    for (const tool of tools) {
      if (!own.has(tool)) {
        own.set(tool, tool.getAttribute("tabindex"));
      }
      // While focus is elsewhere, every radio of the group has the stop, and the browser picks the
      // one that's on. While it's in the group, only the focused one has it, or `Tab` would go to
      // the one that's on, and not out.
      const isStop = tool === stop || (!focused && isRadio(stop) && inGroup(stop, tool));
      const value = isStop ? "0" : "-1";
      if (tool.getAttribute("tabindex") !== value) {
        tool.setAttribute("tabindex", value);
      }
    }
    // Drops only the records of what it just wrote, since refresh() has read the others.
    mutations.takeRecords();
  }

  function restore(tool: HTMLElement, tabindex: string | null) {
    if (tabindex === null) {
      tool.removeAttribute("tabindex");
    } else {
      tool.setAttribute("tabindex", tabindex);
    }
    own.delete(tool);
  }

  /** The tool after one that can't be used any more, or else the one before it. */
  function beside(gone: HTMLElement | undefined, before: Array<HTMLElement>) {
    if (!gone) {
      return undefined;
    }
    // Still in the page, so its place says which tool is next, one that just turned on included.
    if (root.contains(gone)) {
      const next = tools.find((tool) => gone.compareDocumentPosition(tool) & Node.DOCUMENT_POSITION_FOLLOWING);
      return next ?? tools.at(-1);
    }
    const at = before.indexOf(gone);
    return before.slice(at + 1).find((tool) => tools.includes(tool)) ?? before.slice(0, Math.max(at, 0)).findLast((tool) => tools.includes(tool));
  }

  // Takes in what changed in the page: tools that came, went, or can't be used any more.
  function settle(records: Array<MutationRecord>) {
    for (const { attributeName, target } of records) {
      if (attributeName === "tabindex" && own.has(target as HTMLElement)) {
        own.set(target as HTMLElement, (target as HTMLElement).getAttribute("tabindex"));
      }
    }

    const candidates = [...root.querySelectorAll<HTMLElement>(TOOL)].filter((element) => !inLayer(root, element));
    for (const element of candidates) {
      if (!watched.has(element)) {
        watched.add(element);
        sizes?.observe(element);
      }
    }
    for (const element of watched) {
      if (!candidates.includes(element)) {
        watched.delete(element);
        sizes?.unobserve(element);
      }
    }

    const before = tools;
    const usable = candidates.filter(isTool);
    const reachable = usable.filter(isReachable);
    // While people can reach none of them, like in a closed panel or behind a dialog, the bar keeps
    // its tools, and so the last one used.
    tools = reachable.length > 0 ? reachable : usable;
    if (!current || !tools.includes(current)) {
      current = beside(current, before) ?? tools[0];
    }

    const lost = focused && !tools.includes(focused) ? focused : undefined;
    if (lost) {
      focused = undefined;
    }
    writeTabindexes();
    // Focus moves only when it had nowhere else to go, so the page can still move it first.
    const { activeElement, body } = root.ownerDocument;
    if (lost && (!activeElement || activeElement === body || activeElement === lost)) {
      stale = down;
      current?.focus();
    }
  }

  // Reads what's pending before it writes. Without that, a tool that turned itself off in its own
  // click is missed, and in Firefox focus falls to the page.
  function refresh() {
    settle(mutations.takeRecords());
  }

  /** Whether the key has been down since before the toolbar moved focus. It would press the next tool. */
  function isStale(event: KeyboardEvent) {
    const key = event.code || event.key;
    const pressed = event.type === "keydown" && !event.repeat;
    const ignored = key === stale && !pressed;
    if (key === stale && (pressed || event.type === "keyup")) {
      stale = undefined;
    }
    if (event.type === "keydown") {
      down = key;
    } else if (key === down) {
      down = undefined;
    }
    return ignored;
  }

  /** The tool a key moves to, or nothing when it isn't one of the toolbar's keys. */
  function destination(tool: HTMLElement, key: string) {
    const isColumn = root.dataset.orientation === "vertical";
    const isRtl = getComputedStyle(root).direction === "rtl";
    const steps = new Map([
      ["ArrowDown", 1],
      ["ArrowUp", -1],
      ["ArrowRight", isRtl ? -1 : 1],
      ["ArrowLeft", isRtl ? 1 : -1],
    ]);
    if (key === "Home" || key === "End") {
      return tools.at(key === "Home" ? 0 : -1);
    }
    const step = steps.get(key);
    if (step === undefined) {
      return undefined;
    }
    const isAlong = (key === "ArrowDown" || key === "ArrowUp") === isColumn;
    // The other two arrows are the tool's own. In a radio group the browser would pick with them,
    // so they move inside the group instead.
    if (!isAlong && !isRadio(tool)) {
      return undefined;
    }
    const among = isAlong ? tools : tools.filter((other) => inGroup(tool as HTMLInputElement, other));
    return among.at((among.indexOf(tool) + step) % among.length);
  }

  function onKeydown(event: KeyboardEvent) {
    if (isStale(event)) {
      take(event);
      return;
    }
    refresh();
    const tool = tools.find((one) => one === event.target);
    if (!tool || event.ctrlKey || event.altKey || event.metaKey || event.isComposing || hasOpenList(tool)) {
      return;
    }
    if (isRadio(tool) && event.key === "Enter") {
      take(event);
      if (!tool.checked) {
        tool.click();
      }
      return;
    }
    const next = destination(tool, event.key);
    if (next) {
      take(event);
      next.focus();
    }
  }

  function leave() {
    focused = undefined;
    refresh();
  }

  function use(target: EventTarget | null) {
    const tool = tools.find((one) => one.contains(target as Node));
    current = tool ?? current;
    return tool;
  }

  // In the capture phase, so the toolbar hears a key before the tool does.
  root.addEventListener("keydown", onKeydown, { signal, capture: true });
  root.addEventListener(
    "keyup",
    (event) => {
      // `Space` presses a button as it's let go.
      if (isStale(event)) {
        take(event);
      }
    },
    { signal, capture: true },
  );
  root.addEventListener(
    "focusin",
    (event) => {
      refresh();
      focused = use(event.target);
      writeTabindexes();
    },
    { signal },
  );
  root.addEventListener(
    "focusout",
    (event) => {
      if (event.relatedTarget) {
        leave();
        return;
      }
      // Focus went to nothing: people pressed the page or another window, or the tool is gone.
      // One that's gone is settled first, and it hands focus on.
      const tool = event.target;
      setTimeout(() => {
        if (!signal.aborted && focused === tool && root.ownerDocument.activeElement !== tool) {
          refresh();
          if (focused === tool) {
            leave();
          }
        }
      });
    },
    { signal },
  );
  // Safari doesn't focus a button that's clicked, and it's still the last tool used.
  root.addEventListener(
    "click",
    (event) => {
      use(event.target);
      refresh();
    },
    { signal },
  );

  // `visibility`, or a rule in a stylesheet, can hide the stop with no event, no new size and no new
  // attribute, and `Tab` would then pass the bar by. So it looks again before the browser moves focus.
  root.ownerDocument.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Tab") {
        refresh();
      }
    },
    { signal, capture: true },
  );

  mutations.observe(root, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["aria-hidden", "disabled", "hidden", "href", "inert", "tabindex", "type"],
  });
  settle([]);
  // People can be on a tool before the script runs.
  focused = use(root.ownerDocument.activeElement);
  writeTabindexes();

  return () => {
    controller.abort();
    mutations.disconnect();
    sizes?.disconnect();
    for (const [tool, tabindex] of own) {
      restore(tool, tabindex);
    }
  };
}
```

```ts [Toolbar.test.ts]
import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, reactive, ref, watch } from "vue";
import type { VNodeChild } from "vue";
import { renderToString } from "vue/server-renderer";
import Button from "../button/Button.vue";
import Checkbox from "../checkbox/Checkbox.vue";
import DropdownMenu from "../dropdown-menu/DropdownMenu.vue";
import DropdownMenuItem from "../dropdown-menu/DropdownMenuItem.vue";
import Link from "../link/Link.vue";
import Popover from "../popover/Popover.vue";
import Select from "../select/Select.vue";
import ToggleGroup from "../toggle-group/ToggleGroup.vue";
import Toolbar from "./Toolbar.vue";
import type { ToolbarProps } from "./Toolbar.vue";
import ToolbarSeparator from "./ToolbarSeparator.vue";

const alignments = [
  { value: "left", label: "Left" },
  { value: "center", label: "Center" },
  { value: "right", label: "Right" },
];
const styles = [
  { value: "bold", label: "Bold" },
  { value: "italic", label: "Italic" },
];
const fonts = [
  { value: "sans", label: "Sans" },
  { value: "serif", label: "Serif" },
];

const user = userEvent.setup();
const bar = () => screen.getByRole("toolbar");
const tool = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
const radio = (name: string) => screen.getByRole<HTMLInputElement>("radio", { name });

/** What has focus, by its name. */
function at() {
  const { activeElement } = document;
  if (!activeElement || activeElement === document.body) {
    return "nothing";
  }
  return activeElement.getAttribute("aria-label") ?? (activeElement.closest("label") ?? activeElement).textContent.trim();
}

async function press(key: string) {
  await user.keyboard(`{${key}}`);
  return at();
}

/** Presses a key a number of times, and says where focus was after each one. */
async function pressEach(key: string, times: number) {
  const seen: Array<string> = [];
  for (let i = 0; i < times; i++) {
    seen.push(await press(key));
  }
  return seen;
}

// The toolbar hears of a change in the page from an observer, which runs right after it.
async function changed(change: () => void) {
  change();
  await nextTick();
  await nextTick();
}

// jsdom has no popovers and doesn't scroll, so these only fire the events a browser fires, and count what opens.
let opened: Array<string> = [];
beforeEach(() => {
  opened = [];
  const toggle = (element: HTMLElement, newState: string) => {
    if (newState === "open") {
      opened.push(element.getAttribute("role") ?? element.tagName);
    }
    element.dispatchEvent(Object.assign(new Event("beforetoggle"), { newState }));
    element.style.display = newState === "open" ? "flex" : "";
    element.dispatchEvent(Object.assign(new Event("toggle"), { newState }));
  };
  Object.assign(HTMLElement.prototype, {
    showPopover(this: HTMLElement) {
      toggle(this, "open");
    },
    hidePopover(this: HTMLElement) {
      toggle(this, "closed");
    },
    scrollIntoView() {},
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  for (const name of ["showPopover", "hidePopover", "scrollIntoView"]) {
    Reflect.deleteProperty(HTMLElement.prototype, name);
  }
});

async function renderBar(tools: () => VNodeChild, props: ToolbarProps & Record<string, unknown> = {}) {
  render({
    render: () => [h("button", "Before"), h(Toolbar, { label: "Text formatting", ...props }, tools), h("button", "After")],
  });
  // The role comes with the keys, in the render after it mounts.
  await nextTick();
}

/** A button, both kinds of toggle group, a menu and a select, with every value they hold. */
async function renderEveryTool(props: ToolbarProps & Record<string, unknown> = {}) {
  const values = reactive({ align: "center", styles: ["bold"], font: "sans" });
  await renderBar(
    () => [
      h(Button, { label: "Undo" }),
      h(ToolbarSeparator),
      h(ToggleGroup, {
        label: "Style",
        multiple: true,
        options: styles,
        modelValue: values.styles,
        "onUpdate:modelValue": (next) => (values.styles = next as Array<string>),
      }),
      h(ToggleGroup, {
        label: "Alignment",
        options: alignments,
        modelValue: values.align,
        "onUpdate:modelValue": (next) => (values.align = next as string),
      }),
      h(Button, { label: "More", popovertarget: "more", "aria-haspopup": "menu" }),
      h(DropdownMenu, { id: "more" }, () => [h(DropdownMenuItem, () => "Duplicate"), h(DropdownMenuItem, () => "Archive")]),
      h(Select, {
        id: "font",
        "aria-label": "Font",
        options: fonts,
        modelValue: values.font,
        "onUpdate:modelValue": (next) => (values.font = next as string),
      }),
    ],
    props,
  );
  return values;
}
const EVERY_TOOL = ["Undo", "Bold", "Italic", "Left", "Center", "Right", "More", "Font"];

describe("Toolbar", () => {
  describe("its name and its role", () => {
    it("toolbar/named: takes its name from label, or from visible text", async () => {
      render({
        render: () => [
          h(Toolbar, { label: "Text formatting" }, () => h(Button, { label: "Undo" })),
          h("h2", { id: "page-tools" }, "Page"),
          h(Toolbar, { label: "Ignored", ariaLabelledby: "page-tools" }, () => h(Button, { label: "Print" })),
        ],
      });

      expect(await screen.findByRole("toolbar", { name: "Text formatting" })).toBeVisible();
      expect(screen.getByRole("toolbar", { name: "Page" })).not.toHaveAttribute("aria-label");
    });

    it("toolbar/role: is a toolbar once its keys work, and says when it's a column", async () => {
      const { rerender } = render(Toolbar, { props: { label: "Tools" }, slots: { default: () => h(Button, { label: "Undo" }) } });
      await nextTick();
      expect(bar()).not.toHaveAttribute("aria-orientation");

      await rerender({ orientation: "vertical" });
      expect(bar()).toHaveAttribute("aria-orientation", "vertical");
    });

    it("toolbar/before-script: is a named group from the server, and every tool has a tab stop", async () => {
      const html = await renderToString(
        createSSRApp({
          render: () =>
            h(Toolbar, { label: "Tools", orientation: "vertical" }, () => [h(Button, { label: "Undo" }), h(Button, { label: "Redo" })]),
        }),
      );
      const page = document.createElement("div");
      page.innerHTML = html;

      const root = page.querySelector(".toolbar")!;
      expect(root).toHaveAttribute("role", "group");
      expect(root).toHaveAttribute("aria-label", "Tools");
      expect(root).not.toHaveAttribute("aria-orientation");
      expect([...root.querySelectorAll("button")].map((button) => button.tabIndex)).toEqual([0, 0]);
    });

    it("toolbar/separator-role: a separator crosses the way the tools run, and never takes focus", async () => {
      const { rerender } = render(Toolbar, {
        props: { label: "Tools" },
        slots: { default: () => [h(Button, { label: "Undo" }), h(ToolbarSeparator), h(Button, { label: "Redo" })] },
      });
      expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
      expect(screen.getByRole("separator")).not.toHaveAttribute("tabindex");

      tool("Undo").focus();
      expect(await press("ArrowRight")).toBe("Redo");

      // A separator is horizontal unless it says otherwise.
      await rerender({ orientation: "vertical" });
      expect(screen.getByRole("separator")).not.toHaveAttribute("aria-orientation");
    });
  });

  describe("the keys", () => {
    it("toolbar/one-tab-stop: Tab goes in once and out once, both ways", async () => {
      await renderEveryTool();

      expect(await pressEach("Tab", 3)).toEqual(["Before", "Undo", "After"]);
      expect(await press("Shift>}{Tab}{/Shift")).toBe("Undo");
      expect(await press("Shift>}{Tab}{/Shift")).toBe("Before");
    });

    it("toolbar/one-tab-stop: gives the stop to another tool when Tab can't reach the radio group", async () => {
      await renderBar(() => [
        h(ToggleGroup, {
          label: "Alignment",
          modelValue: "center",
          options: alignments.map((option) => ({ ...option, disabled: option.value === "center" })),
        }),
        h(Button, { label: "Undo" }),
      ]);

      // Browsers pass a group by when the radio that's on is disabled.
      expect(tool("Undo")).toHaveAttribute("tabindex", "0");
      expect(radio("Left")).toHaveAttribute("tabindex", "-1");
    });

    it("toolbar/arrow-keys: left and right move in a row, and wrap at the ends", async () => {
      await renderEveryTool();
      tool("Undo").focus();

      expect(await pressEach("ArrowRight", EVERY_TOOL.length)).toEqual([...EVERY_TOOL.slice(1), "Undo"]);
      expect(await pressEach("ArrowLeft", EVERY_TOOL.length)).toEqual(EVERY_TOOL.toReversed());
    });

    it("toolbar/arrow-keys: up and down move in a column, and wrap at the ends", async () => {
      await renderEveryTool({ orientation: "vertical" });
      tool("Undo").focus();

      expect(await pressEach("ArrowDown", EVERY_TOOL.length)).toEqual([...EVERY_TOOL.slice(1), "Undo"]);
      expect(await pressEach("ArrowUp", EVERY_TOOL.length)).toEqual(EVERY_TOOL.toReversed());
      expect(await press("ArrowRight")).toBe("Undo");
    });

    it("toolbar/home-end: Home and End move to the first and the last tool", async () => {
      await renderEveryTool();
      tool("Bold").focus();

      expect(await press("End")).toBe("Font");
      expect(await press("Home")).toBe("Undo");
    });

    it("toolbar/rtl-keys: the left arrow moves to the next tool in right-to-left text", async () => {
      await renderEveryTool({ dir: "rtl" });
      tool("Undo").focus();

      expect(await pressEach("ArrowLeft", EVERY_TOOL.length)).toEqual([...EVERY_TOOL.slice(1), "Undo"]);
      expect(await press("ArrowRight")).toBe("Font");
    });

    it("toolbar/return-focus: comes back to the last tool used", async () => {
      await renderEveryTool();
      tool("Undo").focus();
      await press("ArrowRight");
      expect(await press("Tab")).toBe("After");
      expect(await press("Shift>}{Tab}{/Shift")).toBe("Bold");
    });

    it("toolbar/return-focus: comes back to the last tool people clicked, in browsers that don't focus it", async () => {
      await renderEveryTool();
      tool("Italic").click();
      expect(tool("Italic")).toHaveAttribute("tabindex", "0");
      expect(tool("Undo")).toHaveAttribute("tabindex", "-1");
    });

    it("toolbar/return-focus: leaves a radio group's stop to the browser, which picks the one that's on", async () => {
      await renderEveryTool();
      radio("Left").focus();
      expect([radio("Left").tabIndex, radio("Center").tabIndex, radio("Right").tabIndex]).toEqual([0, -1, -1]);

      screen.getByRole("button", { name: "After" }).focus();
      expect([radio("Left").tabIndex, radio("Center").tabIndex, radio("Right").tabIndex]).toEqual([0, 0, 0]);
      expect(tool("Undo")).toHaveAttribute("tabindex", "-1");
    });

    it.each([
      ["a row", "ArrowRight", {}],
      ["right-to-left text", "ArrowLeft", { dir: "rtl" }],
      ["a column", "ArrowDown", { orientation: "vertical" as const }],
    ])("toolbar/moving-changes-nothing: crossing every tool in %s picks nothing and opens nothing", async (_, next, props) => {
      const values = await renderEveryTool(props);
      tool("Undo").focus();
      await pressEach(next, EVERY_TOOL.length * 2);

      expect(values).toEqual({ align: "center", styles: ["bold"], font: "sans" });
      expect(radio("Center")).toBeChecked();
      expect(opened).toEqual([]);
    });

    it("toolbar/moving-changes-nothing: Space and Enter each pick a radio", async () => {
      const values = await renderEveryTool();
      radio("Center").focus();

      await press("ArrowLeft");
      await user.keyboard(" ");
      expect(values.align).toBe("left");
      await pressEach("ArrowRight", 2);
      await press("Enter");
      expect(values.align).toBe("right");
    });

    it("toolbar/moving-changes-nothing: the other two arrows move inside a radio group, and pick nothing", async () => {
      const values = await renderEveryTool();
      radio("Left").focus();

      expect(await pressEach("ArrowDown", 3)).toEqual(["Center", "Right", "Left"]);
      expect(await press("ArrowUp")).toBe("Right");
      expect(values.align).toBe("center");
      expect(radio("Center")).toBeChecked();
    });
  });

  describe("the tools", () => {
    it("toolbar/tools-keep-their-keys: a menu's button, an open menu and a select keep the keys the toolbar doesn't use", async () => {
      const values = await renderEveryTool();

      tool("More").focus();
      await press("ArrowDown");
      expect(opened).toEqual(["menu"]);
      expect(at()).toBe("Duplicate");
      expect(await press("End")).toBe("Archive");
      expect(await press("ArrowRight")).toBe("Archive");
      expect(await press("Escape")).toBe("More");

      expect(await press("ArrowRight")).toBe("Font");
      await press("ArrowDown");
      expect(screen.getByRole("combobox")).toHaveAttribute("aria-expanded", "true");
      // The list's own End, and focus stays where it is.
      expect(await press("End")).toBe("Font");
      await press("Enter");
      expect(values.font).toBe("serif");
      expect(await press("Home")).toBe("Undo");
    });

    it("toolbar/tools-keep-their-keys: a button, a toggle, a checkbox and a link work as they do outside", async () => {
      const onClick = vi.fn();
      const onFollow = vi.fn((event: Event) => event.preventDefault());
      const value = ref<Array<string>>([]);
      await renderBar(() => [
        h(Button, { label: "Undo", onClick }),
        h(ToggleGroup, {
          label: "Style",
          multiple: true,
          options: styles,
          modelValue: value.value,
          "onUpdate:modelValue": (next) => (value.value = next as Array<string>),
        }),
        h(Checkbox, {}, () => "Show rulers"),
        h(Link, { href: "/help", label: "Help", onClick: onFollow }),
        h(Button, { label: "Link options", popovertarget: "link" }),
        h(Popover, { id: "link", title: "Link" }, () => h("input", { "aria-label": "Address" })),
      ]);

      tool("Undo").focus();
      await press("Enter");
      await user.keyboard(" ");
      expect(onClick).toHaveBeenCalledTimes(2);

      expect(await press("ArrowRight")).toBe("Bold");
      await user.keyboard(" ");
      expect(value.value).toEqual(["bold"]);

      await pressEach("ArrowRight", 2);
      await user.keyboard(" ");
      expect(screen.getByRole("checkbox", { name: "Show rulers" })).toBeChecked();

      expect(await press("ArrowRight")).toBe("Help");
      await press("Enter");
      expect(onFollow).toHaveBeenCalledOnce();

      // What's in the popover isn't a tool, so the last tool is the button that opens it.
      expect(await press("End")).toBe("Link options");
    });

    it("toolbar/tools-keep-their-keys: leaves shortcuts with a modifier alone", async () => {
      await renderEveryTool();
      tool("Undo").focus();
      for (const modifier of ["Control", "Alt", "Meta"]) {
        expect(await press(`${modifier}>}{ArrowRight}{/${modifier}`)).toBe("Undo");
      }
    });

    it("toolbar/no-trap: a text field and a slider keep their keys and their own tab stop", async () => {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      await renderBar(() => [
        h(Button, { label: "Undo" }),
        h("input", { "aria-label": "Zoom", value: "100" }),
        h("input", { type: "range", "aria-label": "Volume" }),
        h(Button, { label: "Redo" }),
      ]);

      tool("Undo").focus();
      expect(await press("ArrowRight")).toBe("Redo");
      tool("Undo").focus();
      expect(await press("Tab")).toBe("Zoom");
      expect(await pressEach("ArrowLeft", 2)).toEqual(["Zoom", "Zoom"]);
      expect(await press("Home")).toBe("Zoom");
      expect(await press("Tab")).toBe("Volume");
      expect(await press("ArrowRight")).toBe("Volume");
      expect(await press("Tab")).toBe("After");
    });

    it("toolbar/plain-tools: any button or link is a tool as it is, and gets its own tabindex back", async () => {
      const { rerender } = render(
        {
          props: ["on"],
          setup: (props: { on?: boolean }) => () => {
            const tools = [h("button", "Cut"), h("a", { href: "/help" }, "Help"), h("a", { tabindex: "0", role: "link", "aria-disabled": "true" }, "Print"), h("a", "Not a link")];
            return props.on ? h(Toolbar, { label: "Tools" }, () => tools) : null;
          },
        },
        { props: { on: true } },
      );
      const [cut, help, print, plain] = ["Cut", "Help", "Print", "Not a link"].map((name) => screen.getByText(name));

      cut!.focus();
      expect(await pressEach("ArrowRight", 3)).toEqual(["Help", "Print", "Cut"]);
      expect(plain).not.toHaveAttribute("tabindex");

      await rerender({ on: false });
      expect([cut, help, print].map((element) => element!.getAttribute("tabindex"))).toEqual([null, null, "0"]);
    });

    it("toolbar/plain-tools: leaves out a button that took itself out of the tab order", async () => {
      await renderBar(() => [h(Button, { label: "Undo" }), h("button", { tabindex: "-1" }, "Clear"), h(Button, { label: "Redo" })]);
      tool("Undo").focus();
      expect(await press("ArrowRight")).toBe("Redo");
    });
  });

  describe("tools that come and go", () => {
    /** Three buttons, each one there, hidden or disabled as the test says. */
    async function renderChanging() {
      const redo = reactive({ shown: true, hidden: false, disabled: false });
      const last = reactive({ shown: true });
      await renderBar(() => [
        h(Button, { label: "Undo" }),
        redo.shown ? h(Button, { label: "Redo", hidden: redo.hidden, disabled: redo.disabled }) : null,
        last.shown ? h(Button, { label: "Print" }) : null,
      ]);
      return { redo, last };
    }
    const stops = () =>
      [...bar().querySelectorAll("button")].flatMap((button) => (button.tabIndex === 0 && !button.disabled && !button.hidden ? [button.textContent.trim()] : []));

    it.each([
      ["goes", { shown: false }],
      ["is hidden", { hidden: true }],
      ["gets disabled", { disabled: true }],
    ])("toolbar/keeps-focus: when the focused tool %s, focus moves to the next one", async (_, change) => {
      const { redo } = await renderChanging();
      tool("Redo").focus();

      await changed(() => Object.assign(redo, change));
      expect(at()).toBe("Print");
      expect(stops()).toEqual(["Print"]);

      // It comes back as a tool, and focus stays where it went.
      await changed(() => Object.assign(redo, { shown: true, hidden: false, disabled: false }));
      expect(at()).toBe("Print");
      expect(stops()).toEqual(["Print"]);
      expect(await press("ArrowLeft")).toBe("Redo");
    });

    it("toolbar/keeps-focus: a tool that turns on as another turns off is the next one", async () => {
      const step = ref(0);
      await renderBar(() => [
        h(Button, { label: "Undo", disabled: step.value === 1 }),
        h(Button, { label: "Redo", disabled: step.value === 0 }),
        h(Button, { label: "Print" }),
      ]);
      tool("Undo").focus();
      await changed(() => (step.value = 1));
      expect(at()).toBe("Redo");
    });

    it("toolbar/keeps-focus: when it was the last one, focus moves to the one before it", async () => {
      const { last } = await renderChanging();
      tool("Print").focus();
      await changed(() => (last.shown = false));
      expect(at()).toBe("Redo");
    });

    it("toolbar/keeps-focus: hands on the tab stop and takes no focus when people are elsewhere", async () => {
      const { redo } = await renderChanging();
      tool("Redo").focus();
      screen.getByRole("button", { name: "Before" }).focus();

      await changed(() => (redo.shown = false));
      expect(at()).toBe("Before");
      expect(stops()).toEqual(["Print"]);
    });

    it("toolbar/keeps-focus: leaves focus alone when the page moved it first", async () => {
      const { redo } = await renderChanging();
      tool("Redo").focus();
      // Right after the tool is gone, and before the toolbar hears of it.
      const stop = watch(redo, () => screen.getByRole("button", { name: "After" }).focus(), { flush: "post" });
      await changed(() => (redo.shown = false));
      stop();
      expect(at()).toBe("After");
    });

    it("toolbar/keeps-focus: takes no focus back after people put it down", async () => {
      const { redo } = await renderChanging();
      tool("Redo").focus();
      tool("Redo").blur();
      await new Promise((resolve) => {
        setTimeout(resolve);
      });
      await changed(() => (redo.shown = false));
      expect(at()).toBe("nothing");
    });

    it.each([
      ["Enter", "Enter"],
      ["Space", " "],
    ])("toolbar/held-keys: a held %s doesn't press the tool that focus moves to, until it's pressed again", async (code, key) => {
      const onRedo = vi.fn();
      const isOff = ref(false);
      await renderBar(() => [h(Button, { label: "Undo", disabled: isOff.value }), h(Button, { label: "Redo", onClick: onRedo })]);
      tool("Undo").focus();

      const send = (type: "keydown" | "keyup", repeat = false) => {
        const event = new KeyboardEvent(type, { key, code, repeat, bubbles: true, cancelable: true });
        document.activeElement!.dispatchEvent(event);
        return event.defaultPrevented;
      };
      send("keydown");
      await changed(() => (isOff.value = true));
      expect(at()).toBe("Redo");

      // The repeats and the release, which are what would press it.
      expect([send("keydown", true), send("keydown", true), send("keyup")]).toEqual([true, true, true]);
      expect([send("keydown"), send("keyup")]).toEqual([false, false]);
      await user.keyboard(key === " " ? " " : "{Enter}");
      expect(onRedo).toHaveBeenCalledOnce();
    });
  });

  describe("a bar or a tool that people can't reach for a while", () => {
    // jsdom has no layout, so this reads the two styles that hide a tool, as a browser does.
    function isDrawn(element: HTMLElement) {
      for (let one: HTMLElement | null = element; one; one = one.parentElement) {
        if (getComputedStyle(one).display === "none") {
          return false;
        }
      }
      return getComputedStyle(element).visibility === "visible";
    }
    beforeEach(() => {
      Object.assign(HTMLElement.prototype, {
        checkVisibility(this: HTMLElement) {
          return isDrawn(this);
        },
      });
    });
    afterEach(() => {
      Reflect.deleteProperty(HTMLElement.prototype, "checkVisibility");
    });

    /** Three buttons, with Redo the last tool used and focus before the bar. */
    async function renderUsed() {
      await renderBar(() => [h(Button, { label: "Undo" }), h(Button, { label: "Redo" }), h(Button, { label: "Print" })]);
      const redo = tool("Redo");
      redo.focus();
      screen.getByRole("button", { name: "Before" }).focus();
      return redo;
    }
    // A style changes nothing the toolbar hears of. A new size tells it in a browser, and so does a `Tab` anywhere.
    const tabElsewhere = () => fireEvent.keyDown(document.body, { key: "Tab" });

    it("toolbar/one-tab-stop: Tab still goes in after a style hid the tool that had the stop", async () => {
      const redo = await renderUsed();
      redo.style.visibility = "hidden";

      expect(await pressEach("Tab", 2)).toEqual(["Print", "After"]);
      expect(await press("Shift>}{Tab}{/Shift")).toBe("Print");
    });

    it("toolbar/one-tab-stop: hears Tab where the page stops the key from spreading", async () => {
      const redo = await renderUsed();
      screen.getByRole("button", { name: "Before" }).addEventListener("keydown", (event) => event.stopPropagation());
      redo.style.visibility = "hidden";

      expect(await press("Tab")).toBe("Print");
    });

    it("toolbar/plain-tools: writes no tabindex once the toolbar left the page, whatever Tab does", async () => {
      const on = ref(true);
      render({ render: () => (on.value ? h(Toolbar, { label: "Tools" }, () => [h("button", "Cut"), h("button", "Copy")]) : null) });
      await nextTick();
      const tools = ["Cut", "Copy"].map((name) => screen.getByText(name));

      await changed(() => (on.value = false));
      tabElsewhere();
      expect(tools.map((element) => element.getAttribute("tabindex"))).toEqual([null, null]);
    });

    it("toolbar/one-tab-stop: gives the stop to the one tool that's still drawn in a bar that isn't", async () => {
      await renderUsed();
      const print = tool("Print");
      bar().style.visibility = "hidden";
      print.style.visibility = "visible";

      tabElsewhere();
      expect(print).toHaveAttribute("tabindex", "0");
    });

    it.each<[string, (element: HTMLElement) => void]>([
      ["inert", (element) => element.toggleAttribute("inert", true)],
      ["hidden from assistive technology", (element) => element.setAttribute("aria-hidden", "true")],
    ])("toolbar/one-tab-stop: hands the stop on when the part of the bar that had it is %s", async (_, turnOff) => {
      await renderBar(() => [h(Button, { label: "Undo" }), h("div", { role: "group", "aria-label": "History" }, h(Button, { label: "Redo" })), h(Button, { label: "Print" })]);
      const [redo, print] = [tool("Redo"), tool("Print")];
      redo.focus();
      screen.getByRole("button", { name: "Before" }).focus();

      await changed(() => turnOff(screen.getByRole("group", { name: "History" })));
      expect(print).toHaveAttribute("tabindex", "0");
      expect(redo).not.toHaveAttribute("tabindex");
    });

    it.each<[string, (element: HTMLElement, off: boolean) => void]>([
      ["hidden", (element, off) => (element.hidden = off)],
      ["not displayed", (element, off) => (element.style.display = off ? "none" : "")],
      ["invisible", (element, off) => (element.style.visibility = off ? "hidden" : "")],
      ["inert", (element, off) => element.toggleAttribute("inert", off)],
      ["hidden from assistive technology", (element, off) => element.setAttribute("aria-hidden", String(off))],
    ])("toolbar/return-focus: comes back to the last tool used after the whole bar was %s", async (_, turn) => {
      await renderUsed();
      const root = bar();

      await changed(() => turn(root, true));
      tabElsewhere();
      await changed(() => turn(root, false));
      expect(await press("Tab")).toBe("Redo");
    });

    it("toolbar/return-focus: comes back to the tool beside it when a style hid the last tool used while the bar was hidden", async () => {
      const redo = await renderUsed();
      const root = bar();

      await changed(() => (root.style.display = "none"));
      redo.style.visibility = "hidden";
      tabElsewhere();
      await changed(() => (root.style.display = ""));
      expect(await press("Tab")).toBe("Print");
    });
  });

  describe("its markup", () => {
    it("toolbar/attributes: attributes, classes and listeners land on the element", async () => {
      const onFocusin = vi.fn();
      await renderBar(() => h(Button, { label: "Undo" }), { id: "tools", class: "wide", "aria-controls": "editor", lang: "en", onFocusin });

      expect(bar()).toHaveAttribute("id", "tools");
      expect(bar()).toHaveClass("toolbar", "wide");
      expect(bar()).toHaveAttribute("aria-controls", "editor");
      expect(bar()).toHaveAttribute("lang", "en");
      tool("Undo").focus();
      expect(onFocusin).toHaveBeenCalledOnce();
    });

    it("toolbar/data-attributes: says which way it runs, and marks its separators", async () => {
      await renderBar(() => [h(Button, { label: "Undo" }), h(ToolbarSeparator)]);
      expect(bar()).toHaveAttribute("data-orientation", "horizontal");
      expect(screen.getByRole("separator")).toHaveAttribute("data-slot", "separator");
    });

    it("toolbar/deterministic-dom: the same props render the same markup, on the server too", async () => {
      const app = () =>
        createSSRApp({ render: () => h(Toolbar, { label: "Tools" }, () => [h("button", "Undo"), h(ToolbarSeparator), h("button", "Redo")]) });
      const markup = (await renderToString(app())).replaceAll(/<!--[\s\S]*?-->| data-v-\w+(?:="")?/g, "");

      expect(markup).toBe(
        '<div class="toolbar" role="group" aria-label="Tools" data-orientation="horizontal"><button>Undo</button><div class="toolbar-separator" role="separator" aria-orientation="vertical" data-slot="separator"></div><button>Redo</button></div>',
      );
      expect(await renderToString(app())).toBe(await renderToString(app()));
    });

    it("toolbar/dev-warnings: warns when it has no name, or holds a control it doesn't support", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      await renderBar(() => h(Button, { label: "Undo" }), { label: " " });
      expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("no accessible name"), expect.any(HTMLElement));

      warn.mockClear();
      await renderBar(() => [h(Button, { label: "Undo" }), h("input", { "aria-label": "Zoom" })]);
      expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("doesn't support"), screen.getByLabelText("Zoom"));
    });

    it("toolbar/dev-warnings: says nothing about a field in a popover", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      await renderEveryTool();
      await renderBar(() => [
        h(Button, { label: "Link", popovertarget: "link" }),
        h(Popover, { id: "link", title: "Link" }, () => h("input", { "aria-label": "Address" })),
      ]);
      expect(warn).not.toHaveBeenCalled();
    });
  });
});
```
:::
::

## Sources

We read all of these on December 26, 2026.

- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/), for `toolbar`, `group` and `separator`, their names and their orientation
- [WAI-ARIA Authoring Practices: Toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) and [its example](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/examples/toolbar/), for the keys, the three controls, the name and disabled tools that keep focus
- [WAI-ARIA Authoring Practices: Radio Group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/), for radios in a toolbar
- [WAI-ARIA Authoring Practices: Developing a Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/), for focus that never falls to the page, and for disabled controls
- [Understanding SC 1.3.1: Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), [SC 1.3.2: Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) and [SC 4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), for names, groups and the order in the page
- [Understanding SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [SC 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) and [SC 2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), for narrow screens, separators and small tools
- [Understanding SC 2.1.1: Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [SC 2.1.2: No Keyboard Trap](https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html), [SC 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), [SC 2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) and [SC 2.4.11: Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), for the keys and the focus
- [Understanding SC 3.2.1: On Focus](https://www.w3.org/WAI/WCAG22/Understanding/on-focus.html), [SC 3.2.2: On Input](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html) and [SC 4.1.3: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), for moving across tools and for a bar that appears
- [NVDA's browse mode](https://raw.githubusercontent.com/nvaccess/nvda/master/source/browseMode.py), for what it does with the arrow keys in a toolbar
- [JAWS issue 708](https://github.com/FreedomScientific/standards-support/issues/708) and [issue 557](https://github.com/FreedomScientific/standards-support/issues/557), for what JAWS did in one
- [Base UI: Toolbar](https://base-ui.com/react/components/toolbar), [Radix: Toolbar](https://www.radix-ui.com/primitives/docs/components/toolbar) and [React Aria: Toolbar](https://react-aria.adobe.com/Toolbar), for wrapping at the ends, separators and disabled tools
- [Chrome's guide to toolbars](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/toolbar), for right-to-left keys
- [Web Platform Features Explorer: focusgroup](https://web-platform-dx.github.io/web-features-explorer/features/focusgroup/) and [Adrian Roselli's tests of it](https://adrianroselli.com/2026/07/focusgroup-tests.html), for keys that come from the browser one day
- [Spectrum: Action bar](https://spectrum.adobe.com/page/action-bar/), for a "More" menu
- [Carbon's pull request 5631](https://github.com/carbon-design-system/carbon/pull/5631), [Primer's pull request 8689](https://github.com/primer/react/pull/8689) and [a guide to bulk action toolbars](https://www.accessible-data-interfaces.com/accessible-data-tables-grid-systems/bulk-selection-batch-actions/contextual-bulk-action-toolbars/), for a bar that appears on a selection
- [TinyMCE](https://www.tiny.cloud/docs/tinymce/latest/keyboard-shortcuts/), [CKEditor](https://ckeditor.com/docs/ckeditor4/latest/guide/dev_a11y.html) and [Lexical](https://lexical.dev/docs/concepts/keyboard-accessibility), for the keys between an editor and its toolbar
