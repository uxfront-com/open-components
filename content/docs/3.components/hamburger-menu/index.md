---
title: Hamburger Menu
description: How to build the button that opens a site's navigation, so people recognize it, hear whether it's open and can press it with a thumb.
seo:
  title: "Accessible Hamburger Menu - Guidelines"
navigation:
  title: Overview
  category: Navigation
---

A hamburger menu is the button with three bars that opens a site's navigation. On a phone it's often the only way to every other page, so when it goes wrong for someone, the whole site does.

Think of three bars that a screen reader calls "button" and nothing else, an X that nobody can press since the menu lies on top of it, or a button that does nothing until the page has finished loading.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/hamburger-menu/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a hamburger menu looks, from its three bars and the word beside them to its sizes, colors, states and the tokens that restyle it.
:::

:::card{to="/docs/components/hamburger-menu/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a hamburger menu behaves for every person, input and setting, from its name and its state to where focus goes and what works with no script.
:::

:::card{to="/docs/components/hamburger-menu/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Hamburger Menu, with five typed names, a model for whether it's open and attributes that go straight to the button.
:::

:::card{to="/docs/components/hamburger-menu/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a hamburger menu, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Hamburger Menu from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can press each button and open its menu as you read.

Inkline's Hamburger Menu has the standard's names for its props and its model, and the same defaults. Nobody has tried it with a screen reader yet.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Hamburger Menu with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML, so it writes out the markup from the [DOM contract](/docs/components/hamburger-menu/ax#deterministic). Its examples show React, since Inkline doesn't have Vanilla.

The pages in the examples don't exist, so their links only close the menu. With Astro picked, the examples run [with no script](/docs/components/hamburger-menu/ux#on-astro): the bars don't turn into an X, and only the list in place opens. The playground shows React there.

For a site's main navigation, start with the [Navigation Menu](/docs/components/navigation-menu). It brings a button like this one, along with the list it opens. [Hamburger Menu or something else?](/docs/components/hamburger-menu/ux#hamburger-menu-or-something-else) compares them.

::inkline-example{example="hamburger-menu/HamburgerMenuPlayground" title="Hamburger Menu playground" controls :height="420"}
::

| Aspect   | Hamburger Menu                                                                               |
| -------- | -------------------------------------------------------------------------------------------- |
| Element  | `<button type="button">`                                                                     |
| Role     | `button`. No menu roles                                                                      |
| Name     | "Menu", or your own word, the same open and closed                                           |
| Keyboard | `Enter` and `Space` press it                                                                 |
| States   | Hover, pressed, focus and open                                                               |
| Colors   | `neutral`, `light` and `dark`                                                                |
| Sizes    | `sm`, `md` and `lg`                                                                          |
| Parts    | The bars, and the word when it shows                                                         |
| Opens    | A list in place, or a [Drawer](/docs/components/drawer)                                      |
| Pattern  | [Disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) in the APG                |
| WCAG 2.2 | 1.4.3, 1.4.4, 1.4.11, 2.4.3, 2.4.7, 2.5.3, 2.5.8 and 4.1.2, among others                     |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A hamburger menu meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Hamburger Menu, so they're the ones to check when you build or review one. **Usage** rules are met by the site that uses it, like putting the list right after the button, so they're the ones to check when you review a site. **Both** rules need the two to work together, like the name: the Hamburger Menu keeps it the same, as long as you do.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and the rules that rest on it name the success criteria behind them. Others come from **WAI-ARIA** and the **APG**. The rest are our own **Open Components** rules, like showing the word wherever there's room.

A rule that goes further than WCAG asks at level AA says **beyond** in its basis. There are two, and each rests on a criterion at level **AAA**:

- `hamburger-menu/touch-target` asks for a 44 × 44px hit area on touch screens.
- `hamburger-menu/reduced-motion` turns the bars into an X at once for people who prefer less motion.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/hamburger-menu/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/hamburger-menu/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/hamburger-menu/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/hamburger-menu/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves. It reads two colors from [`tokens.css`](/docs/components/button#reference-implementation), in the Button's reference implementation, so copy that into your theme too.

The tests are in `HamburgerMenu.test.ts`, and each one is named after the rule it checks. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [HamburgerMenu.vue]
<script setup lang="ts">
import { onMounted, useTemplateRef } from "vue";

export interface HamburgerMenuProps {
  /** The button's name. It's the same open and closed, since `aria-expanded` already says which one it is. */
  label?: string;
  /** Shows the name beside the bars. People find the button more easily with the word on it. */
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
  /** `light` is for a light background and `dark` for a dark one, in every theme. `neutral` follows the theme. */
  color?: "light" | "dark" | "neutral";
}

const { label = "Menu", showLabel = false, size = "md", color = "neutral" } = defineProps<HamburgerMenuProps>();

/** Whether what it opens is open. With a popover, set it from the popover's `toggle` event. */
const open = defineModel<boolean>("open", { default: false });

const root = useTemplateRef<HTMLButtonElement>("root");

function onClick() {
  // Safari doesn't focus a button on a click, and what opens gives focus back to whatever had it.
  root.value?.focus({ preventScroll: true });
  open.value = !open.value;
}

onMounted(() => {
  if (import.meta.env.DEV) {
    const el = root.value;
    const named = el?.textContent?.trim() || el?.getAttribute("aria-label")?.trim() || el?.hasAttribute("aria-labelledby");
    if (el && !named) {
      console.warn("[HamburgerMenu] has no accessible name: give it a label, even when it only shows the bars.", el);
    }
  }
});
</script>

<!-- Every other attribute lands on the button: `popovertarget` and `aria-controls` for a list
     in place, and `aria-haspopup="dialog"` for a Drawer. -->
<template>
  <button
    ref="root"
    type="button"
    class="hamburger-menu"
    :aria-label="showLabel ? undefined : label"
    :aria-expanded="open"
    :data-size="size"
    :data-color="color"
    @click="onClick"
  >
    <span class="hamburger-menu-inner" aria-hidden="true" />
    <!-- The visible word is the name, so there's no `aria-label` to drift away from it. -->
    <span v-if="showLabel" data-slot="label">{{ label }}</span>
  </button>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The button's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style outside a layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .hamburger-menu {
    /* Set per size. The heights are the Button's, so the two line up in a header. */
    --hamburger-menu--height: 2.25rem;
    --hamburger-menu--padding: 0.4375rem;
    --hamburger-menu--font-size: 0.875rem;
    --hamburger-menu--bars--width: 1.25rem;
    --hamburger-menu--bars--gap: 0.375rem;

    --hamburger-menu--color: var(--color--neutral-text);
    --hamburger-menu--gap: 0.5rem;
    --hamburger-menu--radius: 0.375rem;
    --hamburger-menu--bars--thickness: 0.125rem;
    --hamburger-menu--bars--duration: 200ms;
    --hamburger-menu--hover--background: color-mix(in srgb, currentColor 8%, transparent);
    --hamburger-menu--active--background: color-mix(in srgb, currentColor 12%, transparent);

    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--hamburger-menu--gap);
    box-sizing: border-box;
    /* The least it can be, so it grows with larger text and never cuts the word off. */
    min-width: var(--hamburger-menu--height);
    min-height: var(--hamburger-menu--height);
    margin: 0;
    padding: 0.125rem var(--hamburger-menu--padding);
    /* Transparent, until forced colors mode draws it as the button's outline. */
    border: 1px solid transparent;
    border-radius: var(--hamburger-menu--radius);
    background-color: transparent;
    color: var(--hamburger-menu--color);
    font-family: inherit;
    font-size: var(--hamburger-menu--font-size);
    font-weight: 500;
    line-height: 1.25;
    vertical-align: middle;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }

  /* Sizes */
  .hamburger-menu[data-size="sm"] {
    --hamburger-menu--height: 2rem;
    --hamburger-menu--font-size: 0.75rem;
    --hamburger-menu--bars--width: 1rem;
    --hamburger-menu--bars--gap: 0.3125rem;
  }
  .hamburger-menu[data-size="lg"] {
    --hamburger-menu--height: 2.5rem;
    --hamburger-menu--font-size: 1rem;
    --hamburger-menu--bars--width: 1.5rem;
    --hamburger-menu--bars--gap: 0.4375rem;
  }

  /* Colors. The tokens follow `color-scheme`, so this fixes them all, the focus ring's too. */
  .hamburger-menu[data-color="light"] {
    color-scheme: light;
  }
  .hamburger-menu[data-color="dark"] {
    color-scheme: dark;
  }

  /* The bars: one element is the middle one, and draws the other two above and below it. */
  .hamburger-menu-inner,
  .hamburger-menu-inner::before,
  .hamburger-menu-inner::after {
    width: var(--hamburger-menu--bars--width);
    height: var(--hamburger-menu--bars--thickness);
    border-radius: 1px;
    background-color: currentColor;
    transition:
      transform var(--hamburger-menu--bars--duration) ease,
      opacity var(--hamburger-menu--bars--duration) ease;
  }
  .hamburger-menu-inner {
    position: relative;
    flex: none;
    /* The room the outer bars take, so they stay inside the button at every size. */
    margin-block: var(--hamburger-menu--bars--gap);
  }
  .hamburger-menu-inner::before,
  .hamburger-menu-inner::after {
    content: "";
    position: absolute;
    inset: 0 auto auto 0;
  }
  .hamburger-menu-inner::before {
    transform: translateY(calc(-1 * var(--hamburger-menu--bars--gap)));
  }
  .hamburger-menu-inner::after {
    transform: translateY(var(--hamburger-menu--bars--gap));
  }

  /* Open, the middle bar and the last one cross. The shape reads the attribute that exposes the
     state, so what people see and what screen readers say can't drift apart. */
  .hamburger-menu[aria-expanded="true"] > .hamburger-menu-inner {
    transform: rotate(45deg);
  }
  .hamburger-menu[aria-expanded="true"] > .hamburger-menu-inner::before {
    opacity: 0;
    transform: none;
  }
  .hamburger-menu[aria-expanded="true"] > .hamburger-menu-inner::after {
    transform: rotate(-90deg);
  }

  /* States. They change what's behind the bars and never fade the button, which would fade its
     focus ring too. */
  @media (hover: hover) {
    .hamburger-menu:hover:enabled {
      background-color: var(--hamburger-menu--hover--background);
    }
  }
  .hamburger-menu:active:enabled {
    background-color: var(--hamburger-menu--active--background);
  }
  .hamburger-menu:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }
  .hamburger-menu:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* On touch screens, every size gets a hit area of at least 44 × 44px. */
  @media (any-pointer: coarse) {
    .hamburger-menu::before {
      content: "";
      position: absolute;
      top: 50%;
      left: 50%;
      width: max(100%, 2.75rem);
      height: max(100%, 2.75rem);
      translate: -50% -50%;
    }
  }

  /* The shape still changes, at once. */
  @media (prefers-reduced-motion: reduce) {
    .hamburger-menu-inner,
    .hamburger-menu-inner::before,
    .hamburger-menu-inner::after {
      transition: none;
    }
  }

  /* Forced colors mode takes backgrounds away, and the bars are one, so they opt out and use the
     system's own color for a button's text. */
  @media (forced-colors: active) {
    .hamburger-menu-inner,
    .hamburger-menu-inner::before,
    .hamburger-menu-inner::after {
      forced-color-adjust: none;
      background-color: ButtonText;
    }
    .hamburger-menu:disabled > .hamburger-menu-inner,
    .hamburger-menu:disabled > .hamburger-menu-inner::before,
    .hamburger-menu:disabled > .hamburger-menu-inner::after {
      background-color: GrayText;
    }
    .hamburger-menu:disabled {
      opacity: 1;
    }
    .hamburger-menu:focus-visible {
      outline-color: Highlight;
    }
  }
}
</style>
```

```ts [HamburgerMenu.test.ts]
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import HamburgerMenu from "./HamburgerMenu.vue";

const button = () => screen.getByRole("button");
const bars = () => button().querySelector(".hamburger-menu-inner");
// Vue adds comments and a scoping attribute of its own, and they aren't part of the contract.
const markup = (html: string) => html.replaceAll(/<!--.*?-->/gs, "").replaceAll(/ data-v-\w+(="")?/g, "");

afterEach(() => {
  vi.restoreAllMocks();
});

describe("HamburgerMenu", () => {
  it("hamburger-menu/three-bars: draws the bars in an element that screen readers skip, open and closed", async () => {
    render(HamburgerMenu);
    expect(bars()).toHaveAttribute("aria-hidden", "true");
    expect(bars()).toBeEmptyDOMElement();

    await userEvent.click(button());
    expect(bars()).toHaveAttribute("aria-hidden", "true");
  });

  it('hamburger-menu/one-name: is named "Menu", the same open and closed', async () => {
    render(HamburgerMenu);
    expect(button()).toHaveAccessibleName("Menu");

    await userEvent.click(button());
    expect(button()).toHaveAttribute("aria-expanded", "true");
    expect(button()).toHaveAccessibleName("Menu");
  });

  it("hamburger-menu/one-name: takes a name of yours", () => {
    render(HamburgerMenu, { props: { label: "Menü" } });
    expect(button()).toHaveAccessibleName("Menü");
  });

  it("hamburger-menu/label-in-name: is named by the word it shows, with no aria-label beside it", () => {
    render(HamburgerMenu, { props: { label: "Menü", showLabel: true } });
    expect(screen.getByText("Menü")).toBeVisible();
    expect(button()).toHaveAccessibleName("Menü");
    expect(button()).not.toHaveAttribute("aria-label");
  });

  it("hamburger-menu/expanded: is a button that says whether it's open, and never submits a form", async () => {
    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    render({ render: () => h("form", { onSubmit }, [h(HamburgerMenu)]) });
    expect(button().tagName).toBe("BUTTON");
    expect(button()).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(button());
    expect(button()).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(button());
    expect(button()).toHaveAttribute("aria-expanded", "false");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("hamburger-menu/keyboard: Enter and Space press it, and focus stays on it", async () => {
    render(HamburgerMenu);
    await userEvent.tab();
    expect(button()).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    expect(button()).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard(" ");
    expect(button()).toHaveAttribute("aria-expanded", "false");
    expect(button()).toHaveFocus();
  });

  it("hamburger-menu/return-focus: has focus after a press, so what it opens can give it back", () => {
    render(HamburgerMenu);
    // A click that moves no focus, like Safari's.
    button().click();
    expect(button()).toHaveFocus();
  });

  it("hamburger-menu/no-menu-role: promises no menu, open or closed", async () => {
    render(HamburgerMenu);
    expect(button()).not.toHaveAttribute("aria-haspopup");
    expect(button()).not.toHaveAttribute("role");

    await userEvent.click(button());
    expect(button()).not.toHaveAttribute("aria-haspopup");
  });

  it("hamburger-menu/controlled: starts open when told to", () => {
    render(HamburgerMenu, { props: { open: true } });
    expect(button()).toHaveAttribute("aria-expanded", "true");
  });

  it("hamburger-menu/controlled: follows open, and tells the app about each press", async () => {
    const open = ref(false);
    render({
      render: () =>
        h(HamburgerMenu, {
          open: open.value,
          "onUpdate:open": (value: boolean) => (open.value = value),
        }),
    });

    await userEvent.click(button());
    expect(open.value).toBe(true);

    // What it opens can close in other ways, like Escape.
    open.value = false;
    await vi.waitFor(() => expect(button()).toHaveAttribute("aria-expanded", "false"));
  });

  it("hamburger-menu/controlled: stays as it is when the app says no", async () => {
    render(HamburgerMenu, { props: { open: false, "onUpdate:open": () => {} } });
    await userEvent.click(button());
    expect(button()).toHaveAttribute("aria-expanded", "false");
  });

  it("hamburger-menu/controlled: agrees with a popover that reports its own state after the press", async () => {
    const open = ref(false);
    // The browser opens the popover from `popovertarget`, then fires `toggle` with the new state.
    const onToggle = (newState: "open" | "closed") => (open.value = newState === "open");
    render({
      render: () =>
        h(HamburgerMenu, {
          popovertarget: "list",
          open: open.value,
          "onUpdate:open": (value: boolean) => (open.value = value),
        }),
    });

    await userEvent.click(button());
    onToggle("open");
    expect(open.value).toBe(true);
    await userEvent.click(button());
    onToggle("closed");
    await vi.waitFor(() => expect(button()).toHaveAttribute("aria-expanded", "false"));
  });

  it("hamburger-menu/controlled: follows open when it's only bound one way, as in a Navigation Menu", async () => {
    const { rerender } = render(HamburgerMenu, { props: { open: false } });
    await userEvent.click(button());
    await rerender({ open: true });
    expect(button()).toHaveAttribute("aria-expanded", "true");

    // Escape closes the list, and only the Navigation Menu hears about it.
    await rerender({ open: false });
    expect(button()).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(button());
    await rerender({ open: true });
    expect(button()).toHaveAttribute("aria-expanded", "true");
  });

  it("hamburger-menu/attributes: passes everything else to the button", async () => {
    const onFocus = vi.fn();
    render(HamburgerMenu, {
      attrs: { "aria-controls": "list", popovertarget: "list", id: "menu", class: "site-menu", disabled: true, onFocus },
    });
    expect(button()).toHaveAttribute("aria-controls", "list");
    expect(button()).toHaveAttribute("popovertarget", "list");
    expect(button()).toHaveAttribute("id", "menu");
    expect(button()).toHaveClass("hamburger-menu", "site-menu");
    expect(button()).toBeDisabled();

    await userEvent.click(button());
    expect(button()).toHaveAttribute("aria-expanded", "false");
  });

  it("hamburger-menu/attributes: passes aria-haspopup for a Drawer", () => {
    render(HamburgerMenu, { attrs: { "aria-haspopup": "dialog" } });
    expect(button()).toHaveAttribute("aria-haspopup", "dialog");
  });

  it.each([false, true])("hamburger-menu/dev-warnings: warns when its name is empty, with showLabel %s", (showLabel) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(HamburgerMenu, { props: { label: " ", showLabel } });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("[HamburgerMenu] has no accessible name"), button());
  });

  it("hamburger-menu/dev-warnings: says nothing when it has a name, from its label or from the page", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(HamburgerMenu);
    render(HamburgerMenu, { props: { showLabel: true } });
    render(HamburgerMenu, { props: { label: "" }, attrs: { "aria-labelledby": "heading" } });
    expect(warn).not.toHaveBeenCalled();
  });

  it("hamburger-menu/deterministic-dom: renders the same markup every time, on the server too", async () => {
    const list = { "aria-controls": "list", popovertarget: "list" };
    const server = () => renderToString(createSSRApp(() => h(HamburgerMenu, list)));
    const html = await server();
    expect(markup(html)).toBe(
      '<button type="button" class="hamburger-menu" aria-label="Menu" aria-expanded="false" data-size="md" data-color="neutral" aria-controls="list" popovertarget="list"><span class="hamburger-menu-inner" aria-hidden="true"></span></button>',
    );
    expect(await server()).toBe(html);

    const { container } = render(HamburgerMenu, { attrs: list });
    expect(markup(container.innerHTML)).toBe(markup(html));
  });

  it("hamburger-menu/data-attributes: marks the word it shows", () => {
    render(HamburgerMenu, { props: { showLabel: true, size: "lg", color: "dark" } });
    expect(screen.getByText("Menu")).toHaveAttribute("data-slot", "label");
    expect(button()).toHaveAttribute("data-size", "lg");
    expect(button()).toHaveAttribute("data-color", "dark");
  });
});
```
:::
::

## Sources

- [WAI-ARIA Authoring Practices: Disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/), for a button with `aria-expanded`, its keys, and an `aria-controls` that's optional
- [WAI-ARIA Authoring Practices: Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/), for a label that stays the same when the state changes
- [WAI-ARIA Authoring Practices: Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), for the Drawer's close button and where focus goes
- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/), for what each `aria-haspopup` value promises
- [HTML Standard: the popover attribute](https://html.spec.whatwg.org/multipage/popover.html) and [HTML Accessibility API Mappings](https://www.w3.org/TR/html-aam-1.0/), for a list that opens with no script, and the state that browsers expose for it
- [HTML Standard: inert subtrees](https://html.spec.whatwg.org/multipage/interaction.html), for why the button can't be pressed behind a Drawer
- [CSS Color Adjustment](https://www.w3.org/TR/css-color-adjust-1/), for the bars in forced colors
- [MDN: any-pointer](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/any-pointer), for which devices get the larger hit area
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- Understanding [SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [SC 1.4.4: Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) and [SC 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the bars, the word and the focus ring
- Understanding [SC 2.3.3: Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), [SC 2.5.5: Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) and [SC 2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), for the motion and the sizes
- Understanding [SC 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [SC 2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), for the list after its button and focus that comes back
- Understanding [SC 2.5.3: Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html), [SC 3.2.4: Consistent Identification](https://www.w3.org/WAI/WCAG22/Understanding/consistent-identification.html) and [SC 4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), for the name and the state
- [NN/g: The hamburger-menu icon today](https://www.nngroup.com/articles/hamburger-menu-icon-recognizability/), for three plain bars and the word beside them, and [Cancel vs. close](https://www.nngroup.com/articles/cancel-vs-close/), for the X
- [CXL: Testing the hamburger icon for revenue](https://conversionxl.com/testing-hamburger-icon-revenue/), for the test of the word on one shop. The raw data isn't published
- [GOV.UK Design System: Service navigation](https://design-system.service.gov.uk/components/service-navigation/), for a button that only says "Menu", and links that are in the page before the script
- [Heydon Pickering: Menus and menu buttons](https://inclusive-components.design/menus-menu-buttons/), for the button inside the `<nav>`, with no `aria-haspopup`
- [Steve Faulkner: aria-haspopup, less is more](https://html5accessibility.com/stuff/2023/06/20/aria-haspopup-less-is-more/) and [a11ysupport.io: aria-controls](https://a11ysupport.io/tech/aria/aria-controls_attribute), for what screen readers say
- [Adrian Roselli: aria-label does not translate](https://adrianroselli.com/2019/11/aria-label-does-not-translate.html), for a visible word over a hidden one
- [Helsinki: Navigation menus, notes on technical implementation](https://saavutettavuusmalli.hel.fi/saavutettavuus-palvelukehityksessa/toteutus-ja-ohjelmistotestaus/navigation-menus-notes-on-technical-implementation/), for one name in both states. We don't follow its `aria-haspopup="true"`
