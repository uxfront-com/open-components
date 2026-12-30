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
