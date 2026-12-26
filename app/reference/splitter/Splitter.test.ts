import { readFileSync } from "node:fs";
import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MockInstance } from "vitest";
import { createSSRApp, h, nextTick, ref, watch } from "vue";
import { renderToString } from "vue/server-renderer";
import Splitter from "./Splitter.vue";
import type { SplitterCommit, SplitterProps } from "./Splitter.vue";
import { settle } from "./size";

// jsdom has no layout, so this stands in for it: a Splitter 1012px long, which leaves 1000px for the two
// panels beside a 12px handle. One percent is 10px.
const layout = { length: 1012, handle: 12 };

/** Read from the disk, since Vitest leaves an imported stylesheet empty. */
const styles = readFileSync("app/reference/splitter/splitter.css", "utf8");

/** Puts the stylesheet in the page. `narrow` stands for a Splitter under 30rem wide, since jsdom measures no container. */
function addStyles({ narrow = false } = {}) {
  const sheet = document.createElement("style");
  document.head.append(sheet);
  sheet.dataset["test"] = "";
  sheet.textContent = styles;
  const layer = [...sheet.sheet!.cssRules].find((rule) => "cssRules" in rule) as CSSGroupingRule;
  const container = [...layer.cssRules].find((rule) => rule.cssText.startsWith("@container")) as CSSContainerRule;
  expect(container.conditionText).toBe("(width < 30rem)");
  if (narrow) {
    const inside = document.createElement("style");
    document.head.append(inside);
    inside.dataset["test"] = "";
    inside.textContent = `@layer components { ${[...container.cssRules].map((rule) => rule.cssText).join("\n")} }`;
  }
}

let warn: MockInstance<typeof console.warn>;
let captured: Array<number> = [];

beforeEach(() => {
  Object.assign(layout, { length: 1012, handle: 12 });
  captured = [];
  Element.prototype.setPointerCapture = (id) => {
    captured.push(id);
  };
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const length = this.getAttribute("data-slot") === "handle" ? layout.handle : layout.length;
    return new DOMRect(0, 0, length, length);
  });
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  document.head.querySelectorAll("[data-test]").forEach((el) => el.remove());
  document.documentElement.removeAttribute("dir");
  document.body.innerHTML = "";
});

type Props = Partial<SplitterProps> & Record<string, unknown>;
const panels = {
  start: () => h("a", { href: "#readme" }, "readme.md"),
  end: () => h("p", "The text of the file"),
};
const splitter = (props: Props = {}, slots: Record<string, unknown> = panels) => h(Splitter, { label: "File list width", ...props }, slots);

/** Mounts one with its value, its fold and its commits in the app. `cap` is an app that allows no more than that. */
async function mount({ value: start = 40, folded: away = false, cap, ...props }: Props & { cap?: number } = {}, slots: Record<string, unknown> = panels) {
  const value = ref(start as number);
  const folded = ref(away as boolean);
  const commits: Array<SplitterCommit> = [];
  watch(value, (next) => {
    if (cap !== undefined && next > cap) {
      value.value = cap;
    }
  });
  const result = render({
    render: () =>
      splitter(
        {
          value: value.value,
          "onUpdate:value": (next: number) => (value.value = next),
          folded: folded.value,
          "onUpdate:folded": (next: boolean) => (folded.value = next),
          onCommit: (size: SplitterCommit) => commits.push(size),
          ...props,
        },
        slots,
      ),
  });
  await nextTick();
  return { ...result, value, folded, commits };
}

const root = () => document.querySelector<HTMLElement>(".splitter")!;
const part = (slot: string, from: Element = root()) => from.querySelector<HTMLElement>(`:scope > [data-slot="panels"] > [data-slot="${slot}"]`)!;
const handle = (from?: Element) => part("handle", from);
const slider = (name = "File list width") => screen.getByRole<HTMLInputElement>("slider", { name });
const grip = (from?: Element) => handle(from).querySelector<HTMLElement>('[data-slot="grip"]')!;
const button = (name: string) => screen.getByRole("button", { name });
const buttons = () => screen.queryAllByRole("button").map((el) => el.getAttribute("aria-label"));
/** What the panels get, from the two variables. */
const share = (el = root()) => ["--splitter--start", "--splitter--end"].map((name) => Number(el.style.getPropertyValue(name)));

/** Long enough for a change, the app's answer and a commit. */
async function settled() {
  for (let i = 0; i < 4; i += 1) {
    await nextTick();
  }
}
/** Presses a key on the handle, and says whether the Splitter kept it from the browser. */
async function key(name: string, init: KeyboardEventInit = {}, el: Element = slider()) {
  const kept = !el.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true, ...init }));
  await settled();
  return kept;
}
interface At {
  x?: number;
  y?: number;
  id?: number;
  button?: number;
}
const pointer = (type: "Down" | "Move" | "Up" | "Cancel", { x = 0, y = 0, id = 1, button: which = 0 }: At = {}, el: Element = grip()) =>
  fireEvent[`pointer${type}`](el, { clientX: x, clientY: y, pointerId: id, button: which });
