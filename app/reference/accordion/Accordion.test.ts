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
