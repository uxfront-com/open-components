---
title: Drawer
description: How to build a drawer that opens on the right edge in every language, keeps the page out of the way and always lets people leave.
seo:
  title: "Accessible Drawer - Guidelines"
navigation:
  title: Overview
  category: Overlays
---

Drawers slide in from an edge of the screen with a longer task, like filtering a list or editing an address, and give the page back when people are done. The edge is the easy part. What goes wrong is everything around it.

Think of a drawer that leaves the page behind it reachable, one that opens on the wrong side in Arabic, or one that fills a phone's screen and hides its only way out. Keyboard users tab to things they can't see, and people on a phone reload the page to get rid of it.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/drawer/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a drawer looks, from its parts and the edge it's on to how wide it gets, what goes in it, how it slides and its tokens.
:::

:::card{to="/docs/components/drawer/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a drawer behaves for every person, input and setting, so it's accessible, predictable, clear in every state and adaptive.
:::

:::card{to="/docs/components/drawer/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Drawer, with the Dialog's API and one more prop, typed end to end, that leaves when to open and close it to you.
:::

:::card{to="/docs/components/drawer/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, open and check a drawer, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Drawer from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can open the drawers and tab through them as you read. Each one opens inside its example's frame, which stands for the screen.

Inkline's Drawer adds a `color` and a `variant`. The examples leave both at their defaults, `neutral` and `solid`, and the playground has a control for each.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Drawer with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/drawer/ax#deterministic).

A drawer is a modal [Dialog](/docs/components/dialog) on an edge of the screen, and our Drawer is built on our Dialog. These pages cover what the edge changes, and link to the Dialog's for the rest.

::inkline-example{example="drawer/DrawerPlayground" title="Drawer playground" controls :height="448"}
::

| Aspect   | Drawer                                                                                                   |
| -------- | -------------------------------------------------------------------------------------------------------- |
| Element  | `<dialog>`, opened with `showModal()`                                                                    |
| Role     | `dialog`                                                                                                 |
| Name     | Its title, linked with `aria-labelledby`, and its description, if it has one, with `aria-describedby`    |
| Keyboard | `Tab` and `Shift+Tab` stay inside it, and `Escape` asks to close it                                      |
| Focus    | Moves inside when it opens, and back to what opened it when it closes                                    |
| States   | Open and closed, with a slide between them, and the rest of the page is inert while it's open            |
| Sides    | `start`, `end`, `top` and `bottom`, where `start` and `end` follow the reading direction                 |
| Sizes    | `sm`, `md` and `lg`, which set how wide it gets at `start` and `end`                                     |
| Pattern  | [WAI-ARIA APG Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)                    |
| WCAG 2.2 | 1.3.1, 1.4.3, 1.4.10, 1.4.11, 2.4.3, 2.4.6 and 4.1.2, among others                                       |

A drawer blocks the page, so it's the wrong place for what people need beside it. [Drawer or something else?](/docs/components/drawer/ux#drawer-or-something-else) says when to pick one.

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A drawer meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Drawer, so they're the ones to check when you build or review one. **Usage** rules are met by the screens that use it, like keeping a form with typing off the bottom, so they're the ones to check when you review a screen.

**Both** rules need the two to work together, like opening at the start. The Drawer focuses the element you mark with `data-autofocus`, as long as you mark one when the first control is far down.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and about a quarter of the rules rest on it and name the success criteria behind them. Several come from the **APG**'s dialog pattern and from **HTML**. The rest are our own **Open Components** rules, like following the reading direction.

Where a rule goes further than WCAG asks at level AA, its basis says so. One comes from level **AAA**: reduced motion. A rule that asks for more than its criterion says **beyond**, like using a native `<dialog>`. WCAG would let you rebuild one by hand.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/drawer/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/drawer/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/drawer/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/drawer/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves.

It renders the Dialog and styles the edge, so copy the [Dialog](/docs/components/dialog#reference-implementation) too, along with the [Button](/docs/components/button#reference-implementation) and its `tokens.css`. `Drawer.vue` has no focus, keyboard or dismissal code of its own. All of that is in `Dialog.vue`.

The tests are in `Drawer.test.ts`. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`. jsdom doesn't have `showModal()` or `close()` yet, so the tests stand in for them, at the top of the file.

::code-collapse
:::code-group
```vue [Drawer.vue]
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
```
```ts [Drawer.test.ts]
import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { h, ref } from "vue";
import type { VNodeChild } from "vue";
import Dialog from "../dialog/Dialog.vue";
import Drawer from "./Drawer.vue";
import type { DrawerProps } from "./Drawer.vue";

// jsdom has <dialog> and its `open`, but not showModal() or close(), so these stand in
// for them. It has no layout either, so the edges, the slide, a small screen and where a
// long drawer opens are checked in a browser instead.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
    this.open = true;
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    if (!this.open) {
      return;
    }
    this.open = false;
    this.dispatchEvent(new Event("close"));
  });
});

