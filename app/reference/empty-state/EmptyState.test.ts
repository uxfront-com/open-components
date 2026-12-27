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
