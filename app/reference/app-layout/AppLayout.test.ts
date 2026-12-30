import { readFileSync } from "node:fs";
import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Navbar from "../navbar/Navbar.vue";
import Sidebar from "../sidebar/Sidebar.vue";
import AppLayout from "./AppLayout.vue";
import type { AppLayoutProps } from "./AppLayout.vue";
import source from "./AppLayout.vue?raw";

// jsdom has no layout, so it can't scroll a page, see a header cover a link or fold a frame into
// one column. For those rules, these tests read the stylesheet: what stays is inside the query for
// a tall screen, and so on. The checklist checks the rest in a browser.
const styles = source.slice(source.indexOf("<style"), source.indexOf("</style>"));

/** Where every `@media` block whose query has `condition` in it starts and ends. */
function blocks(condition: string) {
  const found: Array<{ from: number; body: number; to: number }> = [];
  for (const { 0: start, index } of styles.matchAll(/@media ([^{]+)\{/g)) {
    if (!start.includes(condition)) {
      continue;
    }
    let depth = 1;
    let to = index + start.length;
    for (; depth > 0; to++) {
      depth += styles[to] === "{" ? 1 : styles[to] === "}" ? -1 : 0;
    }
    found.push({ from: index, body: index + start.length, to });
  }
  return found;
}
/** The rules inside those blocks. */
const inside = (condition: string) =>
  blocks(condition)
    .map(({ body, to }) => styles.slice(body, to - 1))
    .join("\n");
/** The stylesheet without them. */
const outside = (condition: string) =>
  blocks(condition).reduceRight((rest, { from, to }) => rest.slice(0, from) + rest.slice(to), styles);
const TALL = "height >= 30rem";
const SMALL = "width < 48rem";
/** A rule's selectors, without the comment above them. */
const selectorsOf = (text: string) =>
  text
    .replaceAll(/\/\*[\s\S]*?\*\//g, "")
    .split(/,(?![^(]*\))/)
    .map((selector) => selector.replaceAll(/\s+/g, " ").trim());
const areas = (template: string) => [...template.matchAll(/"([a-z ]+)"/g)].map(([, row]) => row!.split(" ")[0]);

// The contrast of two of the theme's colors, which are written in OKLCH, in light and in dark.
const tokens = readFileSync("app/reference/button/tokens.css", "utf8");
function luminance([lightness, chroma, hue]: Array<number>) {
  const a = chroma! * Math.cos((hue! * Math.PI) / 180);
  const b = chroma! * Math.sin((hue! * Math.PI) / 180);
  const l = (lightness! + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness! - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness! - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const [red, green, blue] = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((channel) => Math.min(1, Math.max(0, channel)));
  return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
}
/** A theme color's luminance, in light and in dark. */
function theme(name: string) {
  const value = tokens.match(new RegExp(`${name}: light-dark\\((.+)\\);`))![1]!;
  return [...value.matchAll(/oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\)/g)].map(([, l, c, hue]) =>
    luminance([Number(l) / 100, Number(c), Number(hue)]),
  );
}
const contrast = (one: number, other: number) => (Math.max(one, other) + 0.05) / (Math.min(one, other) + 0.05);
// The browsers' own page colors: white, and the lightest of their dark ones, Safari's #1e1e1e.
const PAGE = [1, 0.0130];

const items = [
  { id: "inbox", label: "Inbox", href: "/inbox" },
  { id: "projects", label: "Projects", href: "/projects" },
];

/** A frame around the published Navbar and Sidebar, as they are, with every part filled. */
function frame(props: AppLayoutProps = {}, attrs: Record<string, unknown> = {}) {
  return () =>
    h(
      AppLayout,
      { ...props, ...attrs },
      {
        header: () => h(Navbar, { position: "sticky" }, { brand: () => h("a", { href: "/" }, "Acme") }),
        sidebar: () => h(Sidebar, { id: "workspace", label: "Workspace", items, current: "/inbox" }),
        default: () => [h("h1", "Inbox"), h("p", "Three new messages."), h("a", { href: "/inbox/1" }, "First message")],
        aside: () => h("a", { href: "/help" }, "Help"),
        footer: () => h("a", { href: "/terms" }, "Terms"),
      },
    );
}
const mount = (props?: AppLayoutProps, attrs?: Record<string, unknown>) => render({ render: frame(props, attrs) });
const root = () => document.querySelector<HTMLElement>(".app-layout")!;
const parts = () => [...root().children].map((part) => part.getAttribute("data-slot"));
const skipLink = () => screen.getByRole("link", { name: "Skip to content" });

beforeAll(() => {
  // jsdom has no scrolling and no layout, and the Navbar measures itself with an observer it
  // doesn't have either.
  Element.prototype.scrollIntoView = vi.fn();
  Element.prototype.checkVisibility = () => true;
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
});

describe("AppLayout", () => {
  describe("landmarks", () => {
    it("app-layout/one-main: renders the page's one main, with the page in it", () => {
      mount();
      const main = screen.getByRole("main");
      expect(screen.getAllByRole("main")).toHaveLength(1);
      expect(within(main).getByRole("heading", { name: "Inbox" })).toBeInTheDocument();
    });

    it("app-layout/one-main: still renders it with nothing in any slot", () => {
      render(AppLayout);
      expect(screen.getByRole("main").children).toHaveLength(0);
      expect(parts()).toEqual(["skip-link", "main"]);
    });

    it("app-layout/banner-outside: keeps the header and the footer outside the main and every sectioning element", () => {
      mount();
      const scoping = "article, aside, main, nav, section";
      const header = screen.getByRole("banner");
      const footer = screen.getByRole("contentinfo");
      expect(header.closest(scoping)).toBeNull();
      expect(footer.closest(scoping)).toBeNull();
      expect(footer.parentElement).toBe(root());
      expect(within(footer).getByRole("link", { name: "Terms" })).toBeInTheDocument();
    });

    it("app-layout/takes-components: adds no landmark around the Navbar and the Sidebar, which go in unchanged", () => {
      mount();
      for (const slot of ["header", "sidebar"]) {
        const part = root().querySelector(`[data-slot="${slot}"]`)!;
        expect(part.tagName).toBe("DIV");
        expect(part).not.toHaveAttribute("role");
        expect(part).not.toHaveAttribute("aria-label");
      }
      expect(screen.getAllByRole("banner")).toHaveLength(1);
      expect(screen.getByRole("banner")).toHaveClass("navbar");
      expect(screen.getByRole("navigation", { name: "Workspace" })).toHaveClass("sidebar");
      expect(screen.getByRole("link", { name: "Inbox" })).toHaveAttribute("aria-current", "page");
    });

    it("app-layout/named-twice: names the end panel when the app says so, and adds no name of its own", async () => {
      const label = ref<string | undefined>("Details");
      render({
        render: () =>
          h(AppLayout, { asideLabel: label.value }, { default: () => h("aside", { "aria-label": "Related" }), aside: () => "Notes" }),
      });
      expect(screen.getByRole("complementary", { name: "Details" })).toHaveTextContent("Notes");
      expect(screen.getByRole("complementary", { name: "Related" })).toBeInTheDocument();

      label.value = undefined;
      await nextTick();
      expect(root().querySelector('[data-slot="aside"]')).not.toHaveAttribute("aria-label");
    });
  });

  describe("the skip link", () => {
    it("app-layout/skip-link: is the first thing Tab reaches, and goes to the main", async () => {
      mount();
      await userEvent.tab();
      expect(skipLink()).toHaveFocus();
      expect(skipLink()).toHaveAttribute("href", `#${screen.getByRole("main").id}`);
      // Hidden with a clip, and never with `display` or `hidden`, which would take it from Tab.
      expect(skipLink()).toBeVisible();
      expect(styles).toMatch(/\[data-slot="skip-link"\]:not\(:focus, :active\) \{[^}]*clip-path: inset\(50%\);/);
    });

    it("app-layout/skip-link: takes its text from skipLabel", () => {
      mount({ skipLabel: "Zum Inhalt springen" });
      expect(screen.getByRole("link", { name: "Zum Inhalt springen" })).toBe(root().firstElementChild);
    });

    it("app-layout/skip-target: moves focus to the main, and the next Tab goes to its first control", async () => {
      const user = userEvent.setup();
      mount();
      const main = screen.getByRole("main");
      // With a tabindex from the start, a click on plain text would send the next Tab back here.
      expect(main).not.toHaveAttribute("tabindex");

      await user.tab();
      await user.keyboard("{Enter}");
      expect(main).toHaveFocus();
      expect(main).toHaveAttribute("tabindex", "-1");
      expect(main.scrollIntoView).toHaveBeenLastCalledWith({ block: "start" });
      // No `#` in the address, so Back never steps through a skip.
      expect(location.hash).toBe("");

      await user.tab();
      expect(screen.getByRole("link", { name: "First message" })).toHaveFocus();
      expect(main).not.toHaveAttribute("tabindex");
    });

    it("app-layout/skip-target: leaves a press with a modifier to the browser", async () => {
      const user = userEvent.setup();
      mount();
      await user.keyboard("{Control>}");
      await user.click(skipLink());
      await user.keyboard("{/Control}");
      expect(screen.getByRole("main")).not.toHaveAttribute("tabindex");
      expect(screen.getByRole("main")).not.toHaveFocus();
    });

    it("app-layout/skip-target: works again after focus has moved on", async () => {
      const user = userEvent.setup();
      mount();
      for (const _ of [1, 2]) {
        await user.click(skipLink());
        expect(screen.getByRole("main")).toHaveFocus();
        await user.tab();
        expect(screen.getByRole("main")).not.toHaveAttribute("tabindex");
      }
    });
  });

  describe("a click in the page", () => {
    it("app-layout/skip-target: takes focus off the main after a skip, so Tab goes on from the click", async () => {
      const user = userEvent.setup();
      mount();
      const main = screen.getByRole("main");
      await user.click(skipLink());
      expect(main).toHaveFocus();

      await user.click(screen.getByText("Three new messages."));
      expect(main).not.toHaveFocus();
      expect(main).not.toHaveAttribute("tabindex");
    });

    it("app-layout/skip-target: gives a main that scrolls no focus on a click, and keeps its place in the Tab order", async () => {
      const user = userEvent.setup();
      mount({ scroll: "content" });
      const main = screen.getByRole("main");

      await user.click(screen.getByText("Three new messages."));
      expect(main).not.toHaveFocus();
      await vi.waitFor(() => expect(main).toHaveAttribute("tabindex", "0"));

      // It had focus from the keyboard, and the click takes it away.
      main.focus();
      await user.click(screen.getByText("Three new messages."));
      expect(main).not.toHaveFocus();
      await vi.waitFor(() => expect(main).toHaveAttribute("tabindex", "0"));

      // A click on a control in it still gives that control focus.
      await user.click(screen.getByRole("link", { name: "First message" }));
      expect(screen.getByRole("link", { name: "First message" })).toHaveFocus();
    });
  });

  describe("what scrolls", () => {
    it("app-layout/page-scrolls: lets the page scroll unless the app asks for the content", () => {
      mount();
      expect(root()).toHaveAttribute("data-scroll", "page");
      expect(screen.getByRole("main")).not.toHaveAttribute("tabindex");
      // Only a frame that asked for it has a height of its own and a region that scrolls.
      expect(styles).toMatch(/\.app-layout \{[^}]*min-height: var\(--app-layout--height\);/);
      expect(styles).toMatch(/\.app-layout\[data-scroll="content"\] \{\s*height: var\(--app-layout--height\);/);
      for (const [selector] of styles.matchAll(/[^{}]+(?=\{[^{}]*overflow-y: auto;)/g)) {
        expect(selector).toMatch(/data-scroll="content"|data-slot="(sidebar|aside)"/);
      }
    });

    it("app-layout/scroller-focusable: gives a main that scrolls a place in the Tab order", async () => {
      const user = userEvent.setup();
      mount({ scroll: "content" });
      const main = screen.getByRole("main");
      expect(root()).toHaveAttribute("data-scroll", "content");
      expect(main).toHaveAttribute("tabindex", "0");

      // The skip link goes there too, and the main keeps its place afterwards.
      await user.tab();
      await user.keyboard("{Enter}");
      expect(main).toHaveFocus();
      await user.tab();
      expect(main).toHaveAttribute("tabindex", "0");

      // It scrolls, and so do the panels beside it, in a frame as tall as the screen.
      const region = inside(TALL).match(/\[data-scroll="content"\] > :is\(([^)]*)\) \{([^}]*)\}/)!;
      expect(region[1]).toBe('[data-slot="sidebar"], [data-slot="main"], [data-slot="aside"]');
      expect(region[2]).toMatch(/overflow-y: auto;/);
    });

    it("app-layout/focus-not-covered: keeps the side parts below a header that stays, and the header above a region that scrolls", () => {
      // The header's part stays only while the header in it says so, and the side parts start
      // under it, so none of the three is over another.
      expect(inside(TALL)).toMatch(
        /\[data-scroll="page"\] > \[data-slot="header"\]:has\(\[data-position="sticky"\]\) \{\s*position: sticky;/,
      );
      expect(inside(TALL)).toMatch(
        /:has\(> \[data-slot="header"\] \[data-position="sticky"\]\)\s*> :is\(\[data-slot="sidebar"\], \[data-slot="aside"\]\) \{\s*inset-block-start: calc\(env\(safe-area-inset-top, 0px\) \+ var\(--app-layout--header--height\)\);/,
      );
      // When the content scrolls, nothing is `sticky`: the header and the footer are outside the region.
      expect(styles).not.toMatch(/data-scroll="content"[^{]*\{[^}]*position: sticky/);
      mount({ scroll: "content" });
      expect(screen.getByRole("main")).not.toContainElement(screen.getByRole("banner"));
      expect(screen.getByRole("main")).not.toContainElement(screen.getByRole("contentinfo"));
    });

    it("app-layout/focus-not-covered: ends the page's footer between the side parts that stay", () => {
      // A side part that stays is as tall as the screen at the end of the page too, so a footer
      // across the bottom would be under it there.
      const wide = inside("width >= 48rem").match(/\.app-layout\[data-scroll="page"\] \{\s*grid-template-areas:([^;]+);/)![1]!;
      expect([...wide.matchAll(/"([a-z ]+)"/g)].map(([, row]) => row)).toEqual([
        "header header header",
        "sidebar main aside",
        "sidebar footer aside",
      ]);
      // Across the bottom it stays where nothing is beside it: in one column, and under a region that scrolls.
      expect(styles).toMatch(/"footer footer footer" auto\s*\/ auto minmax\(0, 1fr\) auto;/);
      expect(styles).not.toMatch(/data-scroll="content"\] \{[^}]*grid-template-areas/);
    });

    it("app-layout/focus-not-covered: puts the footer across the bottom of the frame when the app asks", () => {
      const frame = inside("width >= 48rem").match(
        /\.app-layout\[data-scroll="page"\]\[data-footer="frame"\] \{\s*grid-template-areas:([^;]+);/,
      )![1]!;
      expect([...frame.matchAll(/"([a-z ]+)"/g)].map(([, row]) => row)).toEqual([
        "header header header",
        "sidebar main aside",
        "footer footer footer",
      ]);
      // Only a page that scrolls, at 48rem and wider, has two places for it.
      expect(outside("width >= 48rem")).not.toMatch(/data-footer/);
      expect(styles).not.toMatch(/data-scroll="content"\]\[data-footer/);
    });

    it("app-layout/focus-not-covered: ends a side part above a footer across the bottom, where its row does", () => {
      // A part that stays would stay over the footer, so with `frame` no part does.
      for (const [selectors] of inside(TALL).matchAll(/[^{}]+(?=\{[^{}]*position: sticky;)/g)) {
        for (const selector of selectorsOf(selectors).filter((one) => one.includes('data-footer="frame"'))) {
          expect(selector).toMatch(/^\.app-layout:not\(\[data-footer="frame"\]\)|> :deep\(:only-child\)$/);
        }
      }
      expect(inside(TALL)).toMatch(
        /\[data-scroll="page"\]\[data-footer="frame"\] > :is\(\[data-slot="sidebar"\], \[data-slot="aside"\]\) \{\s*align-self: stretch;\s*\}/,
      );
      // The part with the default footer still stays, and starts at its row's start.
      expect(inside(TALL)).toMatch(
        /\.app-layout:not\(\[data-footer="frame"\]\)\[data-scroll="page"\] > :is\(\[data-slot="sidebar"\], \[data-slot="aside"\]\) \{\s*align-self: start;/,
      );
    });

    it("app-layout/focus-not-covered: lets only a side part with one element add nothing to its row, under a footer across the bottom", () => {
      // Its row is then as tall as the content, so a short page ends at the screen's end. A part
      // with two elements, or none, is as tall as what's in it, and the footer comes after it.
      const flat = [...styles.matchAll(/([^{}]+)\{[^{}]*[^-]height: 0;[^{}]*\}/g)].flatMap(([, selector]) => selectorsOf(selector!));
      expect(flat).toEqual([
        '.app-layout[data-scroll="page"][data-footer="frame"] > :is([data-slot="sidebar"], [data-slot="aside"]):has(> :only-child)',
      ]);
      const part = inside(TALL).match(/:has\(> :only-child\) \{([^}]*)\}/)![1]!;
      expect(part).toMatch(/min-height: 100%;/);
      // A column, so text beside the element takes its room first.
      expect(part).toMatch(/display: flex;\s*flex-direction: column;/);
    });

    it("app-layout/panel-in-reach: keeps the one element in a side part in view above a footer across the bottom, no taller than its room", () => {
      const one = String.raw`\[data-scroll="page"\]\[data-footer="frame"\]\s*> :is\(\[data-slot="sidebar"\], \[data-slot="aside"\]\)\s*> :deep\(:only-child\)`;
      const part = String.raw`\.app-layout:not\(\[data-footer="frame"\]\)\[data-scroll="page"\] > :is\([^)]*\)`;
      // It stays as the part does with the default footer: the two share their declarations.
      const stays = inside(TALL).match(new RegExp(String.raw`${one},\s*${part} \{([^}]*)\}`))![1]!;
      expect(stays).toMatch(/position: sticky;/);
      expect(stays).toMatch(/height: calc\(var\(--app-layout--height\) - /);
      expect(stays).toMatch(/overflow-y: auto;/);
      // Under a header that stays, it starts below it.
      expect(inside(TALL)).toMatch(
        /\[data-footer="frame"\]:has\(> \[data-slot="header"\] \[data-position="sticky"\]\)\s*> :is\([^)]*\)\s*> :deep\(:only-child\),/,
      );
      // And it shrinks to the room its part has, so it ends where the part does, at the footer.
      const shrinks = inside(TALL).match(new RegExp(String.raw`${one} \{([^}]*)\}`))![1]!;
      expect(shrinks).toMatch(/flex: 0 1 auto;/);
      expect(shrinks).toMatch(/min-height: 0;/);
      // Its padding is inside its height, so a panel with padding is no taller than the room.
      expect(shrinks).toMatch(/box-sizing: border-box;/);
    });

    it("app-layout/focus-not-covered: keeps the skip link over a header that stays", () => {
      const link = styles.match(/\.app-layout > \[data-slot="skip-link"\] \{([^}]*)\}/)![1]!;
      expect(link).toMatch(/z-index: calc\(var\(--app-layout--header--z-index\) \+ 1\);/);
    });

    it("app-layout/scroller-focusable: hides the ring only on a main that has focus from the skip link", () => {
      const [, selector] = styles.match(/(\.app-layout[^{}]*)\{\s*outline: none;\s*\}/)!;
      expect(selector!.trim()).toBe('.app-layout > [data-slot="main"][tabindex="-1"]');
      expect(styles.match(/outline: none;/g)).toHaveLength(1);
      // Forced colors mode draws both rings in the color it uses for focus.
      expect(inside("forced-colors: active")).toMatch(
        /\[data-slot="skip-link"\]:focus-visible,\s*\.app-layout > \[data-slot="main"\]:focus-visible \{\s*outline-color: Highlight;/,
      );
    });

    it("app-layout/panel-in-reach: makes a side part that stays as tall as the room under the header, and lets it scroll", () => {
      const stays = inside(TALL).match(/\[data-scroll="page"\] > :is\(\[data-slot="sidebar"\], \[data-slot="aside"\]\) \{([^}]*)\}/)![1]!;
      expect(stays).toMatch(/position: sticky;/);
      expect(stays).toMatch(/height: calc\(var\(--app-layout--height\) - /);
      expect(stays).toMatch(/overflow-y: auto;/);
      expect(inside(TALL)).toMatch(/height: calc\(\s*var\(--app-layout--height\) - var\(--app-layout--header--height\) - /);
      // A Sidebar is as tall as its part, and never as tall as the screen under a header.
      expect(styles).toMatch(/\[data-slot="sidebar"\] > :deep\(\*\) \{\s*--sidebar--height: 100%;/);
    });

    it("app-layout/short-screen: lets nothing stay, and gives the frame no fixed height, on a short screen", () => {
      expect(inside(TALL)).toMatch(/position: sticky/);
      const short = outside(TALL);
      expect(short).not.toMatch(/position: (sticky|fixed)/);
      expect(short).not.toMatch(/[^-]height: var\(--app-layout--height\)/);
      expect(short).not.toMatch(/overflow-y: auto/);
      // A Sidebar that sticks by itself has no room to: its part is only as tall as it is.
      expect(short).toMatch(/\[data-slot="sidebar"\] \{[^}]*align-self: start;/);
    });
  });

  describe("on a small screen", () => {
    it("app-layout/reflow: is one column under 48rem, with nothing wider than the screen", () => {
      const template = inside(SMALL).match(/\.app-layout \{\s*grid-template:([^;]+);/)![1]!;
      expect(template).toMatch(/\/ minmax\(0, 1fr\)$/);
      expect(areas(template)).toEqual(["header", "sidebar", "main", "aside", "footer"]);
      // The end panel gives up its width, and the main can get narrower than what's in it.
      expect(inside(SMALL)).toMatch(/\[data-slot="aside"\] \{\s*width: auto;/);
      // In a frame as tall as the screen, the end panel under the content takes 40% of it at most.
      expect(inside(SMALL)).toMatch(/grid-template-rows: auto auto minmax\(0, 1fr\) fit-content\(40%\) auto;/);
      expect(styles).toMatch(/\[data-slot="main"\] \{[^}]*min-width: 0;\s*overflow-wrap: break-word;/);
    });

    it("app-layout/end-panel-below: puts the end panel under the content, where the code has it", () => {
      mount();
      expect(parts().indexOf("aside")).toBe(parts().indexOf("main") + 1);
      const template = inside(SMALL).match(/\.app-layout \{\s*grid-template:([^;]+);/)![1]!;
      expect(areas(template).indexOf("aside")).toBe(areas(template).indexOf("main") + 1);
    });

    it("app-layout/safe-areas: pads each edge of the screen with its safe area", () => {
      const padding = styles.match(/\.app-layout \{[^}]*[^-]padding:([^;]+);/)![1]!;
      expect(padding.match(/safe-area-inset-(top|right|bottom|left)/g)).toEqual([
        "safe-area-inset-top",
        "safe-area-inset-right",
        "safe-area-inset-bottom",
        "safe-area-inset-left",
      ]);
      // What stays is clear of the top one too.
      expect(inside(TALL)).toMatch(/position: sticky;\s*inset-block-start: env\(safe-area-inset-top, 0px\);/);
    });
  });

  describe("order and direction", () => {
    it("app-layout/source-order: has the parts in the code in the order people see them", async () => {
      const user = userEvent.setup();
      mount();
      expect(parts()).toEqual(["skip-link", "header", "sidebar", "main", "aside", "footer"]);
      // The grid places each part where the code has it, and no style moves one.
      const template = styles.match(/\.app-layout \{[^}]*grid-template:([^;]+);/)![1]!;
      expect(areas(template)).toEqual(["header", "sidebar", "footer"]);
      expect(template).toMatch(/"sidebar main aside"/);
      expect(styles).not.toMatch(/\sorder:|reading-flow|reading-order|-reverse|dense/);

      const stops: Array<string | null | undefined> = [];
      for (let stop = 0; stop < 12 && document.activeElement !== screen.getByRole("link", { name: "Terms" }); stop++) {
        await user.tab();
        stops.push(document.activeElement?.closest("[data-slot]:is(.app-layout > *)")?.getAttribute("data-slot"));
      }
      expect([...new Set(stops)]).toEqual(["skip-link", "header", "sidebar", "main", "aside", "footer"]);
    });

    it("app-layout/mirrors: places everything with logical properties, so right-to-left mirrors it", () => {
      // The safe areas are the screen's own edges, so they stay physical.
      const logical = styles.replaceAll(/safe-area-inset-(left|right)/g, "");
      expect(logical).not.toMatch(/\b(left|right)\b/);
      expect(logical).toMatch(/border-inline-start:/);
      expect(logical).toMatch(/inset-inline-start:/);
    });
  });

  describe("on the server", () => {
    const html = (props?: AppLayoutProps) => renderToString(createSSRApp({ render: frame(props) }));

    it("app-layout/no-script: has every part in the server's markup, and a skip link that goes to the main", async () => {
      const container = document.createElement("div");
      container.innerHTML = await html();
      const link = container.querySelector<HTMLAnchorElement>('[data-slot="skip-link"]')!;
      expect([...container.querySelector(".app-layout")!.children].map((part) => part.getAttribute("data-slot"))).toEqual([
        "skip-link",
        "header",
        "sidebar",
        "main",
        "aside",
        "footer",
      ]);
      expect(link.getAttribute("href")).toMatch(/^#.+-main$/);
      // The browser's own jump moves where Tab starts from, with no tabindex to wait for.
      expect(container.querySelector(link.getAttribute("href")!)).toBe(container.querySelector("main"));
      expect(within(container).getByRole("link", { name: "Projects" })).toHaveAttribute("href", "/projects");
    });

    it("app-layout/first-paint: changes nothing in its own markup as the script loads", async () => {
      const container = document.createElement("div");
      document.body.append(container);
      container.innerHTML = await html({ scroll: "content" });
      const own = () => {
        const copy = container.querySelector(".app-layout")!.cloneNode(true) as HTMLElement;
        for (const part of copy.querySelectorAll(':scope > :is([data-slot="header"], [data-slot="sidebar"])')) {
          part.replaceChildren();
        }
        return copy.outerHTML;
      };
      const server = own();
      const app = createSSRApp({ render: frame({ scroll: "content" }) });
      app.mount(container);
      await nextTick();
      expect(own()).toBe(server);
      // The frame keeps no state and measures nothing, so it writes no style either.
      expect(container.querySelector(".app-layout")).not.toHaveAttribute("style");
      // The sidebar's column is as wide as the Sidebar the server drew, folded or not.
      expect(styles).toMatch(/"footer footer footer" auto\s*\/ auto minmax\(0, 1fr\) auto;/);
      expect(source).not.toMatch(/onMounted|ResizeObserver|localStorage|cookie|matchMedia/);
      app.unmount();
      container.remove();
    });

    it("app-layout/same-markup: renders the same markup for the same props, on the server too", async () => {
      expect(await html({ scroll: "content", asideLabel: "Details" })).toBe(await html({ scroll: "content", asideLabel: "Details" }));
      expect(await html()).toContain('data-scroll="page"');
    });
  });

  describe("for developers and agents", () => {
    it("app-layout/attributes: says what scrolls, names each part, and passes attributes to the root", () => {
      mount({ scroll: "content" }, { id: "app", class: "docs-frame", "data-testid": "frame" });
      expect(root()).toHaveAttribute("data-scroll", "content");
      expect(root()).toHaveAttribute("id", "app");
      expect(root()).toHaveClass("app-layout", "docs-frame");
      expect(screen.getByTestId("frame")).toBe(root());
      expect(parts()).toEqual(["skip-link", "header", "sidebar", "main", "aside", "footer"]);
    });

    it("app-layout/attributes: says where the footer goes, under the content unless the app asks for the frame", () => {
      const { unmount } = mount();
      expect(root()).toHaveAttribute("data-footer", "content");
      const markup = root().innerHTML;
      unmount();
      mount({ footerAnchor: "frame" });
      expect(root()).toHaveAttribute("data-footer", "frame");
      // The same parts in the same order, with no element added.
      expect(parts()).toEqual(["skip-link", "header", "sidebar", "main", "aside", "footer"]);
      expect(root().innerHTML.replaceAll(/v-\d+(-\d+)*|v:[a-z0-9]+|_r_\w+_/g, "")).toBe(markup.replaceAll(/v-\d+(-\d+)*|v:[a-z0-9]+|_r_\w+_/g, ""));
    });

    it("renders no part for a slot with nothing in it", async () => {
      const shown = ref(false);
      render({
        render: () => h(AppLayout, null, { aside: () => (shown.value ? "Notes" : undefined), default: () => "Page" }),
      });
      expect(parts()).toEqual(["skip-link", "main"]);
      shown.value = true;
      await nextTick();
      expect(parts()).toEqual(["skip-link", "main", "aside"]);
    });

    it("app-layout/contrast: gives the skip link's text 4.5:1 on its background, and both focus rings 3:1 on the page", () => {
      expect(styles).toMatch(/--app-layout--skip-link--background: var\(--color--neutral\);/);
      expect(styles).toMatch(/--app-layout--skip-link--color: var\(--color--neutral-contrast\);/);
      expect(styles).toMatch(/--app-layout--focus--color: var\(--color--focus\);/);
      const background = theme("--color--neutral");
      const text = theme("--color--neutral-contrast");
      const ring = theme("--color--focus");
      for (const mode of [0, 1]) {
        expect(contrast(text[mode]!, background[mode]!)).toBeGreaterThanOrEqual(4.5);
        // The link's ring is on the page, 2px outside it, and so is the ring on a main that scrolls.
        expect(contrast(ring[mode]!, PAGE[mode]!)).toBeGreaterThanOrEqual(3);
      }
    });

    it("warns about nothing on the way", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      const { unmount } = mount();
      await userEvent.click(skipLink());
      unmount();
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
    });
  });
});