beforeEach(() => {
  vi.mocked(HTMLDialogElement.prototype.showModal).mockClear();
});

// jsdom lays nothing out, so this gives the drawer a real box, at the end of a 1000 × 700
// screen, so a press can land on the panel or on the backdrop.
function layOut(drawer: HTMLElement) {
  drawer.getBoundingClientRect = () => new DOMRect(600, 0, 400, 700);
}

async function press(target: Element, clientX: number, clientY: number) {
  await fireEvent.mouseDown(target, { clientX, clientY });
  await fireEvent.click(target, { clientX, clientY });
}

const field = (id: string, text: string) => [h("label", { for: id }, text), h("input", { id })];
const button = (text: string, attrs = {}) => h("button", { type: "button", ...attrs }, text);

// A page with a button that opens the drawer, which closes when `close` fires, the way
// you'd use it, unless `closes` is false.
function page(props: Partial<DrawerProps> & Record<string, unknown> = {}, slots: Record<string, () => VNodeChild> = {}, { closes = true } = {}) {
  const open = ref(false);
  const onClose = vi.fn(() => {
    if (closes) {
      open.value = false;
    }
  });
  const result = render({
    render: () => [
      button("Filters", { onClick: () => (open.value = true) }),
      h(Drawer, { id: "filters", title: "Filters", ...props, open: open.value, onClose }, slots),
    ],
  });
  return { ...result, open, onClose };
}

async function openFrom(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Filters" }));
}

