---
title: Empty State
description: How to build an empty state that says why there's nothing here and what to do next, whether people see the page, hear it or use a keyboard.
seo:
  title: "Accessible Empty State - Guidelines"
navigation:
  title: Overview
  category: Feedback
---

Empty states stand where content would be, and tell people why there's none and what they can do next. They show up in a new account with no projects, in a search that finds nothing, and in a list that failed to load.

They're a picture and a few words, and most of the work is in what happens around them. Think of a page that says "No projects" while the projects are still loading, a search that finds nothing and tells a screen reader user nothing, or a keyboard user who deletes the last item and ends up at the top of the page.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/empty-state/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How an empty state looks, from its parts and its three sizes to its picture, its focus ring and its tokens.
:::

:::card{to="/docs/components/empty-state/ux" icon="i-lucide-user" title="User Experience (UX)"}
How an empty state behaves for every person, from when to use one and what it says to who announces it and where focus goes.
:::

:::card{to="/docs/components/empty-state/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Empty State, with four typed props, three slots and no state to manage.
:::

:::card{to="/docs/components/empty-state/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check an empty state, from the accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Empty State from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can search, filter, add and delete in them as you read.

Inkline's Empty State has the standard's names for its props and slots, and the same defaults. Nobody has tried it with a screen reader yet.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for an Empty State with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/empty-state/ax#deterministic).

With Astro picked, the examples look the same and don't react to you, since Inkline's Astro preview runs no client code. The playground shows React there.

Some components already have a line of text for when they're empty. [Which one to use](/docs/components/empty-state/ux#which-one-to-use) says when that's enough.

::inkline-example{example="empty-state/EmptyStatePlayground" title="Empty State playground" controls :height="420"}
::

| Aspect    | Empty State                                                                                   |
| --------- | --------------------------------------------------------------------------------------------- |
| Element   | A `<div>`, with a `<p>` or a real heading in it                                               |
| Role      | None                                                                                          |
| Name      | None. Its heading says what's missing                                                         |
| Parts     | A picture, a heading, a text and actions. Only the heading is required                        |
| Announced | Never by default. `announce="polite"` says its heading and its text once, as it appears       |
| Keyboard  | `Tab` reaches its actions, and nothing else in it                                             |
| Focus     | Never moves on its own. A script can move it to the heading                                   |
| Sizes     | `sm` in a Card or a Table, `md` in a panel and `lg` on a page                                 |
| WCAG 2.2  | 1.1.1, 1.3.1, 1.3.2, 1.4.3, 1.4.10, 1.4.11, 2.4.3, 2.4.6, 2.4.7 and 4.1.3                     |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. An empty state meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Empty State, so they're the ones to check when you build or review one. **Usage** rules are met by the page around it, like moving focus after a delete, so they're the ones to check when you review a screen. **Both** rules need the two to work together, and both of them are about the picture.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and about half the rules rest on it and name the success criteria behind them. One comes from **HTML**. The rest are our own **Open Components** rules, like staying silent by default.

A rule that asks for more than its criterion says **beyond** in its basis. There's one, `empty-state/picture-contrast`. WCAG asks for no contrast in a decoration, and we recommend 3:1.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/empty-state/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/empty-state/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/empty-state/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/empty-state/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves: silent by default, said once when you ask for it, and never taking focus.

It speaks through the Button's [`announce.ts`](/docs/components/button#reference-implementation), so copy that file and the Button's `tokens.css` into your theme too.

The tests are in `EmptyState.test.ts`, each named after the rule it checks. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`. Two of them press the buttons of a small page in the same file. It moves focus the way [your page has to](/docs/components/empty-state/ux#keep-peoples-place).

::code-collapse
:::code-group
```vue [EmptyState.vue]
<script setup lang="ts">
import { onMounted, useTemplateRef } from "vue";
import { announceOnMount } from "../button/announce";

export interface EmptyStateProps {
  /** Says what's missing, like "No projects yet". It isn't `title`, which is an HTML attribute that shows a tooltip. */
  heading: string;
  /** Makes `heading` a real heading, at the level that fits the page. Without it, it's a paragraph. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /**
   * Tells screen readers about an empty state that has just appeared, like after a search. Leave it
   * out when the page loads with it, when something else says it, and when you move focus to it.
   */
  announce?: "polite";
  /** `sm` fits a Card or a Table, `md` a panel and `lg` a page. */
  size?: "sm" | "md" | "lg";
}

const { heading, headingLevel, announce, size = "md" } = defineProps<EmptyStateProps>();

defineSlots<{
  /** Why it's empty, and what people can do about it. */
  default?: () => unknown;
  /** A picture or an icon. It's decoration, so everything it shows is in the words too. */
  media?: () => unknown;
  /** Buttons and links, like "Add project". The page moves focus when one of them fills the place. */
  actions?: () => unknown;
}>();

const content = useTemplateRef<HTMLElement>("content");

onMounted(() => {
  if (import.meta.env.DEV && !heading?.trim()) {
    console.warn("[EmptyState] has no heading: give it one, since it's what says why there's nothing here.", content.value);
  }
  // Said through the page's shared region, since NVDA and JAWS don't announce a `role="status"`
  // that arrives with its text already in it.
  const text = announce === "polite" && content.value ? sentences(content.value) : "";
  if (text) {
    announceOnMount(text);
  }
});

const INLINE = /^(inline|contents|ruby)/;
// A sentence's end, in the scripts that mark one, with any quote or bracket that closes after it.
const SENTENCE_END = /[.!?:…。！？：؟।]["'”’»)\]]*$/;

// Asked of each text's own parent, since something visible can be inside something that isn't.
const isVisible = (element: Element) => getComputedStyle(element).visibility === "visible";

/**
 * The heading and the text as someone would read them out, the same way the Alert does it.
 * `textContent` alone joins one block to the next, like "No projects matchCheck the spelling",
 * so each one ends as a sentence. It leaves out whatever screen readers don't read.
 */
function sentences(root: HTMLElement): string {
  const lines: Array<string> = [];
  let line = "";
  const endLine = () => {
    lines.push(line);
    line = "";
  };
  const read = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE && node.parentElement && isVisible(node.parentElement)) {
      line += node.textContent;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return;
    }
    const element = node as HTMLElement;
    const { display } = getComputedStyle(element);
    if (display === "none" || element.getAttribute("aria-hidden") === "true") {
      return;
    }
    const block = !INLINE.test(display) || element.tagName === "BR";
    if (block) {
      endLine();
    }
    if (element.tagName === "IMG" && isVisible(element)) {
      line += element.getAttribute("alt") ?? "";
    }
    element.childNodes.forEach(read);
    if (block) {
      endLine();
    }
  };
  root.childNodes.forEach(read);
  endLine();
  return lines
    .flatMap((words) => {
      const text = words.replaceAll(/\s+/g, " ").trim();
      return text && !SENTENCE_END.test(text) ? `${text}.` : text || [];
    })
    .join(" ");
}
</script>

<template>
  <!-- No role here: one that's there when the page loads is plain content. -->
  <div class="empty-state" :data-size="size">
    <div v-if="$slots.media" data-slot="media" aria-hidden="true">
      <slot name="media" />
    </div>
    <div ref="content" data-slot="content">
      <!-- Focusable from a script only, so the page can move focus here once the last item goes. -->
      <component :is="headingLevel ? `h${headingLevel}` : 'p'" data-slot="heading" tabindex="-1">{{ heading }}</component>
      <div v-if="$slots.default" data-slot="body">
        <slot />
      </div>
    </div>
    <div v-if="$slots.actions" data-slot="actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The empty state's styles go in `components`,
   so a class of yours that sets its variables wins without any specificity tricks. */
@layer theme, base, components, utilities;

@layer components {
  .empty-state {
    --empty-state--padding: 2rem;
    --empty-state--gap: 1rem;
    --empty-state--max-width: 28rem;
    --empty-state--media--size: 3rem;
    /* Softer than the text, and still at least 3:1 against the page. */
    --empty-state--media--color: color-mix(in srgb, var(--color--neutral-text) 70%, transparent);
    --empty-state--heading--font-size: 1rem;

    display: flex;
    flex-direction: column;
    align-items: center;
    /* The space is only between parts, so one that's left out leaves no gap. */
    gap: var(--empty-state--gap);
    box-sizing: border-box;
    /* In a grid or a flex row, it can get narrower than its content, rather than overflow. */
    min-width: 0;
    margin: 0;
    padding: var(--empty-state--padding);
    color: var(--color--neutral-text);
    font-family: inherit;
    font-size: 0.875rem;
    line-height: 1.5;
    text-align: center;
    /* Long words, like a German compound or a search with no spaces, wrap rather than overflow. */
    overflow-wrap: anywhere;
  }
  .empty-state[data-size="sm"] {
    --empty-state--padding: 1rem;
    --empty-state--gap: 0.75rem;
    --empty-state--max-width: 20rem;
    --empty-state--media--size: 2rem;
    --empty-state--heading--font-size: 0.875rem;
  }
  .empty-state[data-size="lg"] {
    --empty-state--padding: 4rem 1.5rem;
    --empty-state--gap: 1.5rem;
    --empty-state--max-width: 36rem;
    --empty-state--media--size: 4.5rem;
    --empty-state--heading--font-size: 1.25rem;
    font-size: 1rem;
  }

  .empty-state > * {
    box-sizing: border-box;
    max-width: min(100%, var(--empty-state--max-width));
  }
  .empty-state > [data-slot="media"] {
    /* An icon in `currentColor` follows light, dark and forced colors through this. */
    color: var(--empty-state--media--color);
  }
  /* An icon has no size of its own. An image keeps its own, and shrinks to fit. */
  .empty-state > [data-slot="media"] > :slotted(svg) {
    display: block;
    width: var(--empty-state--media--size);
    height: var(--empty-state--media--size);
  }
  .empty-state > [data-slot="media"] > :slotted(img) {
    display: block;
    max-width: 100%;
    height: auto;
  }
  .empty-state > [data-slot="content"] > [data-slot="heading"] {
    margin: 0;
    color: inherit;
    font-size: var(--empty-state--heading--font-size);
    font-weight: 600;
    line-height: 1.375;
  }
  /* The page moves focus here once the last item goes. */
  .empty-state > [data-slot="content"] > [data-slot="heading"]:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }
  .empty-state > [data-slot="content"] > [data-slot="body"] {
    margin-block-start: 0.25rem;
  }
  .empty-state > [data-slot="actions"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
  }

  /* Forced colors replace the text's color, and an icon in `currentColor` takes the theme's too. */
  @media (forced-colors: active) {
    .empty-state > [data-slot="media"] {
      color: CanvasText;
    }
    .empty-state > [data-slot="content"] > [data-slot="heading"]:focus-visible {
      outline-color: Highlight;
    }
  }
}
</style>
```

```ts [EmptyState.test.ts]
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Button from "../button/Button.vue";
import EmptyState from "./EmptyState.vue";
import type { EmptyStateProps } from "./EmptyState.vue";

