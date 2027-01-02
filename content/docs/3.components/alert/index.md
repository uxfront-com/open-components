---
title: Alert
description: How to build an alert that tells people something important, right on the page, and that screen readers announce only when it has just appeared.
seo:
  title: "Accessible Alert - Guidelines"
navigation:
  title: Overview
  category: Feedback
---

Alerts tell people something important, right on the page, from a payment that went through to one that failed. They stay until what they say is resolved, so people can read them in their own time and act on them.

Most alerts go wrong when they speak. Think of a tip that interrupts a screen reader every time the page loads, an error that appears and is never announced at all, or a close button that's read out as if it were part of the message.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/alert/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How an alert looks, from its parts and its types to what goes in it, its states and its tokens.
:::

:::card{to="/docs/components/alert/ux" icon="i-lucide-user" title="User Experience (UX)"}
How an alert behaves for every person, input and setting, from when it's announced to how people close it and find what went wrong in a form.
:::

:::card{to="/docs/components/alert/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Alert, with one typed API that shares its types with the Toast and leaves what shows to the app.
:::

:::card{to="/docs/components/alert/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check an alert, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Alert from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can close them, tab through them and listen to them as you read.

Inkline's Alert has the standard's names for its props and slots, and adds two more props: `variant` and `size`. The playground lets you change both.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for an Alert with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/alert/ax#deterministic).

The Alert shares its four types with the [Toast](/docs/components/toast), along with their icons and their words. A toast confirms something and goes away. An alert stays.

::inkline-example{example="alert/AlertPlayground" title="Alert playground" controls :height="420"}
::

| Aspect    | Alert                                                                                                   |
| --------- | ------------------------------------------------------------------------------------------------------- |
| Element   | A `<div>`, with native `<button>` elements for its actions and its close button                         |
| Role      | None by default. `role="alert"` on its text, and only for something urgent that has just appeared       |
| Name      | None. An app that moves focus to an alert names it, with `role="group"` and a label                     |
| Announced | Never by default. `polite` says it once, through the page's shared region, and `assertive` interrupts   |
| Keyboard  | `Tab` reaches its links and its actions, then its close button. `Escape` does nothing                   |
| Focus     | Never moves on its own. The app moves it after a close, and to an error summary                         |
| Time      | It stays until the app removes it                                                                       |
| Types     | `info`, `success`, `warning` and `error`, each with its own icon shape and said in words                |
| Pattern   | The APG's [Alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/), for an alert that has just appeared |
| WCAG 2.2  | 1.1.1, 1.3.1, 1.4.1, 1.4.3, 1.4.10, 1.4.11, 1.4.12, 2.1.1, 2.4.6, 2.5.8, 4.1.2 and 4.1.3, among others  |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. An alert meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Alert, so they're the ones to check when you build or review one. **Usage** rules are met by the pages that show alerts, like announcing only the ones that have just appeared, so they're the ones to check when you review a screen.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and about half the rules rest on it and name the success criteria behind them. A few come from **WAI-ARIA** and the **APG**. The rest are our own **Open Components** rules, like keeping no state.

A rule that asks for more than its criterion says **beyond**, like moving focus after a close. WCAG asks only for an order that makes sense, and the next `Tab` already gives that.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/alert/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/alert/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/alert/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/alert/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves: silent by default, announced once when you ask for it, never taking focus and never closing on its own.

It uses the Button for its close button, and the Button's [`announce.ts`](/docs/components/button#reference-implementation) for what screen readers hear politely, so copy the Button and its `tokens.css` into your theme too.

The tests are in `Alert.test.ts`. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`. They use Vitest's fake timers, since a polite message can wait 100ms.

::code-collapse
:::code-group
```vue [Alert.vue]
<script setup lang="ts">
import { onMounted, useTemplateRef } from "vue";
import { announceOnMount } from "../button/announce";
import Button from "../button/Button.vue";

/** What the alert is about, in the Toast's four types. `info` isn't said, and the rest are. */
export type AlertType = "info" | "success" | "warning" | "error";

export interface AlertProps {
  /** What it's about, which picks its icon, its color and the word screen readers hear first. */
  type?: AlertType;
  /** A short first line in strong text. It isn't `title`, which is an HTML attribute that shows a tooltip. */
  heading?: string;
  /** Makes `heading` a real heading, at the level that fits the page. Without it, it's a paragraph. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /**
   * Tells screen readers about an alert that has just appeared: `polite` waits its turn, and
   * `assertive` interrupts, so it's only for what can't wait, like a form's error summary that
   * takes focus. Leave it out of an alert that's there when the page loads.
   */
  announce?: "polite" | "assertive";
  /** Adds a close button. The app removes the alert on `close`. */
  closable?: boolean;
  /** The close button's label, for other languages or to say which alert it closes. */
  closeLabel?: string;
  /** What each type is called, said before the text, like "Error: Payment failed". */
  typeLabels?: Partial<Record<Exclude<AlertType, "info">, string>>;
}

const {
  type = "info",
  heading,
  headingLevel,
  announce,
  closable = false,
  closeLabel = "Close",
  typeLabels = {},
} = defineProps<AlertProps>();

const emit = defineEmits<{
  /** People pressed Close. The alert stays until the app removes it, and moves focus to what comes next. */
  close: [];
}>();

defineSlots<{
  /** The message. */
  default?: () => unknown;
  /** Buttons and links, which are never part of what's announced. */
  actions?: () => unknown;
}>();

const TYPE_LABELS = { success: "Success", warning: "Warning", error: "Error" };

const content = useTemplateRef<HTMLElement>("content");

onMounted(() => {
  const text = content.value ? sentences(content.value) : "";
  if (!text) {
    if (import.meta.env.DEV) {
      console.warn("[Alert] has no heading and no message: give it one, since it's what people read and hear.", content.value);
    }
    return;
  }
  // `assertive` is announced by its role, which is heard even when it arrives with its text.
  // A polite role isn't, in NVDA and JAWS, so a polite alert goes through the page's shared region.
  if (announce === "polite") {
    announceOnMount(type === "info" ? text : `${typeLabels[type] ?? TYPE_LABELS[type]}: ${text}`);
  }
});

const INLINE = /^(inline|contents|ruby)/;
// A sentence's end, in the scripts that mark one, with any quote or bracket that closes after it.
const SENTENCE_END = /[.!?:…。！？：؟।]["'”’»)\]]*$/;

// Asked of each text's own parent, since something visible can be inside something that isn't.
const isVisible = (element: Element) => getComputedStyle(element).visibility === "visible";

/**
 * The heading and the message as someone would read them out. `textContent` alone joins one
 * block to the next, like "Payment receivedYour plan is active", so each one ends as a sentence.
 * It leaves out the type, which goes before them, and whatever screen readers don't read.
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
    if (display === "none" || element.dataset.slot === "type" || element.getAttribute("aria-hidden") === "true") {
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
  <!-- No role here: an alert that's there when the page loads is plain content, and one role
       around the whole alert would read its buttons out as text. -->
  <div class="alert" :data-type="type">
    <svg data-slot="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <!-- A different shape for each type, the same as the Toast's, so they never rest on color alone. -->
      <template v-if="type === 'success'"><circle cx="12" cy="12" r="10" /><path d="m8 12 3 3 5-6" /></template>
      <template v-else-if="type === 'warning'"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4M12 17h.01" /></template>
      <template v-else-if="type === 'error'"><path d="M7.9 2h8.2L22 7.9v8.2L16.1 22H7.9L2 16.1V7.9Z" /><path d="m15 9-6 6M9 9l6 6" /></template>
      <template v-else><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></template>
    </svg>
    <div ref="content" data-slot="content" :role="announce === 'assertive' ? 'alert' : undefined">
      <span v-if="type !== 'info'" data-slot="type">{{ typeLabels[type] ?? TYPE_LABELS[type] }}: </span>
      <component :is="headingLevel ? `h${headingLevel}` : 'p'" v-if="heading" data-slot="heading">{{ heading }}</component>
      <div v-if="$slots.default" data-slot="body">
        <slot />
      </div>
    </div>
    <div v-if="$slots.actions" data-slot="actions">
      <slot name="actions" />
    </div>
    <!-- Last, so screen readers reach the message and what to do about it first. -->
    <Button v-if="closable" data-slot="close" :label="closeLabel" variant="ghost" size="xs" icon-only @click="emit('close')">
      <template #leading>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </template>
    </Button>
  </div>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The alert's styles go in `components`,
   so a class of yours that sets its variables wins without any specificity tricks. */
@layer theme, base, components, utilities;

@layer components {
  .alert {
    --alert--padding: 0.75rem;
    --alert--gap: 0.5rem;
    --alert--radius: 0.5rem;
    /* The type's color, which the background and the border are mixed from. The text keeps the
       page's own color, so it's as easy to read in every type. */
    --alert--icon--color: var(--color--info-text);
    --alert--icon--size: 1.25rem;
    --alert--background: color-mix(in srgb, var(--alert--icon--color) 8%, transparent);
    --alert--border-color: color-mix(in srgb, var(--alert--icon--color) 40%, transparent);

    /* Holds the type's hidden word, which is taken out of the flow. */
    position: relative;
    /* The icon, the text, and the close button at the end of the first row. The actions go
       under the text. A track with nothing in it takes no room, since the parts carry the gaps. */
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: start;
    box-sizing: border-box;
    /* In a grid or a flex row, it can get narrower than its content, rather than overflow. */
    min-width: 0;
    margin: 0;
    padding: var(--alert--padding);
    border: 1px solid var(--alert--border-color);
    border-radius: var(--alert--radius);
    background-color: var(--alert--background);
    color: var(--color--neutral-text);
    font-family: inherit;
    font-size: 0.875rem;
    line-height: 1.5;
    /* Long words, like a file name, wrap rather than overflow the alert. */
    overflow-wrap: anywhere;
  }
  .alert[data-type="success"] {
    --alert--icon--color: var(--color--success-text);
  }
  .alert[data-type="warning"] {
    --alert--icon--color: var(--color--warning-text);
  }
  .alert[data-type="error"] {
    --alert--icon--color: var(--color--error-text);
  }
  /* Only an app that moves focus to it, like to an error summary, shows this. */
  .alert:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }

  .alert > [data-slot="icon"] {
    width: var(--alert--icon--size);
    height: var(--alert--icon--size);
    margin-inline-end: var(--alert--gap);
    /* Centered on the first line of text. */
    margin-block: calc((1.3125rem - var(--alert--icon--size)) / 2);
    color: var(--alert--icon--color);
  }
  .alert > [data-slot="content"] {
    grid-column: 2;
  }
  /* Said, not shown: the icon shows the type. */
  .alert > [data-slot="content"] > [data-slot="type"] {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .alert > [data-slot="content"] > [data-slot="heading"] {
    margin: 0;
    color: inherit;
    font-size: inherit;
    font-weight: 600;
    line-height: inherit;
  }
  .alert > [data-slot="actions"] {
    grid-row: 2;
    grid-column: 2 / -1;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    margin-block-start: var(--alert--gap);
  }
  /* 24 × 24px, the smallest target WCAG 2.5.8 allows, centered on the first line of text. */
  .alert > [data-slot="close"] {
    grid-row: 1;
    grid-column: 3;
    margin-block: -0.09375rem;
    margin-inline-start: var(--alert--gap);
  }

  /* With more contrast, the border is drawn in the text color at full strength. */
  @media (prefers-contrast: more) {
    .alert {
      --alert--border-color: currentColor;
    }
  }

  /* Forced colors drop the background, so the border, in the theme's text color, sets the
     alert apart, and the icon takes the theme's text color too. */
  @media (forced-colors: active) {
    .alert {
      border-color: CanvasText;
    }
    .alert > [data-slot="icon"] {
      color: CanvasText;
    }
    .alert:focus-visible {
      outline-color: Highlight;
    }
  }
}
</style>
```

```ts [Alert.test.ts]
import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { h, nextTick, ref } from "vue";
import Button from "../button/Button.vue";
import Alert from "./Alert.vue";
import type { AlertProps, AlertType } from "./Alert.vue";

const TYPES: Array<AlertType> = ["info", "success", "warning", "error"];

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

// What screen readers hear politely, once the region has been there long enough.
function heard() {
  vi.advanceTimersByTime(100);
  return [...document.querySelectorAll('[role="status"] > *')].map((node) => node.textContent);
}

const root = (container: Element) => container.querySelector<HTMLElement>(".alert")!;
const slots = (container: Element) =>
  // The parts inside a Button are its own business.
  [...root(container).querySelectorAll("[data-slot]:not(button *)")].map((part) => part.getAttribute("data-slot"));

describe("Alert", () => {
  describe("alert/type-not-color", () => {
    it("draws a different icon shape for each type, hidden from screen readers", () => {
      const shapes = TYPES.map((type) => {
        const { container } = render(Alert, { props: { type }, slots: { default: () => "Message" } });
        const icon = container.querySelector('[data-slot="icon"]')!;
        expect(icon).toHaveAttribute("aria-hidden", "true");
        return icon.innerHTML;
      });
      expect(new Set(shapes).size).toBe(TYPES.length);
    });
  });

  describe("alert/type-said", () => {
    it("says every type but info before the text", () => {
      const text = TYPES.map((type) => {
        const { container } = render(Alert, { props: { type, heading: "Heading" } });
        return container.querySelector('[data-slot="content"]')!.textContent;
      });
      expect(text).toEqual(["Heading", "Success: Heading", "Warning: Heading", "Error: Heading"]);
    });

    it("takes the types' words in other languages, and keeps the rest", () => {
      const typeLabels = { error: "خطأ" };
      const { container } = render({
        render: () => [
          h(Alert, { type: "error", heading: "فشل الدفع", typeLabels }),
          h(Alert, { type: "warning", heading: "Heading", typeLabels }),
        ],
      });
      const said = [...container.querySelectorAll('[data-slot="type"]')].map((type) => type.textContent);
      expect(said).toEqual(["خطأ: ", "Warning: "]);
    });
  });

  describe("alert/quiet-by-default", () => {
    it.each(TYPES)("announces nothing and has no role, as %s", (type) => {
      const { container } = render(Alert, {
        props: { type, heading: "Payment failed", closable: true },
        slots: { default: () => "Your bank declined the card." },
      });

      expect(heard()).toEqual([]);
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(root(container)).not.toHaveAttribute("role");
      expect(container.querySelector("[aria-live], [role]")).toBeNull();
    });
  });

  describe("alert/announce-polite", () => {
    it("says the type, the heading and the message once, as sentences", async () => {
      const heading = ref("Payment received");
      render({
        render: () =>
          h(Alert, { type: "success", heading: heading.value, announce: "polite" }, () => "Your plan is active."),
      });

      expect(heard()).toEqual(["Success: Payment received. Your plan is active."]);
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();

      // A change to one that's showing isn't announced: a new message is a new alert.
      heading.value = "Payment confirmed";
      await nextTick();
      expect(heard()).toHaveLength(1);
    });

    it("says the type in the word it's given", () => {
      render(Alert, {
        props: { type: "error", heading: "فشل الدفع", announce: "polite", typeLabels: { error: "خطأ" } },
      });

      expect(heard()).toEqual(["خطأ: فشل الدفع."]);
    });

    it("never says its actions or its close button", () => {
      render(Alert, {
        props: { heading: "A new version is ready", announce: "polite", closable: true },
        slots: { actions: () => h(Button, null, () => "Update") },
      });

      expect(heard()).toEqual(["A new version is ready."]);
    });

    it("waits for the region its own buttons just added, so it's heard", () => {
      render(Alert, { props: { heading: "Payment received", announce: "polite", closable: true } });

      const region = document.querySelector('[role="status"]')!;
      expect(region).toBeEmptyDOMElement();
      vi.advanceTimersByTime(99);
      expect(region).toBeEmptyDOMElement();
      vi.advanceTimersByTime(1);
      expect(region).toHaveTextContent("Payment received");
    });

    it("says two alerts that show at once, in order", () => {
      render({
        render: () => [
          h(Alert, { announce: "polite", heading: "Payment received" }),
          h(Alert, { announce: "polite", heading: "3 files uploaded" }),
        ],
      });

      expect(heard()).toEqual(["Payment received.", "3 files uploaded."]);
    });

    it("reads each paragraph, list item and line as a sentence, and inline text as part of one", () => {
      render(Alert, {
        props: { announce: "polite", type: "error", heading: "Couldn't import 2 files" },
        slots: {
          default: () => [
            h("p", ["Fix ", h("strong", "these"), " files:"]),
            h("ul", [h("li", "report.csv"), h("li", [h("a", { href: "#" }, "notes.txt")])]),
            h("p", ["Or skip them?", h("br"), "It's   up\n to you"]),
            h("span", { "aria-hidden": "true" }, "→"),
            h("p", { style: "display: none" }, "Hidden"),
          ],
        },
      });

      expect(heard()).toEqual([
        "Error: Couldn't import 2 files. Fix these files: report.csv. notes.txt. Or skip them? It's up to you.",
      ]);
    });

    it("reads an image's alt, and leaves out what's there but not visible", () => {
      render(Alert, {
        props: { announce: "polite" },
        slots: {
          default: () => [
            "Pay with ",
            h("img", { alt: "Visa" }),
            h("img", { alt: "" }),
            " now",
            h("span", { style: "visibility: hidden" }, [
              " or later",
              h("img", { alt: "Mastercard" }),
              h("span", { style: "visibility: visible" }, " to finish"),
            ]),
          ],
        },
      });

      expect(heard()).toEqual(["Pay with Visa now to finish."]);
    });
  });

  describe("alert/announce-assertive", () => {
    it("puts role=alert on its text, and leaves its buttons out of it", () => {
      const { container } = render(Alert, {
        props: { type: "error", heading: "Connection lost", announce: "assertive", closable: true },
        slots: { default: () => "Your changes aren't saved.", actions: () => h(Button, null, () => "Retry") },
      });

      const alert = screen.getByRole("alert");
      expect(alert).toHaveAttribute("data-slot", "content");
      expect(alert).toHaveTextContent("Error: Connection lost");
      expect(alert).toHaveTextContent("Your changes aren't saved.");
      expect(within(alert).queryByRole("button")).not.toBeInTheDocument();
      expect(root(container)).not.toHaveAttribute("role");
      // Said by its role, so not a second time through the polite region.
      expect(heard()).toEqual([]);
    });
  });

  describe("alert/no-focus", () => {
    it("leaves focus where it was as it appears, however it's announced", async () => {
      const shown = ref(false);
      render({
        render: () => [
          h("button", { type: "button" }, "Save"),
          shown.value &&
            (["polite", "assertive"] as const).map((announce) =>
              h(Alert, { announce, closable: true, heading: "Payment failed" }),
            ),
        ],
      });
      const save = screen.getByRole("button", { name: "Save" });
      save.focus();

      shown.value = true;
      await nextTick();
      heard();
      expect(screen.getByRole("alert")).toBeInTheDocument();
      expect(save).toHaveFocus();
    });
  });

  describe("alert/no-timeout", () => {
    it.each(TYPES)("never closes on its own, as %s", (type) => {
      const onClose = vi.fn();
      const { container } = render(Alert, {
        props: { type, heading: "Heading", announce: "polite", closable: true, onClose },
      });

      vi.advanceTimersByTime(24 * 60 * 60 * 1000);
      expect(onClose).not.toHaveBeenCalled();
      expect(root(container)).toBeInTheDocument();
    });
  });

  describe("alert/heading-optional", () => {
    it("has no heading without one, a paragraph with one, and a real heading at the level it's given", () => {
      const { container } = render({
        render: () => [
          h(Alert, null, () => "Message"),
          h(Alert, { heading: "Payment received" }),
          h(Alert, { heading: "There's a problem", headingLevel: 2 }),
        ],
      });

      const [none, plain] = [...container.querySelectorAll(".alert")];
      expect(none!.querySelector('[data-slot="heading"]')).toBeNull();
      expect(plain!.querySelector('[data-slot="heading"]')!.tagName).toBe("P");
      expect(screen.getAllByRole("heading")).toHaveLength(1);
      expect(screen.getByRole("heading", { name: "There's a problem", level: 2 })).toBeInTheDocument();
    });
  });

  describe("alert/close-button", () => {
    it("has none by default", () => {
      render(Alert, { props: { heading: "Heading" } });
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("comes last, after the actions, and closes with Enter and Space", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const onClose = vi.fn();
      render(Alert, {
        props: { heading: "Storage is almost full", closable: true, onClose },
        slots: { actions: () => h(Button, null, () => "Upgrade") },
      });

      await user.tab();
      expect(screen.getByRole("button", { name: "Upgrade" })).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
      await user.keyboard("{Enter}");
      await user.keyboard(" ");
      expect(onClose).toHaveBeenCalledTimes(2);
    });
  });

  describe("alert/stateless", () => {
    it("stays in the page after Close and Escape, until the app removes it", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const onClose = vi.fn();
      const { container } = render(Alert, { props: { heading: "Heading", closable: true, onClose } });

      await user.click(screen.getByRole("button", { name: "Close" }));
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(root(container)).toBeInTheDocument();

      await user.keyboard("{Escape}");
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe("alert/native-attributes", () => {
    it("puts attributes, classes, listeners and refs on its root", async () => {
      const onFocus = vi.fn();
      const alert = ref<{ $el: HTMLElement }>();
      render({
        render: () =>
          h(Alert, {
            ref: alert,
            id: "errors",
            class: "summary",
            role: "group",
            "aria-label": "Errors",
            tabindex: -1,
            type: "error",
            heading: "There's a problem",
            onFocus,
          }),
      });

      const group = screen.getByRole("group", { name: "Errors" });
      expect(group).toHaveAttribute("id", "errors");
      expect(group).toHaveClass("alert", "summary");
      expect(alert.value?.$el).toBe(group);
      group.focus();
      expect(group).toHaveFocus();
      expect(onFocus).toHaveBeenCalledTimes(1);
    });
  });

  describe("alert/role-and-name", () => {
    it("has native buttons, named by their labels, that never submit a form", () => {
      const onSubmit = vi.fn((event: Event) => event.preventDefault());
      render({
        render: () =>
          h("form", { onSubmit }, [
            h(
              Alert,
              { heading: "Storage is almost full", closable: true, closeLabel: "Close storage warning" },
              { actions: () => h(Button, null, () => "Upgrade") },
            ),
          ]),
      });

      screen.getByRole("button", { name: "Upgrade" }).click();
      screen.getByRole("button", { name: "Close storage warning" }).click();
      expect(onSubmit).not.toHaveBeenCalled();
    });
  });

  describe("alert/deterministic-dom", () => {
    it("renders the same markup every time, with its parts in a fixed order", () => {
      const options = {
        props: { type: "error", heading: "Payment failed", closable: true } satisfies AlertProps,
        slots: { default: () => "Your bank declined the card.", actions: () => h(Button, null, () => "Retry") },
      };
      const first = render(Alert, options).container.innerHTML;
      const { container } = render(Alert, options);
      expect(container.innerHTML).toBe(first);
      expect(slots(container)).toEqual(["icon", "content", "type", "heading", "body", "actions", "close"]);
      expect(container.innerHTML).not.toMatch(/\bid=/);
    });

    it("only renders the parts it's given", () => {
      const message = render(Alert, { slots: { default: () => "Message" } });
      expect(slots(message.container)).toEqual(["icon", "content", "body"]);

      const heading = render(Alert, { props: { heading: "Heading" } });
      expect(slots(heading.container)).toEqual(["icon", "content", "heading"]);
    });
  });

  describe("alert/data-attributes", () => {
    it("mirrors its type as data-type, info by default, and marks its parts with data-slot", () => {
      const { container } = render({
        render: () => [h(Alert, { heading: "Heading" }), h(Alert, { type: "error", heading: "Heading" })],
      });
      const types = [...container.querySelectorAll(".alert")].map((alert) => alert.getAttribute("data-type"));
      expect(types).toEqual(["info", "error"]);
      expect(container.querySelectorAll('[data-slot="content"] > [data-slot="heading"]')).toHaveLength(2);
    });
  });

  describe("alert/dev-warnings", () => {
    it("warns in development when it has nothing to say, and stays silent", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      render(Alert, { props: { type: "error", announce: "polite", closable: true }, slots: { default: () => " " } });
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("no heading and no message"), expect.anything());
      expect(heard()).toEqual([]);

      warn.mockClear();
      render(Alert, { props: { heading: "Payment failed" } });
      render(Alert, { slots: { default: () => "Your bank declined the card." } });
      expect(warn).not.toHaveBeenCalled();
      warn.mockRestore();
    });
  });
});
```
:::
::

## Sources

- [WAI-ARIA Authoring Practices: Alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/), for not moving focus, not disappearing automatically, and alerts that are there before the page finishes loading
- [WAI-ARIA 1.2: alert](https://www.w3.org/TR/wai-aria-1.2/#alert), for what the role does, `alertdialog` for a message that takes focus, and never making people close one
- [HTML Standard: the aside element](https://html.spec.whatwg.org/multipage/sections.html#the-aside-element), for a side remark that isn't an alert
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 4.1.3: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), for announcing what appears without moving focus, and `role="alert"` on content that isn't urgent as a failure
- [Understanding SC 1.4.1: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) and [1.1.1: Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html), for the icon's shape and the word that stands for it
- [Understanding SC 1.3.1: Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), for a heading that's a real one
- [Understanding SC 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [3.3.1: Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html), for what WCAG asks before our own rules go further
- [TetraLogical: Why are my live regions not working?](https://tetralogical.com/blog/2024/05/01/why-are-my-live-regions-not-working/), for which screen readers announce a role that arrives with its text
- [a11ysupport.io: the alert role](https://raw.githubusercontent.com/accessibilitysupported/a11ysupport.io/master/data/tests/tech/aria/alert-role-unnamed.json) and [the note role](https://raw.githubusercontent.com/accessibilitysupported/a11ysupport.io/master/data/tests/tech/aria/role-note-named.json), for what each screen reader does with them
- [JAWS: role="status" isn't announced when it's added with its text](https://github.com/FreedomScientific/standards-support/issues/696), for why a polite alert speaks through a region of its own
- [MDN: the alert role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/alert_role), for keeping buttons and links out of it
- [Sara Soueidan: Accessible notifications with ARIA live regions](https://www.sarasoueidan.com/blog/accessible-notifications-with-aria-live-regions-part-2/), for what a live region does to the buttons in it
- [GOV.UK: Error summary](https://design-system.service.gov.uk/components/error-summary/), [Notification banner](https://design-system.service.gov.uk/components/notification-banner/) and [Warning text](https://design-system.service.gov.uk/components/warning-text/), for moving focus to a summary, leaving out headings that aren't needed, and saying the type in a hidden word
- [Primer: Banner](https://primer.style/product/components/banner/accessibility/), for moving focus somewhere useful after a close
- [Carbon: Notification](https://carbondesignsystem.com/components/notification/usage/), for a static callout that loads with the page and isn't announced
- [Polaris: Banner](https://raw.githubusercontent.com/Shopify/polaris/main/polaris.shopify.com/content/components/feedback-indicators/banner.mdx), for leaving the close button off what people have to act on
- [USWDS: Alert](https://designsystem.digital.gov/components/alert/), for writing the type into the visible text