/** Presses the handle and lets go, without moving. */
async function press(el?: Element) {
  await pointer("Down", {}, el);
  await pointer("Up", {}, el);
}
/** Drags the handle through each place, in pixels from where it was, and doesn't let go. */
async function dragTo(...places: Array<number>) {
  await pointer("Down");
  for (const x of places) {
    await pointer("Move", { x });
  }
  await settled();
}

describe("Splitter", () => {
  describe("what agents and screen readers find", () => {
    it("splitter/native-range: has a native range as its handle, with its limits, and no separator", async () => {
      await mount();
      expect(slider().tagName).toBe("INPUT");
      expect(slider()).toHaveAttribute("type", "range");
      expect(slider()).toHaveAttribute("aria-orientation", "horizontal");
      expect([slider().min, slider().max, slider().value]).toEqual(["20", "80", "40"]);
      expect(screen.queryByRole("separator")).toBeNull();
    });

    it("splitter/name: names the handle for what it sizes, so two on a page have two names", () => {
      render({ render: () => [splitter(), splitter({ label: "Terminal height", orientation: "vertical" })] });
      return nextTick(() => {
        expect(screen.getAllByRole("slider").map((el) => el.getAttribute("aria-label"))).toEqual(["File list width", "Terminal height"]);
        expect(slider("Terminal height")).toHaveAttribute("aria-orientation", "vertical");
      });
    });

    it("splitter/value-text: says the size as a percentage, after a key, a drag and the app's own change", async () => {
      const { value } = await mount({ foldable: "start" });
      const said = () => slider().getAttribute("aria-valuetext");
      expect(said()).toBe("40%");
      await key("ArrowRight");
      expect(said()).toBe("45%");
      await dragTo(-123);
      expect([said(), slider().value]).toEqual(["33%", "33"]);
      await pointer("Up");
      value.value = 60;
      await settled();
      expect([said(), slider().value]).toEqual(["60%", "60"]);
    });

    it("splitter/value-text: says that it's folded, and holds a value inside its limits then too", async () => {
      const { unmount } = await mount({ foldable: "start", folded: true });
      expect(slider()).toHaveAttribute("aria-valuetext", "Folded");
      expect([slider().min, slider().value]).toEqual(["0", "0"]);
      unmount();
      await mount({ foldable: "end", folded: true });
      expect([slider().max, slider().value]).toEqual(["100", "100"]);
    });

    it("splitter/button-names: names each button for what it does, and to what", async () => {
      await mount();
      await press();
      expect(buttons()).toEqual(["Decrease File list width", "Increase File list width"]);
      for (const el of screen.getAllByRole("button")) {
        expect(el.tagName).toBe("BUTTON");
        expect(el).toHaveAttribute("type", "button");
      }
    });

    it("splitter/buttons-not-stops: keeps the buttons out of the tab order, and says which can't go further", async () => {
      await mount({ value: 75 });
      await press();
      expect(button("Decrease File list width")).toHaveAttribute("tabindex", "-1");
      expect(button("Increase File list width")).toHaveAttribute("tabindex", "-1");
      expect(button("Increase File list width")).not.toHaveAttribute("aria-disabled");
      await fireEvent.click(button("Increase File list width"), { detail: 1 });
      await settled();
      expect(button("Increase File list width")).toHaveAttribute("aria-disabled", "true");
      expect(button("Decrease File list width")).not.toHaveAttribute("aria-disabled");
    });

    it.each([
      ["start", "Decrease File list width", "Increase File list width"],
      ["end", "Increase File list width", "Decrease File list width"],
    ] as const)("splitter/buttons-not-stops: at a limit, a button that folds the %s panel still works", async (foldable, folds, opens) => {
      await mount({ foldable, value: foldable === "start" ? 20 : 80 });
      await press();
      expect(button(folds)).not.toHaveAttribute("aria-disabled");
      await fireEvent.click(button(folds), { detail: 1 });
      await settled();
      expect(root()).toHaveAttribute("data-folded", foldable);
      expect(button(folds)).toHaveAttribute("aria-disabled", "true");
      expect(button(opens)).not.toHaveAttribute("aria-disabled");
    });

    it("splitter/assistive-steps: takes a change of the input itself as one step that way", async () => {
      const { commits } = await mount();
      // WebKit moves it by its own step of 1.
      await fireEvent.update(slider(), "41");
      await settled();
      expect([share()[0], slider().value]).toEqual([45, "45"]);
      await fireEvent.update(slider(), "44");
      await settled();
      expect([share()[0], slider().value]).toEqual([40, "40"]);
      // One that goes further than a step goes there.
      await fireEvent.update(slider(), "62");
      await settled();
      expect(share()[0]).toBe(62);
      expect(commits.map(({ value }) => value)).toEqual([45, 40, 62]);
    });

    it("splitter/assistive-steps: folds the panel past its limit, and brings it back", async () => {
      await mount({ foldable: "start", value: 20 });
      await fireEvent.update(slider(), "19");
      await settled();
      expect([root().dataset["folded"], slider().value]).toEqual(["start", "0"]);
      await fireEvent.update(slider(), "1");
      await settled();
      expect([root().dataset["folded"], slider().value]).toEqual([undefined, "20"]);
    });

    it("splitter/deterministic-dom: renders the same markup from the same props, with a data-slot on each part", async () => {
      const own = (html: string) => html.replaceAll(/<!--.*?-->/g, "");
      const [one, other] = await Promise.all([1, 2].map(() => renderToString(createSSRApp({ render: () => splitter() }))));
      expect(one).toBe(other);
      const first = await mount();
      await press();
      const html = own(first.container.innerHTML);
      expect([...root().querySelectorAll("[data-slot]")].map((el) => el.getAttribute("data-slot"))).toEqual([
        "panels",
        "start",
        "handle",
        "control",
        "grip",
        "decrease",
        "increase",
        "end",
      ]);
      first.unmount();
      const second = await mount();
      await press();
      expect(own(second.container.innerHTML)).toBe(html);
      expect(html).not.toMatch(/\bid=/);
    });
  });

  describe("the keyboard", () => {
    const KEYS = ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"];

    it("splitter/keyboard: steps with the arrows, takes four with Page Up and Page Down, and goes to the limits", async () => {
      const { value } = await mount();
      const seen: Array<number> = [];
      for (const name of KEYS) {
        value.value = 45;
        await settled();
        expect(await key(name)).toBe(true);
        seen.push(value.value);
      }
      expect(seen).toEqual([50, 40, 50, 40, 65, 25, 20, 80]);
    });

    it("splitter/keyboard: takes its step from the app, and leaves the other keys alone", async () => {
      const { value } = await mount({ step: 2.5 });
      await key("ArrowRight");
      expect(value.value).toBe(42.5);
      for (const name of ["Tab", " ", "a", "Escape"]) {
        expect(await key(name)).toBe(false);
      }
      expect(value.value).toBe(42.5);
    });

    it.each([0, -5])("splitter/keyboard: takes a step of %d as 1, as a native input does", async (step) => {
      const { value } = await mount({ step });
      await key("ArrowRight");
      expect(value.value).toBe(41);
      await press();
      await fireEvent.click(button("Decrease File list width"), { detail: 1 });
      await settled();
      expect(value.value).toBe(40);
    });

    it.each<[string, Props, Array<number>]>([
      ["side by side, right to left", { dir: "rtl" }, [40, 50, 50, 40, 65, 25, 20, 80]],
      ["vertical", { orientation: "vertical" }, [50, 40, 40, 50, 25, 65, 20, 80]],
      ["vertical, right to left", { orientation: "vertical", dir: "rtl" }, [40, 50, 40, 50, 25, 65, 20, 80]],
    ])("splitter/follows-arrow: moves the handle where the arrow points: %s", async (_, props, expected) => {
      const { value } = await mount(props);
      const seen: Array<number> = [];
      for (const name of KEYS) {
        value.value = 45;
        await settled();
        await key(name);
        seen.push(value.value);
      }
      expect(seen).toEqual(expected);
    });

    it("splitter/modifier-keys: leaves a key with a modifier to the browser", async () => {
      const { value } = await mount({ foldable: "start" });
      for (const modifier of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) {
        expect(await key("ArrowLeft", { [modifier]: true })).toBe(false);
        await key("Enter", { [modifier]: true });
      }
      expect(value.value).toBe(40);
      expect(root()).not.toHaveAttribute("data-folded");
    });

    it("splitter/no-submit: keeps Enter from sending a form, with a modifier and with nothing to fold too", async () => {
      await mount();
      expect(await key("Enter")).toBe(true);
      expect(await key("Enter", { ctrlKey: true })).toBe(true);
      expect(await key("Enter", { repeat: true })).toBe(true);
      expect(share()).toEqual([40, 60]);
    });

    it("splitter/keeps-focus: keeps focus on the handle through a key, a drag and a press on a button", async () => {
      const user = userEvent.setup();
      const { value } = await mount();
      await user.tab();
      await user.tab();
      expect(slider()).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(slider()).toHaveFocus();
      slider().blur();
      await user.click(grip());
      expect(slider()).toHaveFocus();
      await user.click(button("Increase File list width"));
      await settled();
      expect(value.value).toBe(50);
      expect(slider()).toHaveFocus();
      slider().blur();
      await dragTo(50);
      await pointer("Up");
      expect(slider()).toHaveFocus();
    });

    it("splitter/limits: never goes past min or max, by key, by drag or from the app", async () => {
      const { value } = await mount({ min: 30, max: 62 });
      await key("PageDown");
      expect(value.value).toBe(30);
      await key("ArrowLeft");
      expect(value.value).toBe(30);
      for (let i = 0; i < 9; i += 1) {
        await key("ArrowRight");
      }
      expect(value.value).toBe(62);
      await dragTo(900);
      expect(share()).toEqual([62, 38]);
      await pointer("Move", { x: -900 });
      await pointer("Up");
      await settled();
      expect(share()).toEqual([30, 70]);
      value.value = 95;
      await settled();
      expect([share(), slider().value]).toEqual([[62, 38], "62"]);
    });

    it("splitter/limits: copes with limits that cross, that leave the scale and that change", async () => {
      expect(settle(Number.NaN, { min: 20, max: 80 })).toBe(50);
      const limits = ref({ min: 70, max: 30 });
      render({ render: () => splitter({ value: 40, ...limits.value }) });
      await settled();
      expect(share()).toEqual([70, 30]);
      limits.value = { min: -50, max: 150 };
      await settled();
      expect([slider().min, slider().max, slider().value]).toEqual(["0", "100", "40"]);
      limits.value = { min: 45, max: 50 };
      await settled();
      expect([slider().min, slider().max, slider().value]).toEqual(["45", "50", "45"]);
    });
  });

  describe("dragging", () => {
    it("splitter/drag: follows the pointer, whatever it is", async () => {
      await mount();
      await dragTo(20, 105);
      expect(share()).toEqual([50.5, 49.5]);
      expect(slider()).toHaveValue("51");
      await pointer("Move", { x: -50 });
      await settled();
      expect(share()).toEqual([35, 65]);
    });

    it("splitter/drag: follows it down on a vertical one, and to the left where the page reads right to left", async () => {
      const { unmount } = await mount({ orientation: "vertical" });
      await pointer("Down");
      await pointer("Move", { x: 300, y: 100 });
      await settled();
      expect(share()).toEqual([50, 50]);
      unmount();
      await mount({ dir: "rtl" });
      await dragTo(-100);
      expect(share()).toEqual([50, 50]);
    });

    it("splitter/drag: takes the main button alone, and copes with no room", async () => {
      await mount();
      await pointer("Down", { button: 2 });
      await pointer("Move", { x: 100 });
      expect(captured).toEqual([]);
      layout.length = 12;
      await dragTo(100);
      await pointer("Up");
      await settled();
      expect(share()).toEqual([40, 60]);
    });

    it("splitter/drag-keeps-going: captures the pointer, so a frame or the page around it can't take it", async () => {
      const { value } = await mount();
      await dragTo(100);
      expect(captured).toEqual([1]);
      await pointer("Up");
      await pointer("Move", { x: 200 });
      await settled();
      expect(value.value).toBe(50);
    });

    it("splitter/drag-keeps-going: ends when the browser takes the pointer away", async () => {
      const { value, commits } = await mount();
      await dragTo(100);
      await pointer("Cancel");
      await pointer("Move", { x: 200 });
      await settled();
      expect([value.value, commits.length, buttons()]).toEqual([50, 1, []]);

      await dragTo(100);
      await fireEvent.lostPointerCapture(handle(), { pointerId: 1 });
      await pointer("Move", { x: 200 });
      await settled();
      expect([value.value, commits.length]).toEqual([60, 2]);
    });

    it("splitter/drag-keeps-going: ignores a second finger", async () => {
      const { value, commits } = await mount();
      await dragTo(100);
      await pointer("Down", { x: 500, id: 2 });
      await pointer("Move", { x: 700, id: 2 });
      await pointer("Up", { x: 700, id: 2 });
      await settled();
      expect([value.value, commits]).toEqual([50, []]);
      await pointer("Move", { x: 150 });
      await pointer("Up", { x: 150 });
      await settled();
      expect(commits).toEqual([{ value: 55, folded: false }]);
    });

    it("splitter/press-is-not-a-drag: resizes nothing for a press, or for a wobble of a few pixels", async () => {
      const { commits } = await mount({ value: 41.37 });
      await pointer("Down");
      await pointer("Move", { x: 3 });
      await pointer("Move", { x: -3 });
      await pointer("Up", { x: -3 });
      await settled();
      expect(share()).toEqual([41.37, 58.63]);
      expect(commits).toEqual([]);
      expect(buttons()).toHaveLength(2);
    });
  });

  describe("single presses", () => {
    it("splitter/press-steps: shows two buttons after a press, and each press on one is a step", async () => {
      const user = userEvent.setup();
      const { value } = await mount();
      expect(buttons()).toEqual([]);
      await user.click(grip());
      await user.click(button("Increase File list width"));
      await settled();
      expect(value.value).toBe(45);
      await user.click(button("Decrease File list width"));
      await user.click(button("Decrease File list width"));
      await settled();
      expect(value.value).toBe(35);
      for (let i = 0; i < 12; i += 1) {
        await fireEvent.click(button("Decrease File list width"), { detail: 1 });
        await settled();
      }
      expect(value.value).toBe(20);
    });

    it("splitter/press-steps: shows them for a click with no pointer, like a voice command's", async () => {
      await mount();
      slider().click();
      await settled();
      expect(buttons()).toHaveLength(2);
      expect(slider()).toHaveFocus();
    });

    it("splitter/buttons-leave: hides them on Escape, once focus leaves and as a drag starts", async () => {
      await mount();
      await press();
      expect(await key("Escape")).toBe(true);
      expect(buttons()).toEqual([]);
      // The next one is for what's around the Splitter, like a Dialog.
      expect(await key("Escape")).toBe(false);

      await press();
      await key("ArrowRight");
      expect(buttons()).toHaveLength(2);
      screen.getByRole("link").focus();
      await settled();
      expect(buttons()).toEqual([]);

      await press();
      await dragTo(30);
      expect(buttons()).toEqual([]);
    });
  });

  describe("folding", () => {
    it("splitter/folds: folds with Enter, with a step past the limit and with a drag past half of it", async () => {
      const { folded, commits } = await mount({ foldable: "start", value: 25 });
      await key("Enter");
      expect([folded.value, root().dataset["folded"]]).toEqual([true, "start"]);
      await key("Enter");
      expect(folded.value).toBe(false);

      await key("ArrowLeft");
      expect([folded.value, share()[0]]).toEqual([false, 20]);
      await key("ArrowLeft");
      expect(folded.value).toBe(true);
      await key("Enter");

      // From 20%, so 90px leaves 11%, and 110px leaves 9%.
      await dragTo(-90);
      expect([folded.value, share()[0]]).toEqual([false, 20]);
      await pointer("Move", { x: -110 });
      await settled();
      expect(folded.value).toBe(true);
      // Back in the same drag.
      await pointer("Move", { x: -90 });
      await settled();
      expect(folded.value).toBe(false);
      await pointer("Move", { x: -300 });
      await pointer("Up");
      await settled();
      expect(commits.at(-1)).toEqual({ value: 20, folded: true });
    });

    it("splitter/folds: folds the end panel the other way", async () => {
      const { folded } = await mount({ foldable: "end", value: 80 });
      await key("ArrowLeft");
      await key("ArrowRight");
      expect(folded.value).toBe(false);
      await key("ArrowRight");
      expect([folded.value, root().dataset["folded"]]).toEqual([true, "end"]);
      await key("Enter");
      await dragTo(90);
      expect(folded.value).toBe(false);
      await pointer("Move", { x: 110 });
      await settled();
      expect(folded.value).toBe(true);
    });

    it("splitter/folds: folds nothing when foldable names no panel", async () => {
      const { folded } = await mount({ value: 20 });
      await key("Enter");
      await key("ArrowLeft");
      await dragTo(-300);
      await pointer("Up");
      await settled();
      expect([folded.value, share()]).toEqual([false, [20, 80]]);
      folded.value = true;
      await settled();
      expect(root()).not.toHaveAttribute("data-folded");
    });

    it("splitter/held-key-stops: stops at the limit while a key is held down", async () => {
      const { folded } = await mount({ foldable: "start", value: 30 });
      await key("ArrowLeft");
      for (let i = 0; i < 5; i += 1) {
        await key("ArrowLeft", { repeat: true });
      }
      expect([folded.value, share()[0]]).toEqual([false, 20]);
      await key("Enter", { repeat: true });
      expect(folded.value).toBe(false);
      await key("ArrowLeft");
      expect(folded.value).toBe(true);
    });

    it.each([
      ["start", "ArrowRight", "Increase File list width", 300],
      ["end", "ArrowLeft", "Decrease File list width", -300],
    ] as const)("splitter/way-back: brings the %s panel back at its earlier size, by key, by press and by the app", async (foldable, opens, name, drag) => {
      const { folded, commits } = await mount({ foldable, value: 41.5 });
      for (const back of ["Enter", opens]) {
        await key("Enter");
        expect(folded.value).toBe(true);
        expect(slider()).toBeInTheDocument();
        await key(back);
        expect([folded.value, share()]).toEqual([false, [41.5, 58.5]]);
      }
      await key("Enter");
      await press();
      await fireEvent.click(button(name), { detail: 1 });
      await settled();
      expect([folded.value, share()]).toEqual([false, [41.5, 58.5]]);
      folded.value = true;
      await settled();
      folded.value = false;
      await settled();
      expect(share()).toEqual([41.5, 58.5]);
      expect(commits).toHaveLength(6);

      // A drag brings it back at the size people drag it to, from the edge.
      await key("Enter");
      await dragTo(drag);
      expect([folded.value, share()[0]]).toEqual([false, foldable === "start" ? 30 : 70]);
    });

    it("splitter/way-back: keeps the size from before a drag that folds", async () => {
      const { folded } = await mount({ foldable: "start" });
      await dragTo(-100, -200, -390);
      await pointer("Up");
      await settled();
      expect(folded.value).toBe(true);
      await key("Enter");
      expect(share()).toEqual([40, 60]);
    });

    it("splitter/folded-focus: takes the panel out of the page, and moves focus that was in it to the handle", async () => {
      addStyles();
      const { folded } = await mount({ foldable: "start" });
      const link = screen.getByRole("link");
      link.focus();
      folded.value = true;
      await settled();
      expect(slider()).toHaveFocus();
      expect(link).not.toBeVisible();
      expect(screen.queryByRole("link")).toBeNull();
      expect(slider()).toBeInTheDocument();
      expect(part("end")).toBeVisible();
    });

    it("splitter/folded-focus: leaves focus alone when it's anywhere else", async () => {
      const { folded } = await mount({ foldable: "end" });
      const link = screen.getByRole("link");
      link.focus();
      folded.value = true;
      await settled();
      expect(link).toHaveFocus();
    });
  });

  describe("the layout", () => {
    /** A length the stylesheet works out, in pixels, for a Splitter of this length with its handle at this place. */
    function measure(name: string, given: Record<string, number>): number {
      const from = given[name];
      if (from !== undefined) {
        return from;
      }
      const written = styles.match(new RegExp(`${name}:([^;]+);`))![1]!;
      const sum = written
        .replaceAll("calc", "")
        .replaceAll(/([\d.]+)rem/g, (_, rem: string) => String(Number(rem) * 16))
        .replaceAll(/var\((--[\w-]+)\)/g, (_, other: string) => `(${measure(other, given)})`);
      expect(sum).toMatch(/^[\d\s.,()+*/-]*(clamp[\d\s.,()+*/-]*)?$/);
      const clamp = (low: number, middle: number, high: number) => Math.max(low, Math.min(middle, high));
      return new Function("clamp", `return ${sum}`)(clamp) as number;
    }

    it.each([24, 44])("splitter/stays-inside: keeps the grip and both buttons inside, at any size and folded, at %ipx each", (size) => {
      for (const length of [100, 320, 1000]) {
        for (const place of [0, 1, 20, 50, 80, 99, 100]) {
          const given = { "--splitter--length": length, "--splitter--place": place, "--splitter--grip--size": size };
          const before = measure("--splitter--before", given);
          const at = before + measure("--splitter--grip--start", given);
          const pair = before + measure("--splitter--button--start", given);
          for (const [start, wide] of [
            [at, size],
            [pair, 2 * size],
          ] as const) {
            expect(start).toBeGreaterThanOrEqual(0);
            expect(start + wide).toBeLessThanOrEqual(length + 1e-9);
          }
          if (place === 50) {
            expect(at + size / 2).toBeCloseTo(length / 2);
            expect(pair + size).toBeCloseTo(length / 2);
          }
        }
      }
    });

    it("splitter/stays-inside: goes by the edge a folded panel leaves the handle at", async () => {
      addStyles();
      const { folded } = await mount({ foldable: "start" });
      const place = () => getComputedStyle(root()).getPropertyValue("--splitter--place");
      expect(place()).toBe("40");
      folded.value = true;
      await settled();
      expect(place()).toBe("0");
      render({ render: () => splitter({ label: "Other", foldable: "end", folded: true }) });
      expect(getComputedStyle(document.querySelector('[data-folded="end"]')!).getPropertyValue("--splitter--place")).toBe("100");
    });

    it("splitter/target-size: rounds only what's drawn, since a round corner takes no press", () => {
      const rounded = [...styles.matchAll(/([^{};]+)\{[^{}]*border-radius:/g)].map(([, selector]) => selector!.trim().split(" > ").at(-1));
      expect(rounded).toEqual(['[data-slot="grip"]::before', '[data-slot="grip"]::after', "button::before"]);
    });

    it("splitter/panels-scroll: scrolls what doesn't fit in its own panel", async () => {
      addStyles();
      await mount();
      for (const slot of ["start", "end"]) {
        expect(getComputedStyle(part(slot)).overflow).toBe("auto");
      }
    });

    it("splitter/stacks: shows both panels, one under the other, when it's narrow, and a folded one too", async () => {
      addStyles({ narrow: true });
      const { folded } = await mount({ foldable: "start" });
      const link = screen.getByRole("link");
      link.focus();
      folded.value = true;
      await settled();
      expect(getComputedStyle(root().querySelector('[data-slot="panels"]')!).flexDirection).toBe("column");
      expect(part("start")).toBeVisible();
      expect(part("end")).toBeVisible();
    });

    it("splitter/stacks: leaves a vertical one as it is, folded too", async () => {
      addStyles({ narrow: true });
      await mount({ foldable: "start", folded: true, orientation: "vertical" });
      expect(part("start")).not.toBeVisible();
      expect(handle()).toBeVisible();
    });

    it("splitter/no-handle-when-stacked: takes the handle out of the page and out of the tab order", async () => {
      addStyles({ narrow: true });
      await mount();
      expect(handle()).not.toBeVisible();
      expect(screen.queryByRole("slider")).toBeNull();
    });

    it("splitter/no-motion: moves at once, with no transition and no animation", () => {
      expect(styles).not.toMatch(/transition|animation|@keyframes/);
    });

    it("splitter/two-variables: lays the panels out from two variables on the root, and nothing else", async () => {
      const { value } = await mount();
      value.value = 33.33;
      await settled();
      expect(root().getAttribute("style")).toBe("--splitter--start: 33.33; --splitter--end: 66.67;");
      expect(root().querySelector("[style]")).toBeNull();
    });
  });

  describe("one inside another", () => {
    const nested = () =>
      mount(
        { label: "Message list width" },
        { start: () => "Messages", end: () => splitter({ label: "Message height", orientation: "vertical", foldable: "start" }) },
      );

    it("splitter/nested: moves one handle with a key, a press and a drag, and keeps the inner one's share", async () => {
      const { value, commits } = await nested();
      const inner = document.querySelector<HTMLElement>(".splitter .splitter")!;
      await key("ArrowDown", {}, slider("Message height"));
      expect([share(), share(inner)]).toEqual([
        [40, 60],
        [55, 45],
      ]);
      await press(grip(inner));
      expect(buttons()).toEqual(["Decrease Message height", "Increase Message height"]);
      await fireEvent.click(button("Increase Message height"), { detail: 1 });
      await pointer("Down", {}, grip(inner));
      await pointer("Move", { y: 100 }, grip(inner));
      await pointer("Up", { y: 100 }, grip(inner));
      await key("Enter", {}, slider("Message height"));
      expect([share(), share(inner)]).toEqual([
        [40, 60],
        [70, 30],
      ]);
      expect(root()).not.toHaveAttribute("data-folded");
      expect(inner).toHaveAttribute("data-folded", "start");
      expect(commits).toEqual([]);

      await key("ArrowRight", {}, slider("Message list width"));
      expect([value.value, share(inner)]).toEqual([45, [70, 30]]);
      expect(inner).toHaveAttribute("data-folded", "start");
    });
  });

  describe("before the script", () => {
    const own = (html: string) => html.replaceAll(/<!--.*?-->/g, "");

    it("splitter/before-script: sends both panels at their size, and a handle with nothing in it", async () => {
      addStyles();
      document.body.innerHTML = await renderToString(createSSRApp({ render: () => splitter({ value: 35 }) }));
      expect(share()).toEqual([35, 65]);
      expect(part("start")).toBeVisible();
      expect(part("end")).toBeVisible();
      expect(handle().children).toHaveLength(0);
      expect(screen.queryByRole("slider")).toBeNull();
    });

    it("splitter/first-paint: hydrates with no mismatch, and changes no size once the script runs", async () => {
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      const props = { value: 35, foldable: "end", folded: true } as const;
      const page = () => createSSRApp({ render: () => splitter(props) });
      const host = document.createElement("div");
      document.body.append(host);
      host.innerHTML = await renderToString(page());
      const attributes = () => [...root().attributes].map(({ name, value }) => `${name}=${value}`);
      const before = attributes();
      const served = root();
      const panel = own(part("start").innerHTML);
      expect(share()).toEqual([35, 65]);
      const app = page();
      app.mount(host);
      await settled();
      expect(root()).toBe(served);
      expect(attributes()).toEqual(before);
      expect(own(part("start").innerHTML)).toBe(panel);
      expect(slider()).toBeInTheDocument();
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
      app.unmount();
    });
  });

  describe("what the app controls", () => {
    it("splitter/controllable: works with nothing bound, and starts at 50", async () => {
      render({ render: () => splitter({ foldable: "start" }) });
      await settled();
      expect(share()).toEqual([50, 50]);
      await key("ArrowRight");
      expect(share()).toEqual([55, 45]);
      await key("Enter");
      expect(root()).toHaveAttribute("data-folded", "start");
    });

    it("splitter/controllable: goes where the app says, and lets it cap a change", async () => {
      const { value, commits } = await mount({ cap: 50 });
      await key("End");
      expect([value.value, share()[0], slider().value]).toEqual([50, 50, "50"]);
      expect(commits).toEqual([{ value: 50, folded: false }]);
      await key("ArrowRight");
      expect([share()[0], slider().value]).toEqual([50, "50"]);
      expect(commits).toHaveLength(1);
    });

    it("splitter/controllable: goes back when the app refuses, from a screen reader's own change too", async () => {
      const onCommit = vi.fn();
      render({ render: () => splitter({ value: 40, "onUpdate:value": () => {}, folded: false, "onUpdate:folded": () => {}, foldable: "start", onCommit }) });
      await settled();
      // First, since a key would make Vue draw the input again.
      await fireEvent.update(slider(), "41");
      await settled();
      expect([share()[0], slider().value]).toEqual([40, "40"]);
      await key("ArrowRight");
      await key("Enter");
      expect([share()[0], slider().value]).toEqual([40, "40"]);
      expect(root()).not.toHaveAttribute("data-folded");
      expect(onCommit).not.toHaveBeenCalled();
    });

    it("splitter/commits-once: reports each drag, press and key once, and says nothing for the rest", async () => {
      const { value, folded, commits } = await mount({ foldable: "start" });
      await dragTo(20, 40, 60, 100);
      expect(commits).toEqual([]);
      await pointer("Up");
      await fireEvent.lostPointerCapture(handle(), { pointerId: 1 });
      await settled();
      expect(commits).toEqual([{ value: 50, folded: false }]);

      await key("ArrowRight");
      await press();
      await fireEvent.click(button("Decrease File list width"), { detail: 1 });
      await settled();
      await key("Enter");
      expect(commits.slice(1)).toEqual([
        { value: 55, folded: false },
        { value: 50, folded: false },
        { value: 50, folded: true },
      ]);

      // Each repeat of a key that's held down is a step.
      folded.value = false;
      await settled();
      for (const repeat of [false, true]) {
        await fireEvent.keyDown(slider(), { key: "ArrowRight", repeat });
        await settled();
      }
      expect(commits.splice(4)).toEqual([
        { value: 55, folded: false },
        { value: 60, folded: false },
      ]);

      // The app's own changes, a key with nowhere to go and a drag that comes back.
      folded.value = false;
      value.value = 80;
      await settled();
      await key("End");
      await dragTo(-100, 0);
      await pointer("Up");
      await settled();
      expect(commits).toHaveLength(4);
    });

    it("splitter/any-content: puts anything in a panel, and leaves its keys and presses alone", async () => {
      const onKeydown = vi.fn();
      await mount({ foldable: "start" }, { start: () => h("input", { "aria-label": "Search", onKeydown }), end: () => h("iframe", { title: "Preview" }) });
      const search = screen.getByRole("textbox");
      for (const name of ["ArrowLeft", "Home", "Enter"]) {
        expect(await key(name, {}, search)).toBe(false);
      }
      expect(onKeydown).toHaveBeenCalledTimes(3);
      await press(search);
      expect(buttons()).toEqual([]);
      expect(share()).toEqual([40, 60]);
      expect(part("end").querySelector("iframe")).toBeInTheDocument();
    });

    it("splitter/root-attributes: puts classes and other attributes on the root, and keeps its variables", async () => {
      await mount({ class: "files", id: "files", "data-test": "files", style: "color: red" });
      expect(root()).toHaveClass("splitter", "files");
      expect(root()).toHaveAttribute("id", "files");
      expect(root()).toHaveAttribute("data-test", "files");
      expect(root().style.color).toBe("red");
      expect(share()).toEqual([40, 60]);
    });

    it("splitter/language: takes its words from labels, and its percentage from locale", async () => {
      await mount({
        label: "عرض فهرست",
        foldable: "start",
        locale: "fa-IR",
        labels: { value: "{percent} از پهنا", folded: "بسته", decrease: "کم کردن {label}", increase: "زیاد کردن {label}" },
      });
      const name = "عرض فهرست";
      expect(slider(name)).toHaveAttribute("aria-valuetext", `${new Intl.NumberFormat("fa-IR", { style: "percent" }).format(0.4)} از پهنا`);
      await press();
      expect(buttons()).toEqual([`کم کردن ${name}`, `زیاد کردن ${name}`]);
      await key("Enter", {}, slider(name));
      expect(slider(name)).toHaveAttribute("aria-valuetext", "بسته");
    });

    it("splitter/dev-warnings: warns about no label, limits that cross, a fold with no panel and no height", async () => {
      const said = async (props: Props) => {
        warn.mockClear();
        const { unmount } = render({ render: () => splitter(props) });
        await settled();
        unmount();
        return warn.mock.calls.map(([message]) => String(message));
      };
      expect(await said({ foldable: "start", folded: true })).toEqual([]);
      expect(await said({ orientation: "vertical" })).toEqual([]);
      expect(await said({ label: " " })).toEqual([expect.stringContaining("no label")]);
      expect(await said({ min: 60, max: 40 })).toEqual([expect.stringContaining("isn't above its min of 60")]);
      expect(await said({ folded: true })).toEqual([expect.stringContaining("foldable names no panel")]);
      vi.mocked(Element.prototype.getBoundingClientRect).mockReturnValue(new DOMRect(0, 0, 500, 0));
      expect(await said({ orientation: "vertical" })).toEqual([expect.stringContaining("no height")]);
      // In a closed tab, it has no width either.
      vi.mocked(Element.prototype.getBoundingClientRect).mockReturnValue(new DOMRect());
      expect(await said({ orientation: "vertical" })).toEqual([]);
    });
  });
});
