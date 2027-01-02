---
title: Link
description: How to build a link that people can tell from the text around it, that says where it goes, works with any router and can be checked by agents.
seo:
  title: "Accessible Link - Guidelines"
  description: "How to build a link that people can tell from the text around it, that says where it goes, and that they can follow with any input."
navigation:
  title: Overview
  category: Navigation
---

Links take people somewhere: another page, a section further down or a file. They're the oldest part of the web, and browsers do most of the work. That's why it's easy to break one without noticing.

Think of a link that only differs from its sentence by a shade of blue, five links in a row that all say "Read more" or a `<span>` with a click handler. Color blind people miss the first one, screen reader users can't tell the next five apart, and nobody can open the last one in a new tab.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/link/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a link looks, from its parts, its two variants and its colors to its states and the tokens that restyle it.
:::

:::card{to="/docs/components/link/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a link behaves for every person, input and setting, from the words it uses to new tabs, downloads and the current page.
:::

:::card{to="/docs/components/link/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Link, with one typed API that works with any router and keeps no state.
:::

:::card{to="/docs/components/link/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a link, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Link from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can hover them and tab through them as you read.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Link with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML, so it writes out the markup from the [DOM contract](/docs/components/link/ax#deterministic).

Inkline's Link has the standard's names for its props and slots, and the same defaults.

A link goes somewhere, and a button does something. The [Button](/docs/components/button), the [Tag](/docs/components/tag) and the [Card](/docs/components/card) can be links too, and [Link or something else?](/docs/components/link/ux#link-or-something-else) says when to use each one.

::inkline-example{example="link/LinkPlayground" title="Link playground" controls :height="377"}
::

| Aspect   | Link                                                                                       |
| -------- | ------------------------------------------------------------------------------------------ |
| Element  | `<a href>`                                                                                 |
| Role     | `link`                                                                                     |
| Name     | Its text, with "(opens in new tab)" at the end when it opens one                           |
| Keyboard | `Tab` reaches it, and `Enter` follows it                                                   |
| States   | Hover, focus, visited and the current page. There's no disabled link                       |
| Variants | `inline`, underlined in a sentence, and `standalone`, in a menu or a list of links         |
| Parts    | A leading icon, the label, a trailing icon and the new-tab words. Only the label is always there |
| Pattern  | [Link](https://www.w3.org/WAI/ARIA/apg/patterns/link/) in the APG                          |
| WCAG 2.2 | 1.1.1, 1.4.1, 1.4.3, 2.1.1, 2.4.4, 2.4.7, 2.4.11, 2.5.3, 2.5.8 and 4.1.2, among others     |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A link meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Link, so they're the ones to check when you build or review one. **Usage** rules are met by the screens that use it, like saying where a link goes, so they're the ones to check when you review a screen. **Both** rules need the two to work together, like a router's links: the Link passes the click on, and your screen gives it an `href`.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and the rules that rest on it name the success criteria behind them. Others come from **HTML**, **WAI-ARIA** and the **APG**. The rest are our own **Open Components** rules, like leaving links in the same tab.

Where a rule goes further than WCAG asks at level AA, its basis says so. Two name a criterion at level **AAA**, for the size of the focus outline and for links that open a new tab. A rule that asks for more than its criterion says **beyond**, like the underline on `inline` links. WCAG would let you swap that underline for a strong enough color contrast.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/link/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/link/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/link/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/link/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves. It reads the same theme tokens as the Button, so copy [`tokens.css`](/docs/components/button#reference-implementation) from the Button's reference implementation into your theme too.

The tests are in `Link.test.ts`, and each one is named after the rule it checks. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [Link.vue]
<script setup lang="ts">
export interface LinkProps {
  /** The text, when it's plain text. The default slot takes precedence. */
  label?: string;
  /** Where the link goes. Without one, it's HTML's placeholder for a link: plain text that takes no focus. */
  href?: string;
  /** Only the browser's own keywords, since a window's name could open a new tab with no warning. */
  target?: "_self" | "_blank" | "_parent" | "_top";
  /** The words that end a link with `target="_blank"`, for another language. */
  newTabLabel?: string;
  /** `inline` sits in a sentence, underlined. `standalone` is for a place that already shows it's a link, like a menu. */
  variant?: "inline" | "standalone";
  /** `neutral` takes the color of the text around it. */
  color?: "primary" | "neutral";
}

const {
  label,
  href,
  target,
  newTabLabel = "(opens in new tab)",
  variant = "inline",
  color = "primary",
} = defineProps<LinkProps>();

defineSlots<{
  /** The label, when it's more than plain text. */
  default?: () => unknown;
  /** An icon before the label, hidden from assistive technologies. */
  leading?: () => unknown;
  /** An icon after the label, hidden from assistive technologies. */
  trailing?: () => unknown;
}>();
</script>

<template>
  <!-- `rel`, `download`, `hreflang`, `aria-current` and every listener land on the <a> as they are.
       It adds no `rel`, since browsers already give a new tab no opener. -->
  <a class="link" :href="href" :target="target" :data-variant="variant" :data-color="color">
    <span v-if="$slots.leading" data-slot="leading" aria-hidden="true">
      <slot name="leading" />
    </span>
    <span data-slot="label">
      <slot>{{ label }}</slot>
    </span>
    <span v-if="$slots.trailing" data-slot="trailing" aria-hidden="true">
      <slot name="trailing" />
    </span>
    <!-- Visible words, so voice control users can say the whole name. The space before them is
         inside the string, where the template's formatting can't drop it. -->
    <span v-if="href !== undefined && target === '_blank'" data-slot="new-tab">{{ ` ${newTabLabel}` }}</span>
  </a>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The link's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style outside a layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .link {
    --link--color: var(--color--primary-text);
    --link--gap: 0.25em;
    --link--icon--size: 1em;
    --link--underline--thickness: 1px;
    --link--underline--offset: 0.2em;
    --link--hover--underline--thickness: 2px;
    --link--current--underline--thickness: 3px;

    /* It stays `display: inline`, so it wraps with its sentence, and its outline
       follows every line. A long address breaks where it has to. */
    overflow-wrap: break-word;
    border-radius: 0.125rem;
    color: var(--link--color);
    font: inherit;
    text-decoration: underline;
    text-decoration-thickness: var(--link--underline--thickness);
    text-underline-offset: var(--link--underline--offset);
  }
  .link[data-color="neutral"] {
    --link--color: currentColor;
  }

  /* On its own, so it has no sentence to be exempt in: at least 24 × 24px to press. The padding
     makes up what its line is missing, so a second line keeps the text's own spacing. */
  .link[data-variant="standalone"] {
    --link--height: 1.5rem;
    --link--hover--underline--thickness: 1px;

    display: inline-block;
    box-sizing: border-box;
    min-width: var(--link--height);
    max-width: 100%;
    padding-block: max(0px, (var(--link--height) - 1lh) / 2);
    text-decoration-line: none;
  }

  /* Parts */
  .link > [data-slot="leading"] {
    margin-inline-end: var(--link--gap);
  }
  .link > [data-slot="trailing"] {
    margin-inline-start: var(--link--gap);
  }
  .link > [data-slot="leading"] > :slotted(svg),
  .link > [data-slot="trailing"] > :slotted(svg) {
    display: inline-block;
    width: var(--link--icon--size);
    height: var(--link--icon--size);
    vertical-align: -0.125em;
  }

  /* States. An underline and an outline take no room, so none of them moves anything. */
  @media (hover: hover) {
    .link:hover {
      text-decoration-line: underline;
      text-decoration-thickness: var(--link--hover--underline--thickness);
    }
  }
  .link:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }
  /* After hover, so the current page keeps the thickest underline under the pointer too. */
  .link[aria-current]:not([aria-current="false"], [aria-current=""]) {
    text-decoration-line: underline;
    text-decoration-thickness: var(--link--current--underline--thickness);
  }
  /* Without an href, it isn't a link, so it doesn't look like one. */
  .link:not([href]) {
    color: inherit;
    text-decoration-line: none;
  }

  /* Forced colors mode keeps underlines, and draws links in LinkText. Focus is drawn in Highlight. */
  @media (forced-colors: active) {
    .link:focus-visible {
      outline-color: Highlight;
    }
  }
}
</style>
```

```ts [Link.test.ts]
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { h, ref } from "vue";
import Link from "./Link.vue";

const icon = () => h("svg", { viewBox: "0 0 24 24" }, [h("circle", { cx: 12, cy: 12, r: 4 })]);
const slotsOf = (root: Element) =>
  [...root.querySelectorAll("[data-slot]")].map((part) => part.getAttribute("data-slot"));

// The window hears a click last, so what's still uncancelled here is what the browser follows.
// jsdom can't navigate, so the click is cancelled once that's noted.
const followed = vi.fn<(href: string | null) => void>();
const browser = (event: MouseEvent) => {
  if (!event.defaultPrevented) {
    followed((event.target as Element).closest("a")!.getAttribute("href"));
  }
  event.preventDefault();
};

describe("Link", () => {
  beforeEach(() => window.addEventListener("click", browser));
  afterEach(() => {
    window.removeEventListener("click", browser);
    followed.mockClear();
  });

  it("link/native-element: is a native link with an href, and adds no role or tabindex", () => {
    const { container } = render(Link, { props: { label: "Invoices", href: "/invoices" } });

    const link = container.firstElementChild!;
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/invoices");
    expect(link).not.toHaveAttribute("role");
    expect(link).not.toHaveAttribute("tabindex");
  });

  it("link/native-element: isn't a link without an href, and takes no focus", async () => {
    const user = userEvent.setup();
    const { container } = render(Link, { props: { label: "Invoices", target: "_blank" } });

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(container.firstElementChild).not.toHaveAttribute("href");
    expect(container).toHaveTextContent(/^Invoices$/);
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it("link/keyboard: Tab reaches it once, and Enter follows it", async () => {
    const user = userEvent.setup();
    render(Link, { props: { label: "Invoices", href: "/invoices" } });

    await user.tab();
    expect(screen.getByRole("link", { name: "Invoices" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(followed.mock.calls).toEqual([["/invoices"]]);
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it("link/role-and-name: is found by its role and its text", () => {
    render({
      render: () => [
        h(Link, { label: "Invoices", href: "/invoices" }),
        h(Link, { href: "/receipts" }, { default: () => h("strong", "Receipts") }),
      ],
    });

    expect(screen.getByRole("link", { name: "Invoices" })).toHaveAttribute("href", "/invoices");
    expect(screen.getByRole("link", { name: "Receipts" })).toHaveAttribute("href", "/receipts");
  });

  it("link/decorative-icons: hides its icons, so the text alone names it", () => {
    const { container } = render(Link, {
      props: { label: "Invoices", href: "/invoices" },
      slots: { leading: () => h("span", "start"), trailing: () => h("span", "end") },
    });

    expect(container.querySelector("[data-slot='leading']")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("[data-slot='trailing']")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("link")).toHaveAccessibleName("Invoices");
  });

  it("link/new-tab-words: says it opens in a new tab, in visible words that are part of its name", () => {
    const { container } = render(Link, {
      props: { label: "Tax rates", href: "/tax-rates", target: "_blank" },
    });

    // Testing Library trims each part of a name, so it drops the space that browsers keep.
    const link = screen.getByRole("link", { name: /^Tax rates ?\(opens in new tab\)$/ });
    expect(link).toHaveAttribute("target", "_blank");
    // The space is part of the words, so reformatting the markup can't lose it.
    const words = container.querySelector("[data-slot='new-tab']")!;
    expect(words.textContent).toBe(" (opens in new tab)");
    expect(words).not.toHaveAttribute("aria-hidden");
  });

  it("link/new-tab-words: takes the words in another language, and says nothing in the same tab", () => {
    render({
      render: () => [
        h(Link, { label: "Steuersätze", href: "/de", target: "_blank", newTabLabel: "(öffnet in neuem Tab)" }),
        h(Link, { label: "Invoices", href: "/invoices" }),
        h(Link, { label: "Receipts", href: "/receipts", target: "_self" }),
      ],
    });

    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual([
      "Steuersätze (öffnet in neuem Tab)",
      "Invoices",
      "Receipts",
    ]);
  });

  it("link/new-tab-words: says so with an empty href too, which HTML reads as a link to this page", () => {
    render(Link, { props: { label: "This page", href: "", target: "_blank" } });

    expect(screen.getByRole("link")).toHaveTextContent("This page (opens in new tab)");
  });

  it("link/root-element: renders the link itself, so attributes, listeners and refs land on it", async () => {
    const user = userEvent.setup();
    const onFocus = vi.fn();
    const link = ref<{ $el: HTMLElement }>();
    render({
      render: () =>
        h(Link, {
          ref: link,
          id: "report",
          class: "report-link",
          label: "Annual report (PDF, 2 MB)",
          href: "/report.pdf",
          download: "report.pdf",
          rel: "noreferrer",
          hreflang: "en",
          "aria-current": "page",
          onFocus,
        }),
    });

    const root = screen.getByRole("link", { name: "Annual report (PDF, 2 MB)" });
    expect(root).toHaveClass("link", "report-link");
    for (const [name, value] of Object.entries({
      id: "report",
      download: "report.pdf",
      rel: "noreferrer",
      hreflang: "en",
      "aria-current": "page",
    })) {
      expect(root).toHaveAttribute(name, value);
    }
    expect(link.value?.$el).toBe(root);
    await user.tab();
    expect(onFocus).toHaveBeenCalledTimes(1);
  });

  it("link/safe-rel: adds no rel of its own, since browsers already apply noopener", () => {
    render(Link, { props: { label: "Tax rates", href: "/tax-rates", target: "_blank" } });

    expect(screen.getByRole("link")).not.toHaveAttribute("rel");
  });

  it("link/router-links: hands a router the native event, which it can cancel, and keeps its href", async () => {
    const user = userEvent.setup();
    // A router leaves a click with a modifier key to the browser, and cancels the rest.
    const navigate = vi.fn((event: MouseEvent) => {
      if (!event.ctrlKey) {
        event.preventDefault();
      }
    });
    render(Link, { props: { label: "Settings", href: "/settings" }, attrs: { onClick: navigate } });

    const link = screen.getByRole("link", { name: "Settings" });
    await user.keyboard("{Control>}");
    await user.click(link);
    await user.keyboard("{/Control}");
    expect(navigate.mock.calls[0]![0]).toBeInstanceOf(MouseEvent);
    expect(followed.mock.calls).toEqual([["/settings"]]);

    await user.click(link);
    expect(navigate).toHaveBeenCalledTimes(2);
    expect(followed).toHaveBeenCalledTimes(1);
    expect(link).toHaveAttribute("href", "/settings");
  });

  it("link/data-attributes: mirrors its variant and color, and marks its parts with data-slot", () => {
    const { container } = render({
      render: () => [
        h(Link, { label: "Invoices", href: "/invoices" }),
        h(
          Link,
          { label: "Tax rates", href: "/tax-rates", variant: "standalone", color: "neutral", target: "_blank" },
          { leading: icon, trailing: icon },
        ),
      ],
    });

    const [plain, full] = container.querySelectorAll("a");
    expect(plain).toHaveAttribute("data-variant", "inline");
    expect(plain).toHaveAttribute("data-color", "primary");
    expect(full).toHaveAttribute("data-variant", "standalone");
    expect(full).toHaveAttribute("data-color", "neutral");
    expect(slotsOf(full!)).toEqual(["leading", "label", "trailing", "new-tab"]);
  });

  it("link/deterministic-dom: renders the same markup every time, and parts only when given", async () => {
    const options = {
      props: { label: "Tax rates", href: "/tax-rates", target: "_blank" as const },
      slots: { leading: icon },
    };
    const first = render(Link, options).container.innerHTML;
    const { container, rerender } = render(Link, options);
    expect(container.innerHTML).toBe(first);
    expect(container.innerHTML).not.toMatch(/\bid=/);

    // A look changes attributes, never elements.
    const link = container.querySelector("a");
    await rerender({ ...options.props, variant: "standalone", color: "neutral" });
    expect(container.querySelector("a")).toBe(link);
    expect(slotsOf(container)).toEqual(["leading", "label", "new-tab"]);

    const plain = render(Link, { props: { label: "Invoices", href: "/invoices" } }).container;
    expect(slotsOf(plain)).toEqual(["label"]);
  });
});
```
:::
::

## Sources

- [HTML Standard: the a element](https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-a-element), for a link with an `href`, a placeholder without one, and no interactive content inside a link
- [HTML Standard: links](https://html.spec.whatwg.org/multipage/links.html), for `target`, `rel`, `download` and the `noopener` that new tabs get by default
- [WAI-ARIA 1.2: aria-current](https://www.w3.org/TR/wai-aria-1.2/#aria-current), for marking one link in a set as the current page
- [ARIA in HTML](https://www.w3.org/TR/html-aria/), for removing the `href` instead of setting `aria-disabled` on a link
- [WAI-ARIA Authoring Practices: Link](https://www.w3.org/WAI/ARIA/apg/patterns/link/), for `Enter`, and for using the native element
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 1.4.1: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), with techniques [G183](https://www.w3.org/WAI/WCAG22/Techniques/general/G183) and [F73](https://www.w3.org/WAI/WCAG22/Techniques/failures/F73), for links that don't rely on color, and for visited links
- [Understanding SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), for the link's text
- [Understanding SC 1.1.1: Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html), for icons hidden from assistive technologies
- [Understanding SC 2.1.1: Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) and [SC 4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), for what a native link already does
- [Understanding SC 2.4.4: Link Purpose (In Context)](https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html) and [SC 2.5.3: Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html), for the link's text and its name
- [Understanding SC 2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), [SC 2.4.11: Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) and [SC 2.4.13: Focus Appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html), for the focus outline and keeping it in view
- [Understanding SC 2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), for 24 × 24px targets, and the exception for links in a sentence
- [Understanding SC 3.2.5: Change on Request](https://www.w3.org/WAI/WCAG22/Understanding/change-on-request.html) and technique [H83](https://www.w3.org/WAI/WCAG22/Techniques/html/H83), for saying in the link's text that it opens a new tab
- [MDN: :visited](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:visited) and [Chrome: visited links](https://developer.chrome.com/blog/visited-links), for what a page can change about visited links, and which ones Chrome shows
- [GOV.UK Design System: Links](https://design-system.service.gov.uk/styles/links/), for underlined links, visible "opens in new tab" words and no mark on external links
- [Primer: Link](https://primer.style/product/components/link/), for an `inline` link that's underlined in text
- [React Aria: Link](https://react-spectrum.adobe.com/react-aria/Link.html), for a disabled link, which we left out
- [Adrian Roselli: On Link Underlines](https://adrianroselli.com/2016/06/on-link-underlines.html) and [Link Targets and 3.2.5](https://adrianroselli.com/2020/02/link-targets-and-3-2-5.html), for underlines, and for new-tab words everyone can see
- [Smashing Magazine: Voice control and partially hidden link names](https://smashingmagazine.com/2022/06/voice-control-usability-considerations-partially-visually-hidden-link-names/), for why hidden words in a link's name get in the way
- [Scott O'Hara: Disabling a link](https://www.scottohara.me/blog/2021/05/28/disabled-links.html), for what to do instead of a disabled link
- [Accessibility Support: aria-current](https://a11ysupport.io/tech/aria/aria-current_attribute), for which screen readers announce the current page
- The routers' own docs: [React Router](https://reactrouter.com/api/hooks/useLinkClickHandler), [Next.js](https://nextjs.org/docs/app/api-reference/components/link), [Vue Router](https://router.vuejs.org/guide/advanced/extending-router-link.html), [Angular](https://angular.dev/api/router/RouterLink) and [SvelteKit](https://svelte.dev/docs/kit/link-options)