const FULL = {
  props: { heading: "No projects yet", headingLevel: 2, size: "lg" } satisfies EmptyStateProps,
  slots: {
    media: () => h("svg", { viewBox: "0 0 24 24" }),
    default: () => "Projects hold your team's work.",
    actions: () => h(Button, null, () => "Add project"),
  },
};

// The page shares one live region, so each test starts without it, and with the clock in its hands.
beforeEach(() => {
  document.querySelectorAll('[role="status"]').forEach((el) => el.remove());
  vi.useFakeTimers({ shouldAdvanceTime: true });
  // The clock starts at 0, where every region looks new. A page has been open for a while.
  vi.advanceTimersByTime(10_000);
});

afterEach(() => {
  vi.useRealTimers();
});

// What screen readers hear, once the region has been there long enough.
function heard() {
  vi.advanceTimersByTime(100);
  return [...document.querySelectorAll('[role="status"] > *')].map((node) => node.textContent);
}

const root = (container: Element) => container.querySelector<HTMLElement>(".empty-state")!;
const slots = (container: Element) =>
  // The parts inside a Button are its own business.
  [...root(container).querySelectorAll("[data-slot]:not(button *)")].map((part) => part.getAttribute("data-slot"));

describe("EmptyState", () => {
  describe("empty-state/picture-optional", () => {
    it("renders nothing in the picture's place without one", () => {
      const { container } = render(EmptyState, { props: { heading: "No projects yet" } });
      expect(container.querySelector('[data-slot="media"]')).toBeNull();
      expect(root(container).firstElementChild).toHaveAttribute("data-slot", "content");
    });
  });

  describe("empty-state/quiet-by-default", () => {
    it("has no live role and says nothing", () => {
      const { container } = render(EmptyState, FULL);
      expect(heard()).toEqual([]);
      expect(root(container)).not.toHaveAttribute("role");
      expect(container.querySelector("[aria-live], [role]")).toBeNull();
    });
  });

  describe("empty-state/announce-polite", () => {
    it("says its heading and its text once, as sentences, and never its actions", async () => {
      const heading = ref("No projects match");
      const { container } = render({
        render: () =>
          h(
            EmptyState,
            { heading: heading.value, announce: "polite" },
            { default: () => "Check the spelling.", actions: () => h(Button, null, () => "Clear search") },
          ),
      });
      expect(heard()).toEqual(["No projects match. Check the spelling."]);
      expect(container.querySelector("[aria-live], [role]")).toBeNull();

      // New words in one that's showing aren't said: they need a new key.
      heading.value = "No people match";
      await nextTick();
      expect(heard()).toHaveLength(1);
    });

    it("says it again with a new key, when a second search finds nothing too", async () => {
      const search = ref(1);
      render({
        render: () => h(EmptyState, { key: search.value, heading: "No projects match", announce: "polite" }),
      });
      expect(heard()).toHaveLength(1);
      search.value = 2;
      await nextTick();
      expect(heard()).toEqual(["No projects match.", "No projects match."]);
    });

    it("waits for a region that's new, so it's heard", () => {
      render(EmptyState, { props: { heading: "No projects match", announce: "polite" } });
      const region = document.querySelector('[role="status"]')!;
      vi.advanceTimersByTime(99);
      expect(region).toBeEmptyDOMElement();
      vi.advanceTimersByTime(1);
      expect(region).toHaveTextContent("No projects match.");
    });

    it("reads each block as a sentence, and leaves out what screen readers don't read", () => {
      render(EmptyState, {
        props: { heading: "No projects match", announce: "polite" },
        slots: {
          default: () => [
            h("p", ["Check ", h("strong", "the spelling")]),
            h("ul", [h("li", "Try fewer words"), h("li", ["Or ask", h("br"), "for   help?"])]),
            h("span", { "aria-hidden": "true" }, "→"),
            h("p", { style: "display: none" }, "Hidden"),
            h("p", { style: "visibility: hidden" }, "Invisible"),
            h("img", { alt: "Ada" }),
          ],
        },
      });
      expect(heard()).toEqual(["No projects match. Check the spelling. Try fewer words. Or ask. for help? Ada."]);
    });
  });

  describe("empty-state/no-focus", () => {
    it.each([undefined, "polite"] as const)("leaves focus where it was as it appears, with announce %s", async (announce) => {
      const shown = ref(false);
      render({
        render: () => [
          h("input", { "aria-label": "Search" }),
          shown.value && h(EmptyState, { heading: "No projects match", announce }),
        ],
      });
      screen.getByRole("textbox").focus();
      shown.value = true;
      await nextTick();
      heard();
      expect(screen.getByRole("textbox")).toHaveFocus();
    });
  });

  describe("empty-state/takes-focus", () => {
    it("has a heading a script can focus, which Tab skips", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(EmptyState, FULL);
      const heading = screen.getByRole("heading");

      await user.tab();
      expect(screen.getByRole("button", { name: "Add project" })).toHaveFocus();
      heading.focus();
      expect(heading).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("button", { name: "Add project" })).toHaveFocus();
    });
  });

  // Moving focus is the page's part, so these two press the buttons of a small page that does it.
  describe("the page around it", () => {
    const ProjectsPage = {
      setup() {
        const projects = ref<Array<string>>([]);
        const section = ref<HTMLElement>();
        let added = 0;

        async function add() {
          added += 1;
          projects.value.push(`Project ${added}`);
          await nextTick();
          section.value?.querySelector<HTMLElement>("li:last-child a")?.focus();
        }
        async function remove(name: string) {
          projects.value = projects.value.filter((project) => project !== name);
          await nextTick();
          // The Empty State's heading or the list's, whichever is there now.
          section.value?.querySelector<HTMLElement>("h2")?.focus();
        }

        const none = () =>
          h(
            EmptyState,
            { heading: "No projects yet", headingLevel: 2 },
            { actions: () => h(Button, { onClick: add }, () => "Add project") },
          );
        const list = () => [
          h("h2", { tabindex: -1 }, "Your projects"),
          h(
            "ul",
            projects.value.map((name) =>
              h("li", { key: name }, [
                h("a", { href: "#project" }, name),
                h(Button, { "aria-label": `Delete ${name}`, onClick: () => remove(name) }, () => "Delete"),
              ]),
            ),
          ),
        ];
        return () => h("section", { ref: section }, projects.value.length ? list() : none());
      },
    };
    const setup = () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(ProjectsPage);
      return user;
    };

    it("empty-state/focus-after-action: moves focus to the project its action added", async () => {
      const user = setup();
      await user.tab();
      expect(screen.getByRole("button", { name: "Add project" })).toHaveFocus();
      await user.keyboard("{Enter}");

      expect(screen.queryByText("No projects yet")).not.toBeInTheDocument();
      expect(screen.getByRole("link")).toHaveFocus();
    });

    it("empty-state/focus-after-last: moves focus to its heading once the last project is deleted", async () => {
      const user = setup();
      await user.tab();
      await user.keyboard("{Enter}");
      await user.tab();
      expect(screen.getByRole("button", { name: /^Delete/ })).toHaveFocus();
      await user.keyboard("{Enter}");

      expect(screen.getByRole("heading", { name: "No projects yet" })).toHaveFocus();
      // Focus reads it, so nothing else says it.
      expect(heard()).toEqual([]);
      await user.tab();
      expect(screen.getByRole("button", { name: "Add project" })).toHaveFocus();
    });
  });

  describe("empty-state/slots", () => {
    it("only renders the parts it's given", () => {
      const bare = render(EmptyState, { props: { heading: "No projects yet" } });
      expect(slots(bare.container)).toEqual(["content", "heading"]);

      const text = render(EmptyState, { props: { heading: "No projects yet" }, slots: { default: () => "Text" } });
      expect(slots(text.container)).toEqual(["content", "heading", "body"]);
    });
  });

  describe("empty-state/root-element", () => {
    it("puts classes, attributes, listeners and refs on its root", () => {
      const onClick = vi.fn();
      const emptyState = ref<{ $el: HTMLElement }>();
      const { container } = render({
        render: () =>
          h(EmptyState, { ref: emptyState, id: "none", class: "page", lang: "de", heading: "Keine Projekte", onClick }),
      });
      expect(root(container)).toHaveAttribute("id", "none");
      expect(root(container)).toHaveAttribute("lang", "de");
      expect(root(container)).toHaveClass("empty-state", "page");
      expect(emptyState.value?.$el).toBe(root(container));
      root(container).click();
      expect(onClick).toHaveBeenCalledTimes(1);
    });
  });

  describe("empty-state/dev-warnings", () => {
    it("warns in development about an empty heading, and only then", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      render(EmptyState, { props: { heading: "No projects yet" } });
      expect(warn).not.toHaveBeenCalled();

      render(EmptyState, { props: { heading: " " } });
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("[EmptyState] has no heading"), expect.anything());
      warn.mockRestore();
    });
  });

  describe("empty-state/heading-element", () => {
    it("is a paragraph without a level, and a real heading at the level it's given", () => {
      const { container } = render(EmptyState, { props: { heading: "No one matches" } });
      expect(container.querySelector('[data-slot="heading"]')!.tagName).toBe("P");
      expect(screen.queryByRole("heading")).not.toBeInTheDocument();

      for (const headingLevel of [2, 3, 4, 5, 6] as const) {
        render(EmptyState, { props: { heading: `Level ${headingLevel}`, headingLevel } });
        expect(screen.getByRole("heading", { name: `Level ${headingLevel}`, level: headingLevel })).toBeInTheDocument();
      }
    });
  });

  describe("empty-state/picture-hidden", () => {
    it("hides the picture from assistive technologies, even one with a text of its own", () => {
      render(EmptyState, {
        props: { heading: "No projects yet" },
        slots: { media: () => h("img", { src: "/folder.svg", alt: "A folder" }) },
      });
      expect(screen.queryByRole("img")).not.toBeInTheDocument();
      expect(screen.getByAltText("A folder").parentElement).toHaveAttribute("aria-hidden", "true");
    });
  });

  describe("empty-state/reading-order", () => {
    it("has the heading, the text and the actions in that order", () => {
      const { container } = render(EmptyState, FULL);
      expect(slots(container)).toEqual(["media", "content", "heading", "body", "actions"]);
    });
  });

  describe("empty-state/deterministic-dom", () => {
    it("renders the same markup every time, on the server too, with no ids", async () => {
      const first = render(EmptyState, FULL).container;
      const second = render(EmptyState, FULL).container;
      expect(second.innerHTML).toBe(first.innerHTML);

      const server = document.createElement("div");
      server.innerHTML = await renderToString(createSSRApp({ render: () => h(EmptyState, FULL.props, FULL.slots) }));
      // Leaves out what Vue adds for itself: its comments and its scoping attributes.
      const own = (html: string) => html.replaceAll(/<!--.*?-->| data-v-[\w-]+=""/g, "");
      expect(own(server.innerHTML)).toBe(own(first.innerHTML));
      expect(first.innerHTML).not.toMatch(/\bid=/);
    });
  });

  describe("empty-state/data-attributes", () => {
    it("mirrors its size as data-size, md by default", () => {
      const { container } = render({
        render: () => [h(EmptyState, { heading: "None" }), h(EmptyState, { heading: "None", size: "sm" })],
      });
      const sizes = [...container.querySelectorAll(".empty-state")].map((el) => el.getAttribute("data-size"));
      expect(sizes).toEqual(["md", "sm"]);
    });
  });
});
```
:::
::

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 4.1.3: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), for "No results returned" as a message that reaches screen readers without focus
- [Understanding SC 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), for where focus goes once an action or the last item has gone
- [Understanding SC 2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) and [1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the heading's focus ring, and for a decoration that needs no contrast
- [Understanding SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), for the heading and the text
- [Understanding SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), for no sideways scroll at 320px, in a data table's cells too
- [Understanding SC 1.1.1: Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) and the [W3C's tutorial on decorative images](https://www.w3.org/WAI/tutorials/images/decorative/), for hiding a picture whose meaning is in the words beside it
- [Understanding SC 1.3.1: Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), [2.4.6: Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) and the [W3C's tutorial on headings](https://www.w3.org/WAI/tutorials/page-structure/headings/), for when the heading is a real one, what it says and its level
- [Understanding SC 1.3.2: Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html), for the order of the parts
- [HTML Standard: the tabindex attribute](https://html.spec.whatwg.org/multipage/interaction.html), for a heading that takes focus from a script and isn't a tab stop
- [WAI-ARIA Authoring Practices: Developing a Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/), for the focus that's lost when the element that has it is removed
- [Adrian Roselli: Where to put focus when deleting a thing](https://adrianroselli.com/2023/08/where-to-put-focus-when-deleting-a-thing.html), for moving focus to what was added, or to what holds it
- [Salesforce Lightning: Global focus](https://v1.lightningdesignsystem.com/accessibility/guidelines/global-focus/), for moving focus to the text that says the list is empty
- [TetraLogical: Why are my live regions not working?](https://tetralogical.com/blog/2024/05/01/why-are-my-live-regions-not-working/), for the live regions that stay silent when they arrive with their text
- [NN/g: Designing empty states](https://www.nngroup.com/articles/empty-state-interface-design/), for never saying "No records" while they're still loading
- [Carbon: Empty states](https://carbondesignsystem.com/patterns/empty-states-pattern/), for the groups the kinds fall into and the parts that can be left out
- [PatternFly: Empty state](https://www.patternfly.org/components/empty-state/design-guidelines), for the five kinds, saying what people need and a size for each place
- [Atlassian: Empty state](https://atlassian.design/components/empty-state/usage), for what it is, and for a heading as the one part that's required
- [Primer: Blankslate](https://primer.style/product/components/blankslate/guidelines/) and [Empty states](https://primer.style/product/ui-patterns/empty-states/), for one main action, and for a failure that isn't playful