describe("Drawer", () => {
  // drawer/native-element, drawer/named, drawer/role-and-name
  it("is a native dialog, opened with showModal() and found by its role and its title", async () => {
    const user = userEvent.setup();
    page({}, { default: () => field("search", "Search") });

    await openFrom(user);
    const drawer = screen.getByRole("dialog", { name: "Filters" });
    expect(drawer.tagName).toBe("DIALOG");
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledTimes(1);
    expect(vi.mocked(HTMLDialogElement.prototype.showModal).mock.contexts[0]).toBe(drawer);
    expect(drawer).toHaveAttribute("aria-labelledby", "filters-title");
    expect(screen.getByRole("heading", { level: 2, name: "Filters" })).toHaveAttribute("id", "filters-title");
  });

  // drawer/described
  it("is described by its description, and not by the rest of its content", async () => {
    const user = userEvent.setup();
    const { unmount } = page({ description: "Narrow down the list." }, { default: () => field("search", "Search") });
    await openFrom(user);
    expect(screen.getByRole("dialog")).toHaveAccessibleDescription("Narrow down the list.");
    unmount();

    page({}, { default: () => field("search", "Search") });
    await openFrom(user);
    expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-describedby");
  });

  // drawer/initial-focus
  it("moves focus to the first control in its body, or to what's marked with data-autofocus", async () => {
    const user = userEvent.setup();
    const { unmount } = page({}, { default: () => [h("p", "Narrow down the list."), ...field("search", "Search")] });
    await openFrom(user);
    expect(screen.getByRole("textbox", { name: "Search" })).toHaveFocus();
    unmount();

    // Text at the top of a long drawer, whose first control is far down.
    page({}, { default: () => [h("p", { tabindex: -1, "data-autofocus": "" }, "Start here."), ...field("search", "Search")] });
    await openFrom(user);
    expect(screen.getByText("Start here.")).toHaveFocus();
  });

  // drawer/return-focus, drawer/escape
  it("closes on Escape, and gives focus back to the control that opened it", async () => {
    const user = userEvent.setup();
    const { onClose } = page({}, { default: () => field("search", "Search") });
    await openFrom(user);

    await user.keyboard("{Escape}");
    expect(onClose.mock.calls).toEqual([["escape", ""]]);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Filters" })).toHaveFocus();
  });

  // drawer/escape
  it("asks to close on other close requests, like the back gesture on Android", async () => {
    const user = userEvent.setup();
    const { onClose } = page({}, {}, { closes: false });
    await openFrom(user);

    const cancel = new Event("cancel", { cancelable: true });
    screen.getByRole("dialog").dispatchEvent(cancel);
    expect(cancel.defaultPrevented).toBe(true);
    expect(onClose.mock.calls).toEqual([["escape", ""]]);
  });

  // drawer/close-button
  it("always has a close button, named Close or by its closeLabel", async () => {
    const user = userEvent.setup();
    const { unmount } = page();
    await openFrom(user);
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    unmount();

    // A role that gets past the types doesn't take it away.
    const { onClose } = page({ closeLabel: "Fermer", role: "alertdialog" });
    await openFrom(user);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Fermer" }));
    expect(onClose.mock.calls).toEqual([["close-button", ""]]);
  });

  // drawer/backdrop-dismiss
  it("asks to close on a press that starts and ends on the backdrop, and on no other", async () => {
    const user = userEvent.setup();
    const { onClose } = page({}, { default: () => field("search", "Search") }, { closes: false });
    await openFrom(user);
    const drawer = screen.getByRole("dialog");
    layOut(drawer);

    // From the title to the backdrop, like when people select text, then on its own padding.
    await fireEvent.mouseDown(screen.getByRole("heading", { name: "Filters" }), { clientX: 700, clientY: 20 });
    await fireEvent.click(drawer, { clientX: 20, clientY: 20 });
    await press(drawer, 990, 690);
    expect(onClose).not.toHaveBeenCalled();

    await press(drawer, 20, 20);
    expect(onClose.mock.calls).toEqual([["backdrop", ""]]);
  });

  // drawer/layered
  it("stays open when Escape closes a Dialog on top of it, and gets focus back", async () => {
    const user = userEvent.setup();
    const drawerOpen = ref(false);
    const dialogOpen = ref(false);
    render({
      render: () => [
        button("Edit project", { onClick: () => (drawerOpen.value = true) }),
        h(
          Drawer,
          { id: "edit", title: "Edit project", open: drawerOpen.value, onClose: () => (drawerOpen.value = false) },
          {
            default: () => [
              button("Discard changes", { onClick: () => (dialogOpen.value = true) }),
              h(
                Dialog,
                { id: "discard", title: "Discard changes?", role: "alertdialog", open: dialogOpen.value, onClose: () => (dialogOpen.value = false) },
                { actions: () => button("Keep editing") },
              ),
            ],
          },
        ),
      ],
    });
    await user.click(screen.getByRole("button", { name: "Edit project" }));
    await user.click(screen.getByRole("button", { name: "Discard changes" }));
    expect(screen.getByRole("button", { name: "Keep editing" })).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Edit project" })).toHaveAttribute("open");
    expect(screen.getByRole("button", { name: "Discard changes" })).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit project" })).toHaveFocus();
  });

  // drawer/controllable
  it("stays open until open is false, and follows a close it can't turn down", async () => {
    const user = userEvent.setup();
    const { open, onClose } = page({}, {}, { closes: false });
    await openFrom(user);
    const drawer = screen.getByRole<HTMLDialogElement>("dialog");

    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(drawer).toHaveAttribute("open");

    open.value = false;
    await vi.waitFor(() => expect(drawer).not.toHaveAttribute("open"));
    expect(onClose.mock.calls).toEqual([
      ["escape", ""],
      ["close-button", ""],
    ]);

    // The browser closes it by itself, like on a second back gesture on Android.
    onClose.mockClear();
    await openFrom(user);
    drawer.close();
    expect(onClose.mock.calls).toEqual([["closed", ""]]);
  });

  // drawer/form-actions
  it("asks to close with the button's value when a form with method dialog is sent", async () => {
    const user = userEvent.setup();
    const { onClose } = page(
      {},
      { actions: () => h("form", { method: "dialog" }, [h("button", { value: "clear" }, "Clear"), h("button", { value: "show" }, "Show results")]) },
      { closes: false },
    );
    await openFrom(user);

    await user.click(screen.getByRole("button", { name: "Show results" }));
    expect(onClose.mock.calls).toEqual([["action", "show"]]);
    expect(screen.getByRole("dialog")).toHaveAttribute("open");
  });

  // drawer/hidden-when-closed
  it("isn't found while it's closed", () => {
    page({}, { default: () => field("search", "Search") });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  // drawer/root-attributes
  it("puts attributes, classes and listeners on the dialog", async () => {
    const user = userEvent.setup();
    const onKeyup = vi.fn();
    page({ class: "wide", dir: "rtl", "data-testid": "filters", onKeyup }, { default: () => field("search", "Search") });

    await openFrom(user);
    const drawer = screen.getByRole("dialog");
    await user.keyboard("a");
    expect(drawer).toHaveClass("dialog", "drawer", "wide");
    expect(drawer).toHaveAttribute("dir", "rtl");
    expect(drawer).toHaveAttribute("data-testid", "filters");
    expect(onKeyup).toHaveBeenCalledTimes(1);
  });

  // drawer/data-attributes
  it("mirrors its side and size as data attributes, and marks its parts", () => {
    const { container } = render(Drawer, {
      props: { id: "filters", title: "Filters", description: "Narrow down the list.", side: "bottom", size: "lg" },
      slots: { default: () => "Content", actions: () => button("Show results") },
    });
    const drawer = container.querySelector("dialog")!;
    expect(drawer).toHaveAttribute("data-side", "bottom");
    expect(drawer).toHaveAttribute("data-size", "lg");
    // The close button is a Button, with parts of its own.
    const parts = [...drawer.querySelectorAll("[data-slot]")].flatMap((part) =>
      part.parentElement?.closest('[data-slot="close"]') ? [] : [part.getAttribute("data-slot")],
    );
    expect(parts).toEqual(["header", "title", "close", "description", "body", "actions"]);

    const fallback = render(Drawer, { props: { id: "cart", title: "Cart" } }).container.querySelector("dialog");
    expect(fallback).toHaveAttribute("data-side", "end");
    expect(fallback).toHaveAttribute("data-size", "md");
    expect(fallback?.querySelector('[data-slot="body"], [data-slot="actions"]')).toBeNull();
  });

  // drawer/deterministic-dom
  it("renders the same markup every time, with IDs from its own, and keeps its elements as it opens", async () => {
    const options = {
      props: { id: "filters", title: "Filters", description: "Narrow down the list." },
      slots: { default: () => "Content", actions: () => button("Show results") },
    };
    const first = render(Drawer, options).container.innerHTML;
    const { container, rerender } = render(Drawer, options);
    expect(container.innerHTML).toBe(first);
    expect(first).not.toMatch(/id="(?!filters)/);

    const drawer = container.querySelector("dialog")!;
    const title = drawer.querySelector('[data-slot="title"]');
    await rerender({ open: true });
    expect(container.querySelector("dialog")).toBe(drawer);
    expect(drawer.querySelector('[data-slot="title"]')).toBe(title);
  });

  // drawer/dev-warnings
  it("warns in development when it has no title", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(Drawer, { props: { id: "untitled", title: "" } });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("no title"), expect.anything());

    warn.mockClear();
    render(Drawer, { props: { id: "filters", title: "Filters" } });
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });
});
```
:::
::

## Sources

- [HTML Standard: the dialog element](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-dialog-element), for `showModal()`, `<form method="dialog">` and focus as it closes, and its [close requests](https://html.spec.whatwg.org/multipage/interaction.html#close-requests-and-close-watchers), for `Escape` and the back gesture on Android
- [WAI-ARIA Authoring Practices: Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), for focus, a dialog on top of another and where long content opens
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 2.5.7: Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) and [SC 2.5.1: Pointer Gestures](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html), for what a swipe needs beside it
- [Understanding SC 2.4.11: Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), for why it's modal
- [WebKit: Designing Websites for iPhone X](https://webkit.org/blog/7929/designing-websites-for-iphone-x/) and [MDN: `env()`](https://developer.mozilla.org/en-US/docs/Web/CSS/env), for the safe areas
- [Chrome: Viewport resize behavior](https://developer.chrome.com/blog/viewport-resize-behavior) and [WebKit bug 259770](https://bugs.webkit.org/show_bug.cgi?id=259770), for the on-screen keyboard
- [Chrome: Animating to and from the top layer](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/animate-to-from-top-layer.md.txt), for the slide out
- [Nielsen Norman Group: Bottom Sheets](https://www.nngroup.com/articles/bottom-sheet/), for a visible close button, reach and not stacking them, and [Accidental Overlay Dismissal](https://www.nngroup.com/articles/accidental-overlay-dismissal/), for what people lose
- [Chakra UI: Drawer](https://chakra-ui.com/docs/components/drawer), for the names of the edges and its advice against a non-modal one
- [Fluent UI: Drawer](https://storybooks.fluentui.dev/react/?path=%2Fdocs%2Fcomponents-drawer--docs), for a drawer built on a dialog, and [its move from left and right to start and end](https://github.com/microsoft/fluentui/pull/28905)
- [Base UI: Drawer](https://base-ui.com/react/components/drawer) and [React Aria: Sheet](https://react-aria.adobe.com/Sheet), for when a drawer is only a dialog on an edge, and for mirrored edges
- [Atlassian: Drawer](https://atlassian.design/components/drawer/usage), for not covering what people need to refer to
- [Volvo Cars: Dialog](https://designsystem.volvocars.com/web/components/dialog/usage/), for a side sheet as a kind of dialog, and two layers at most
- [Vaul](https://github.com/emilkowalski/vaul/blob/main/src/index.tsx), for how much a script checks before it lets a drag move a drawer
