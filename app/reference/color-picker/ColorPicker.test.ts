import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, reactive, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Field from "../field/Field.vue";
import { readColor, toHex } from "./color";
import ColorPicker from "./ColorPicker.vue";

// jsdom has no Popover API, so these stand in for what the Popover needs, as its own tests do:
// showing and hiding, with `beforetoggle` at once and `toggle` a task later, and a `popovertarget`
// button.
const shown = new Set<HTMLElement>();
function toggle(el: HTMLElement, newState: "open" | "closed", source: Element | null = null) {
  const oldState = newState === "open" ? "closed" : "open";
  const fire = (type: string) => el.dispatchEvent(Object.assign(new Event(type), { newState, oldState, source }));
  fire("beforetoggle");
  if (newState === "open") {
    shown.add(el);
  } else {
    shown.delete(el);
  }
  el.style.display = newState === "open" ? "flex" : "";
  setTimeout(() => fire("toggle"));
}
beforeAll(() => {
  HTMLElement.prototype.showPopover = function (this: HTMLElement) {
    if (!shown.has(this)) {
      toggle(this, "open");
    }
  };
  HTMLElement.prototype.hidePopover = function (this: HTMLElement) {
    if (shown.has(this)) {
      toggle(this, "closed");
    }
  };
  document.addEventListener("click", (event) => {
    const invoker = (event.target as Element).closest("[popovertarget]");
    const target = document.getElementById(invoker?.getAttribute("popovertarget") ?? "");
    if (target) {
      queueMicrotask(() => toggle(target, shown.has(target) ? "closed" : "open", invoker));
    }
  });
  // Nor does it capture a pointer.
  HTMLElement.prototype.setPointerCapture = () => {};
});

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  shown.clear();
  document.body.innerHTML = "";
  Reflect.deleteProperty(window, "EyeDropper");
  vi.restoreAllMocks();
});

const NAME = "Brand color";
const BLUE = "#3b82f6";
type Props = Record<string, unknown>;

/** A Color Picker with its label, in a form. */
const form = (props: Props = {}) =>
  h("form", { onSubmit: (event: Event) => event.preventDefault() }, [
    h("label", { for: "color" }, NAME),
    h(ColorPicker, { id: "color", name: "color", ...props }),
    h("button", { type: "submit" }, "Send"),
  ]);

/** Renders one, with the script running, whose app holds the value, and whose props a test can change. */
async function setup(given: Props = {}, first = "") {
  const value = ref(first);
  const props = reactive(given);
  const changes = vi.fn();
  const commits = vi.fn();
  const app = () =>
    form({
      ...props,
      modelValue: value.value,
      "onUpdate:modelValue": (next: string) => {
        changes(next);
        value.value = next;
      },
      onCommit: commits,
    });
  const page = render({ render: app });
  // The browser's own field turns into a text field once the script has started.
  await nextTick();
  return { value, props, changes, commits, user: userEvent.setup(), app, ...page };
}

const input = () => screen.getByRole<HTMLInputElement>("textbox", { name: NAME });
const native = () => document.getElementById("color") as HTMLInputElement;
const line = () => document.getElementById("color-message")!;
const button = () => document.querySelector<HTMLButtonElement>('[data-slot="toggle"]')!;
const popup = () => document.querySelector<HTMLElement>(".popover")!;
const slider = (name: string) => screen.getByRole<HTMLInputElement>("slider", { name });
const said = (name: string) => slider(name).getAttribute("aria-valuetext");
const formOf = () => document.querySelector("form")!;
const sent = () => new FormData(formOf()).getAll("color");

/** The square, 100px wide and high, so a point on it is a percentage. */
function square() {
  const group = screen.getByRole("group", { name: "Saturation and brightness" });
  group.getBoundingClientRect = () => new DOMRect(0, 0, 100, 100);
  return group;
}
const at = (clientX: number, clientY: number, pointerId = 1) => ({ clientX, clientY, pointerId, button: 0 });
async function press(clientX: number, clientY: number) {
  await fireEvent.pointerDown(square(), at(clientX, clientY));
  await fireEvent.pointerUp(square(), at(clientX, clientY));
}

type User = ReturnType<typeof userEvent.setup>;
/** Opens the panel and waits for focus to move in. */
async function openIt(user: User) {
  await user.click(button());
  await waitFor(() => expect(popup()).toContainElement(document.activeElement as HTMLElement));
}
/** Types a color in place of the one there, and leaves the field. */
async function enter(user: User, text: string) {
  await user.clear(input());
  if (text) {
    await user.type(input(), text.replaceAll(/[[{]/g, "$&$&"));
  }
  await user.tab();
}
/** The first color comes back a task after the reset, and the tracks' own a task after that. */
const afterReset = () =>
  new Promise((resolve) => {
    setTimeout(resolve, 20);
  });
/** Gives the browser an eyedropper, which jsdom doesn't have. */
function giveEyedropper(open: () => Promise<{ sRGBHex: string }>) {
  Object.defineProperty(window, "EyeDropper", {
    configurable: true,
    value: class {
      open = open;
    },
  });
}

const SWATCHES = [
  { value: "#16a34a", label: "Leaf" },
  { value: BLUE, label: "Sky" },
];
/** Read from the disk, since Vitest leaves an imported stylesheet empty. */
const styles = readFileSync(join(import.meta.dirname, "color-picker.css"), "utf8");
/** What a rule of the stylesheet sets, by the exact selector. */
const rule = (selector: string) => styles.split(`${selector} {`)[1]?.split("}")[0] ?? "";

describe("ColorPicker", () => {
  describe("typing", () => {
    it("color-picker/typing-works: takes a typed color, with no need for the panel", async () => {
      const { user, value } = await setup();
      await enter(user, "#16a34a");
      expect(value.value).toBe("#16a34a");
      expect(input()).toHaveValue("#16a34a");
      expect(popup()).toHaveAttribute("data-state", "closed");
    });

    it.each([
      BLUE,
      "3B82F6",
      "  #3b82f6;",
      "rgb(59, 130, 246)",
      "rgb(59 130 246)",
      "rgba(59,130,246,1)",
      "rgb(59 130 246 / 100%)",
      "RGB(23.1% 51% 96.5%)",
      "hsl(217.2, 91.2%, 59.8%)",
      "hsl(217.2deg 91.2% 59.8%)",
      "hsl(-142.8 91.2 59.8)",
      "oklch(62.3% 0.188 259.8)",
      "oklch(0.623 0.188 259.8deg)",
      "oklch(62.3% 47% 259.8)",
    ])("color-picker/formats: reads %s, typed or pasted", async (text) => {
      const { user, value } = await setup();
      await enter(user, text);
      expect(value.value).toBe(BLUE);
      await enter(user, "");
      expect(value.value).toBe("");
      await user.click(input());
      await user.paste(text);
      await user.tab();
      expect(value.value).toBe(BLUE);
      expect(input()).toHaveValue(BLUE);
      expect(line()).toHaveTextContent(/^vibrant blue$/);
    });

    it("color-picker/formats: reads short hex, a gray and an opacity", () => {
      const hex = (text: string) => toHex(readColor(text)!.parts);
      expect(hex("#0af")).toBe("#00aaff");
      expect(hex("0AF8")).toBe("#00aaff88");
      expect(hex("hsl(0 0% 50%)")).toBe("#808080");
      expect(hex("rgb(59 130 246 / 50%)")).toBe("#3b82f680");
      expect(hex("oklch(100% 0 0 / .5)")).toBe("#ffffff80");
      expect(hex("rgb(300, -20, 0)")).toBe("#ff0000");
    });

    it.each(["blue", "#12", "#12345", "#gggggg", "rgb(1, 2)", "rgb(1 2 3 4 5)", "hsl(50% 1% 1%)", "rgb(1e3 0 0)", "lab(50% 0 0)", "#".repeat(9999)])(
      "color-picker/formats: %s isn't a color",
      (text) => {
        expect(readColor(text)).toBeUndefined();
      },
    );

    it("color-picker/shows-example: an empty field shows one under it, and never as a placeholder", async () => {
      await setup();
      expect(line()).toHaveTextContent("For example, #3b82f6");
      expect(input()).not.toHaveAttribute("placeholder");
    });

    it("color-picker/formats: leaves out the characters nobody sees, which come along with a copied color", async () => {
      const { user, value } = await setup();
      await user.click(input());
      await user.paste("\u200E#3b82\u200Bf6\u2060");
      await user.tab();
      expect(value.value).toBe(BLUE);
      expect(input()).toHaveValue(BLUE);
    });

    it("color-picker/keeps-last-color: text that isn't a color stays, and so does the value", async () => {
      const { user, value, changes } = await setup({}, BLUE);
      await enter(user, "#12");
      expect(input()).toHaveValue("#12");
      expect(value.value).toBe(BLUE);
      expect(sent()).toEqual([BLUE]);
      expect(changes).not.toHaveBeenCalled();
    });

    it("color-picker/error-text: says what's wrong, with an example that works", async () => {
      const { user } = await setup();
      await enter(user, "blue-ish");
      expect(line()).toHaveTextContent("Enter a color like #3b82f6");
      await enter(user, "#3b82f6");
      expect(line()).toHaveTextContent("vibrant blue");
    });

    it("color-picker/error-look: an error is in words, on the line under the field", async () => {
      const { user } = await setup();
      await enter(user, "nope");
      expect(line()).toHaveAttribute("data-error");
      expect(line()).not.toBeEmptyDOMElement();
    });

    it("color-picker/validate-late: waits for people to leave the field or press Enter", async () => {
      const { user } = await setup();
      await user.type(input(), "#3b82f");
      expect(line()).not.toHaveAttribute("data-error");
      await user.keyboard("{Enter}");
      expect(line()).toHaveTextContent("Enter a color like #3b82f6");
      // An error that's there goes on the key that puts it right, and not before.
      await user.keyboard("{Backspace}");
      expect(line()).toHaveAttribute("data-error");
      await user.keyboard("f6");
      expect(line()).not.toHaveAttribute("data-error");
    });

    it("color-picker/says-closest: a color outside sRGB becomes the closest one, and the line says so", async () => {
      const { user, value } = await setup();
      await enter(user, "oklch(70% 0.4 150)");
      expect(value.value).toMatch(/^#[\da-f]{6}$/);
      expect(input()).toHaveValue(value.value);
      expect(line()).toHaveTextContent("The closest color a screen can show everywhere: light vibrant green");
      expect(input()).toBeValid();
      await enter(user, BLUE);
      expect(line()).toHaveTextContent(/^vibrant blue$/);
    });

    it.each([
      ["oklch(36.9% 0.256 264.1)", "#0000c3"],
      ["oklch(62.8% 0.258 29.2)", "#ff0000"],
      ["oklch(100% 0 0)", "#ffffff"],
    ])("color-picker/says-closest: %s is only rounded, so it's a color inside sRGB", (text, color) => {
      const read = readColor(text)!;
      expect(read.isWide).toBe(false);
      const channels = (hex: string) => [1, 3, 5].map((from) => Number.parseInt(hex.slice(from, from + 2), 16));
      const wanted = channels(color);
      for (const [index, channel] of channels(toHex(read.parts)).entries()) {
        expect(Math.abs(channel - wanted[index]!)).toBeLessThanOrEqual(2);
      }
    });

    it("color-picker/refuses-lost-opacity: a color with opacity is an error without alpha", async () => {
      const { user, value, props } = await setup({}, BLUE);
      await enter(user, "#16a34a80");
      expect(value.value).toBe(BLUE);
      expect(line()).toHaveTextContent("Enter a color with no opacity, like #3b82f6");
      props.alpha = true;
      await enter(user, "#16a34a80");
      expect(value.value).toBe("#16a34a80");
    });
  });

  describe("words", () => {
    it.each([
      ["#ffffff", "white"],
      ["#000000", "black"],
      ["#808080", "gray"],
      ["#ff0000", "vibrant red"],
      ["#8b4513", "dark brown"],
      ["#ffd6e0", "very light pale pink"],
      ["#1e3a8a", "dark blue"],
    ])("color-picker/in-words: %s is %s", async (color, words) => {
      await setup({}, color);
      expect(line()).toHaveTextContent(words);
    });

    it("color-picker/in-words: follows the color, and says its opacity", async () => {
      const { value } = await setup({ alpha: true }, BLUE);
      value.value = "#ff000080";
      await nextTick();
      expect(line()).toHaveTextContent("vibrant red, 50% opacity");
      // It isn't opaque, so it never says so.
      value.value = "#ff0000fe";
      await nextTick();
      expect(line()).toHaveTextContent("vibrant red, 99% opacity");
    });

    it("color-picker/language: the words and the numbers are in the page's language", async () => {
      await setup(
        {
          inline: true,
          locale: "de-DE",
          labels: { saturation: "Sättigung", hue: "Farbton", name: "{lightness} {chroma} {hue}", words: { vibrant: "kräftiges", blue: "Blau" } },
        },
        BLUE,
      );
      expect(line()).toHaveTextContent("kräftiges Blau");
      expect(line()).toHaveAttribute("lang", "de-DE");
      expect(said("Sättigung")).toBe("76\u00a0%, kräftiges Blau");
      expect(said("Farbton")).toBe("217°, kräftiges Blau");
    });
  });

  describe("the square and the tracks", () => {
    it("color-picker/two-sliders: the square is two native range inputs in a named group", async () => {
      await setup({ inline: true }, BLUE);
      const inputs = within(square()).getAllByRole("slider");
      expect(inputs.map((el) => [el.tagName, el.getAttribute("type"), el.getAttribute("role")])).toEqual([
        ["INPUT", "range", null],
        ["INPUT", "range", null],
      ]);
      expect(slider("Brightness")).toHaveAttribute("aria-orientation", "vertical");
    });

    it("color-picker/value-text: each slider says its number, and the color or the hue in words", async () => {
      await setup({ inline: true, alpha: true }, "#1e3a8a80");
      expect(said("Saturation")).toBe("78%, dark blue, 50% opacity");
      expect(said("Brightness")).toBe("54%, dark blue, 50% opacity");
      expect(said("Hue")).toBe("224°, vibrant blue");
      expect(said("Opacity")).toBe("50%, dark blue");
    });

    it("color-picker/square-keys: the arrows move the thumb from either slider, and focus follows", async () => {
      const { user } = await setup({ inline: true }, "#804040");
      slider("Saturation").focus();
      await user.keyboard("{ArrowUp}");
      expect(slider("Brightness")).toHaveFocus();
      expect(slider("Brightness")).toHaveValue("51");
      await user.keyboard("{ArrowRight}");
      expect(slider("Saturation")).toHaveFocus();
      expect(slider("Saturation")).toHaveValue("51");
      await user.keyboard("{ArrowDown}{ArrowLeft}");
      expect([slider("Saturation").value, slider("Brightness").value]).toEqual(["50", "50"]);
      await user.keyboard("{Shift>}{ArrowUp}{/Shift}{PageUp}");
      expect(slider("Brightness")).toHaveValue("70");
      await user.keyboard("{PageDown}{End}");
      expect([slider("Saturation").value, slider("Brightness").value]).toEqual(["100", "60"]);
      await user.keyboard("{Home}");
      expect(slider("Saturation")).toHaveValue("0");
    });

    it("color-picker/square-keys: leaves the browser's own shortcuts alone", async () => {
      const { changes } = await setup({ inline: true }, BLUE);
      const back = new KeyboardEvent("keydown", { key: "ArrowLeft", altKey: true, bubbles: true, cancelable: true });
      slider("Saturation").dispatchEvent(back);
      expect(back.defaultPrevented).toBe(false);
      expect(changes).not.toHaveBeenCalled();
    });

    it("color-picker/keyboard: keys alone reach every edge of the square and the tracks", async () => {
      const { user, value } = await setup({ alpha: true }, BLUE);
      await user.tab();
      expect(button()).toHaveFocus();
      await user.keyboard("{Enter}");
      await waitFor(() => expect(slider("Saturation")).toHaveFocus());
      await user.keyboard("{End}{PageUp}");
      expect([slider("Saturation").value, slider("Brightness").value]).toEqual(["100", "100"]);
      slider("Hue").focus();
      await user.keyboard("{Home}");
      expect(value.value).toBe("#ff0000");
      slider("Opacity").focus();
      await user.keyboard("{Home}");
      expect(value.value).toBe("#ff000000");
    });

    it.each([
      ["Hue", "#00ffff", ["181", "180", "179", "180", "144", "180", "360", "0"]],
      ["Opacity", "#3b82f680", ["51", "50", "51", "50", "60", "50", "100", "0"]],
    ])("color-picker/keys-follow-thumb: on the %s, for the app and the form too", async (track, first, stops) => {
      const { user, value, commits } = await setup({ inline: true, alpha: true }, first);
      slider(track).focus();
      const seen: Array<string> = [];
      for (const key of ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "End", "Home"]) {
        await user.keyboard(`{${key}}`);
        await nextTick();
        expect(sent()).toEqual([value.value]);
        seen.push(slider(track).value);
      }
      expect(seen).toEqual(stops);
      expect(commits).toHaveBeenCalledTimes(stops.length);
    });

    it("color-picker/keys-follow-thumb: leaves the browser's own shortcuts alone on a track", async () => {
      const { changes } = await setup({ inline: true }, BLUE);
      const shortcut = new KeyboardEvent("keydown", { key: "Home", ctrlKey: true, bubbles: true, cancelable: true });
      slider("Hue").dispatchEvent(shortcut);
      expect(shortcut.defaultPrevented).toBe(false);
      expect(changes).not.toHaveBeenCalled();
    });

    it("color-picker/no-drag: one press on the square moves the thumb there", async () => {
      const { value } = await setup({ inline: true }, "#ff0000");
      await press(50, 50);
      expect(value.value).toBe("#804040");
      expect(slider("Saturation")).toHaveFocus();
    });

    it("color-picker/no-drag: a press with another button, a second finger or a disabled field does nothing", async () => {
      const { changes, props } = await setup({ inline: true }, "#ff0000");
      await fireEvent.pointerDown(square(), { ...at(50, 50), button: 2 });
      expect(changes).not.toHaveBeenCalled();
      await fireEvent.pointerDown(square(), at(50, 50));
      await fireEvent.pointerDown(square(), at(10, 10, 2));
      await fireEvent.pointerMove(square(), at(20, 20, 2));
      await fireEvent.pointerUp(square(), at(50, 50));
      expect(changes).toHaveBeenCalledExactlyOnceWith("#804040");
      props.disabled = true;
      await nextTick();
      await press(10, 10);
      expect(changes).toHaveBeenCalledTimes(1);
    });

    it("color-picker/keeps-hue: it's still there after black, white and gray", async () => {
      const { value } = await setup({ inline: true }, "#0000ff");
      for (const [x, y, color] of [
        [50, 100, "#000000"],
        [0, 0, "#ffffff"],
        [0, 50, "#808080"],
      ] as const) {
        await press(x, y);
        expect(value.value).toBe(color);
        expect(slider("Hue")).toHaveValue("240");
      }
      await press(100, 0);
      expect(value.value).toBe("#0000ff");
    });

    it("color-picker/keeps-hue: a gray people type keeps the hue they had", async () => {
      const { user } = await setup({ inline: true }, "#0000ff");
      await enter(user, "#808080");
      expect(slider("Hue")).toHaveValue("240");
    });

    it("color-picker/keeps-hue: a black people type keeps the saturation too", async () => {
      const { user } = await setup({ inline: true }, "#804040");
      await enter(user, "#000000");
      expect(slider("Saturation")).toHaveValue("50");
    });

    it("color-picker/keeps-hue: the tracks move with no color to show it, too", async () => {
      const { user, value, commits } = await setup({ inline: true }, "#808080");
      slider("Hue").focus();
      await user.keyboard("{PageDown}");
      expect(slider("Hue")).toHaveValue("36");
      expect(value.value).toBe("#808080");
      expect(commits).toHaveBeenCalledExactlyOnceWith("#808080");
    });
  });

  describe("the popup", () => {
    it("color-picker/opens-by-button: focus never opens it", async () => {
      const { user } = await setup({}, BLUE);
      await user.click(input());
      await user.tab({ shift: true });
      expect(popup()).toHaveAttribute("data-state", "closed");
      await user.click(button());
      expect(popup()).toHaveAttribute("data-state", "open");
    });

    it("color-picker/returns-focus: a press on the button focuses it, for Safari, which doesn't", async () => {
      await setup({}, BLUE);
      await fireEvent.click(button());
      expect(button()).toHaveFocus();
    });

    it("color-picker/opens-on-square: opening puts focus on it", async () => {
      const { user } = await setup({}, BLUE);
      await openIt(user);
      expect(slider("Saturation")).toHaveFocus();
    });

    it.each(["Escape", "Close"])("color-picker/returns-focus: %s puts it back on the button", async (way) => {
      const { user, value } = await setup({}, BLUE);
      await openIt(user);
      await user.keyboard("{ArrowUp}");
      const picked = value.value;
      if (way === "Escape") {
        await user.keyboard("{Escape}");
      } else {
        await user.click(within(popup()).getByRole("button", { name: "Close" }));
      }
      await waitFor(() => expect(popup()).toHaveAttribute("data-state", "closed"));
      expect(button()).toHaveFocus();
      expect(value.value).toBe(picked);
    });

    it("color-picker/stays-open: picking a color or a swatch keeps it open", async () => {
      const { user, value } = await setup({ swatches: SWATCHES }, BLUE);
      await openIt(user);
      await press(50, 50);
      await user.click(screen.getByRole("button", { name: "Leaf" }));
      expect(value.value).toBe("#16a34a");
      expect(popup()).toHaveAttribute("data-state", "open");
    });

    it("color-picker/button-name: says what it does, then the color in words", async () => {
      const { value } = await setup();
      expect(button()).toHaveAccessibleName("Choose color");
      expect(button()).toHaveAttribute("aria-haspopup", "dialog");
      value.value = BLUE;
      await nextTick();
      expect(button()).toHaveAccessibleName("Change color, vibrant blue");
    });

    it("color-picker/popup-named: is a dialog with a name", async () => {
      const { user } = await setup();
      await openIt(user);
      expect(screen.getByRole("dialog", { name: "Choose color" })).toBe(popup());
    });

    it("has no button and no popup with inline", async () => {
      await setup({ inline: true }, BLUE);
      expect(button()).toBeNull();
      expect(popup()).toBeNull();
      expect(slider("Hue")).toBeVisible();
    });
  });

  describe("the eyedropper", () => {
    const dropper = () => screen.queryByRole("button", { name: "Pick a color from the screen" });

    it("color-picker/eyedropper: shows only where the browser has one", async () => {
      const { unmount } = await setup({ inline: true }, BLUE);
      expect(dropper()).toBeNull();
      unmount();
      giveEyedropper(() => Promise.resolve({ sRGBHex: "#ff0000" }));
      const { props } = await setup({ inline: true }, BLUE);
      await nextTick();
      expect(dropper()).toBeVisible();
      props.eyedropper = false;
      await nextTick();
      expect(dropper()).toBeNull();
    });

    it("color-picker/eyedropper: calling it off changes nothing", async () => {
      giveEyedropper(() => Promise.reject(new DOMException("Canceled", "AbortError")));
      const { user, changes, commits } = await setup({ inline: true }, BLUE);
      await user.click(dropper()!);
      expect(changes).not.toHaveBeenCalled();
      expect(commits).not.toHaveBeenCalled();
      expect(screen.getByRole("status")).toBeEmptyDOMElement();
    });

    it("color-picker/says-picked: a color from the screen is announced politely, in words", async () => {
      giveEyedropper(() => Promise.resolve({ sRGBHex: "#ff0000" }));
      const { user, value, commits } = await setup({ inline: true }, BLUE);
      const status = screen.getByRole("status");
      expect(status).toBeEmptyDOMElement();
      await user.click(dropper()!);
      await waitFor(() => expect(status).toHaveTextContent("vibrant red"));
      expect(value.value).toBe("#ff0000");
      expect(commits).toHaveBeenCalledExactlyOnceWith("#ff0000");
    });
  });

  describe("before the script", () => {
    /** The server's markup, in the page, with no script yet. */
    async function served(render_: () => ReturnType<typeof h>) {
      const root = document.createElement("div");
      root.innerHTML = await renderToString(createSSRApp({ render: render_ }));
      document.body.append(root);
      return root;
    }
    async function hydrate(root: HTMLElement, render_: () => ReturnType<typeof h>) {
      const app = createSSRApp({ render: render_ });
      const errors = vi.spyOn(console, "error").mockImplementation(() => {});
      app.mount(root);
      await nextTick();
      expect(errors).not.toHaveBeenCalled();
      expect(warn.mock.calls.filter(([text]: Array<unknown>) => String(text).includes("Hydration"))).toEqual([]);
      return app;
    }

    it("color-picker/before-script: is the browser's own color field, which names no color", async () => {
      await served(() => form({ modelValue: BLUE }));
      expect(native()).toHaveAttribute("type", "color");
      expect(button()).toBeNull();
      expect(line()).toBeEmptyDOMElement();
      await fireEvent.update(native(), "#ff0000");
      expect(sent()).toEqual(["#ff0000"]);
      expect(line()).toBeEmptyDOMElement();
    });

    it.each([
      ["when it's empty", {}, "#ff0000", "red"],
      ["with alpha", { alpha: true, modelValue: BLUE }, "#ff000080", "#ff000"],
    ])("color-picker/before-script: is a text field that checks hex %s", async (_, props, good, bad) => {
      await served(() => form(props));
      expect(native()).toHaveAttribute("type", "text");
      expect(line()).toHaveTextContent("For example, #3b82f6");
      await fireEvent.update(native(), bad);
      expect(formOf().checkValidity()).toBe(false);
      await fireEvent.update(native(), good);
      expect(formOf().checkValidity()).toBe(true);
      expect(sent()).toEqual([good]);
    });

    it("color-picker/readonly: nobody can change it before the script, and the form sends it", async () => {
      const app = () => form({ modelValue: BLUE, readonly: true });
      const root = await served(app);
      expect(native()).toHaveAttribute("type", "text");
      expect(native()).toHaveAttribute("readonly");
      expect(line()).toHaveTextContent("vibrant blue");
      expect(sent()).toEqual([BLUE]);
      // A page can still write into it, and the first color wins.
      await fireEvent.update(native(), "#ff0000");
      const client = await hydrate(root, app);
      expect(native()).toHaveValue(BLUE);
      expect(sent()).toEqual([BLUE]);
      expect(button()).toBeNull();
      expect(screen.queryByRole("slider")).toBeNull();
      client.unmount();
    });

    it.each([
      [BLUE, "#ff0000"],
      ["", "#ff0000"],
    ])("color-picker/keeps-early-color: from %s, a color entered before the script becomes the value, once", async (first, early) => {
      const value = ref(first);
      const changes = vi.fn();
      const app = () =>
        form({
          modelValue: value.value,
          "onUpdate:modelValue": (next: string) => {
            changes(next);
            value.value = next;
          },
        });
      const root = await served(app);
      const field = native();
      await fireEvent.update(field, early);
      const client = await hydrate(root, app);
      expect(changes).toHaveBeenCalledExactlyOnceWith(early);
      expect(native()).toBe(field);
      expect(field).toHaveAttribute("type", "text");
      expect(field).toHaveValue(early);
      expect(line()).toHaveTextContent("vibrant red");
      expect(sent()).toEqual([early]);
      client.unmount();
    });

    it("color-picker/keeps-early-color: text that isn't a color stays, with its error, and an untouched one says nothing", async () => {
      const changes = vi.fn();
      const app = () => form({ alpha: true, modelValue: BLUE, "onUpdate:modelValue": changes });
      const root = await served(app);
      const untouched = await hydrate(root, app);
      expect(changes).not.toHaveBeenCalled();
      expect(line()).toHaveTextContent("vibrant blue");
      untouched.unmount();
      root.remove();

      const again = await served(app);
      await fireEvent.update(native(), "blue-ish");
      const client = await hydrate(again, app);
      expect(native()).toHaveValue("blue-ish");
      expect(line()).toHaveTextContent("Enter a color like #3b82f6");
      expect(sent()).toEqual([BLUE]);
      expect(changes).not.toHaveBeenCalled();
      client.unmount();
    });

    it("color-picker/keeps-early-color: a field people emptied stays empty", async () => {
      const changes = vi.fn();
      const app = () => form({ alpha: true, modelValue: BLUE, "onUpdate:modelValue": changes });
      const root = await served(app);
      await fireEvent.update(native(), "");
      const client = await hydrate(root, app);
      expect(changes).toHaveBeenCalledExactlyOnceWith("");
      client.unmount();
    });
  });

  describe("value and form", () => {
    it.each(["#808080", "#000000", "#ffffff"])("color-picker/form-reset: %s gets back the hue and saturation it started with", async (first) => {
      const { user, commits } = await setup({ inline: true }, first);
      const start = ["Hue", "Saturation"].map((name) => slider(name).value);
      slider("Hue").focus();
      await user.keyboard("{PageDown}");
      await enter(user, "#404080");
      await enter(user, first);
      expect(["Hue", "Saturation"].map((name) => slider(name).value)).not.toEqual(start);
      commits.mockClear();
      formOf().reset();
      await afterReset();
      expect(["Hue", "Saturation"].map((name) => slider(name).value)).toEqual(start);
      expect(sent()).toEqual([first]);
      expect(commits).not.toHaveBeenCalled();
    });

    it("color-picker/form-reset: the reset of a form around it, which isn't its own, leaves the color", async () => {
      const value = ref(BLUE);
      const changes = vi.fn();
      const picker = () =>
        h(ColorPicker, {
          id: "color",
          name: "color",
          form: "other",
          inline: true,
          "aria-label": NAME,
          modelValue: value.value,
          "onUpdate:modelValue": (next: string) => {
            changes(next);
            value.value = next;
          },
        });
      render({ render: () => [h("form", { id: "other" }), h("form", { id: "outer" }, [picker()])] });
      await nextTick();
      await enter(userEvent.setup(), "#16a34a");
      changes.mockClear();
      (document.getElementById("outer") as HTMLFormElement).reset();
      await afterReset();
      expect(changes).not.toHaveBeenCalled();
      expect(value.value).toBe("#16a34a");
    });

    it("color-picker/hex-value: is #rrggbb, #rrggbbaa only when it isn't opaque, or empty", async () => {
      const { user, value } = await setup({ alpha: true });
      await enter(user, "rgb(255 0 0 / 50%)");
      expect(value.value).toBe("#ff000080");
      await enter(user, "#FF0000FF");
      expect(value.value).toBe("#ff0000");
      await enter(user, "");
      expect(value.value).toBe("");
    });

    it.each([BLUE, "#808080", "#000000", "#ffffff", "#010203", "#ABCDEF"])(
      "color-picker/round-trips: %s comes back as it was, and changes nothing",
      async (color) => {
        const { changes, commits } = await setup({ inline: true }, color);
        expect(input()).toHaveValue(color);
        expect(sent()).toEqual([color]);
        await fireEvent.blur(input());
        expect(changes).not.toHaveBeenCalled();
        expect(commits).not.toHaveBeenCalled();
      },
    );

    it("color-picker/round-trips: every step of each channel survives the panel's own numbers", () => {
      for (let step = 0; step < 4096; step += 1) {
        const hex = `#${((step * 4099) % 16_777_216).toString(16).padStart(6, "0")}`;
        expect(toHex(readColor(hex)!.parts)).toBe(hex);
      }
    });

    it("color-picker/controllable: reports each change once, and shows the app's own", async () => {
      const { user, changes, value } = await setup({}, BLUE);
      await enter(user, "#ff0000");
      await enter(user, "rgb(255 0 0)");
      expect(changes.mock.calls).toEqual([["#ff0000"]]);
      value.value = "#16a34a";
      await nextTick();
      expect(input()).toHaveValue("#16a34a");
      expect(sent()).toEqual(["#16a34a"]);
      expect(changes).toHaveBeenCalledTimes(1);
    });

    it("color-picker/controllable: works unbound", async () => {
      render({ render: () => form() });
      await nextTick();
      await enter(userEvent.setup(), "#ff0000");
      expect(line()).toHaveTextContent("vibrant red");
      expect(sent()).toEqual(["#ff0000"]);
    });

    it("color-picker/controllable: goes back to the app's color when the app refuses one", async () => {
      render({ render: () => form({ modelValue: BLUE, inline: true, "onUpdate:modelValue": () => {} }) });
      await nextTick();
      await press(100, 0);
      await nextTick();
      expect(input()).toHaveValue(BLUE);
      expect(slider("Saturation")).toHaveValue("76");
      expect(sent()).toEqual([BLUE]);
    });

    it("color-picker/controllable: takes a value the app writes in upper case, and keeps the exact hue", async () => {
      const value = ref("#0000FF");
      render({
        render: () => form({ modelValue: value.value, inline: true, "onUpdate:modelValue": (next: string) => (value.value = next.toUpperCase()) }),
      });
      await nextTick();
      await press(50, 100);
      await nextTick();
      expect(value.value).toBe("#000000");
      expect(slider("Hue")).toHaveValue("240");
      expect(slider("Saturation")).toHaveValue("50");
    });

    it("color-picker/commits-once: at the end of a drag, and never when it ends where it started", async () => {
      const { changes, commits } = await setup({ inline: true }, "#ff0000");
      await fireEvent.pointerDown(square(), at(50, 50));
      await fireEvent.pointerMove(square(), at(60, 40));
      await fireEvent.pointerMove(square(), at(400, -300));
      expect(commits).not.toHaveBeenCalled();
      await fireEvent.pointerUp(square(), at(400, -300));
      expect(changes).toHaveBeenLastCalledWith("#ff0000");
      expect(commits).not.toHaveBeenCalled();
      await press(50, 50);
      expect(commits).toHaveBeenCalledExactlyOnceWith("#804040");
    });

    it("color-picker/commits-once: for a key, a typed color and a swatch", async () => {
      const { user, commits } = await setup({ inline: true, swatches: SWATCHES }, "#ff0000");
      slider("Saturation").focus();
      await user.keyboard("{ArrowLeft}");
      await enter(user, "#808080");
      await user.click(screen.getByRole("button", { name: "Leaf" }));
      await user.click(screen.getByRole("button", { name: "Leaf" }));
      expect(commits.mock.calls).toEqual([["#ff0303"], ["#808080"], ["#16a34a"]]);
    });

    it("color-picker/submits-hex: sends the value, or nothing under its name", async () => {
      const { user, props } = await setup();
      expect(sent()).toEqual([""]);
      await enter(user, "rgb(255 0 0)");
      expect(sent()).toEqual(["#ff0000"]);
      props.disabled = true;
      await nextTick();
      expect(sent()).toEqual([]);
    });

    it("color-picker/submits-hex: sends the color when Enter follows the last digit at once", async () => {
      let data: Array<FormDataEntryValue> = [];
      await setup({}, BLUE);
      formOf().addEventListener("submit", () => (data = sent()));
      // Enter fires `change` and submits in one task, before any render.
      input().value = "#ff0000";
      input().dispatchEvent(new Event("input", { bubbles: true }));
      input().dispatchEvent(new Event("change", { bubbles: true }));
      formOf().requestSubmit();
      expect(data).toEqual(["#ff0000"]);
    });

    it("color-picker/submits-hex: sends only its color, to the form it names from outside it", async () => {
      render({
        render: () => [
          h("form", { id: "brand" }),
          h(ColorPicker, { id: "color", name: "color", form: "brand", inline: true, alpha: true, modelValue: BLUE, "aria-label": NAME }),
        ],
      });
      await nextTick();
      expect([...new FormData(formOf())]).toEqual([["color", BLUE]]);
    });

    it("color-picker/form-reset: brings back the first color, and tells the app only that", async () => {
      const { user, value, changes, commits } = await setup({ inline: true, alpha: true }, BLUE);
      await enter(user, "#16a34a80");
      changes.mockClear();
      commits.mockClear();
      formOf().reset();
      await afterReset();
      expect(input()).toHaveValue(BLUE);
      expect(value.value).toBe(BLUE);
      expect(sent()).toEqual([BLUE]);
      expect(["Saturation", "Brightness", "Hue", "Opacity"].map((name) => slider(name).value)).toEqual(["76", "96", "217", "100"]);
      expect(changes).toHaveBeenCalledExactlyOnceWith(BLUE);
      expect(commits).not.toHaveBeenCalled();
    });

    it("color-picker/form-reset: clears refused text and its error, and says nothing when nothing changed", async () => {
      const { user, changes } = await setup({ inline: true }, BLUE);
      await enter(user, "nope");
      formOf().reset();
      await afterReset();
      expect(input()).toHaveValue(BLUE);
      expect(input()).toBeValid();
      expect(line()).toHaveTextContent("vibrant blue");
      expect(changes).not.toHaveBeenCalled();
    });

    it("color-picker/form-reset: another form's reset changes nothing, and neither does one the app stops", async () => {
      const { user, value } = await setup({}, BLUE);
      await enter(user, "#ff0000");
      const other = document.createElement("form");
      document.body.append(other);
      other.reset();
      await afterReset();
      expect(value.value).toBe("#ff0000");
      formOf().addEventListener("reset", (event) => event.preventDefault());
      formOf().reset();
      await afterReset();
      expect(value.value).toBe("#ff0000");
      expect(input()).toHaveValue("#ff0000");
    });

    it("color-picker/native-validity: an error is the input's own, and stops the form", async () => {
      const { user } = await setup();
      await enter(user, "nope");
      expect(input().validationMessage).toBe("Enter a color like #3b82f6");
      expect(formOf().checkValidity()).toBe(false);
      await enter(user, BLUE);
      expect(formOf().checkValidity()).toBe(true);
    });

    it("color-picker/native-validity: stops an empty required field, and never a read-only or disabled one", async () => {
      const { user, props } = await setup({ required: true });
      expect(formOf().checkValidity()).toBe(false);
      await enter(user, "nope");
      props.readonly = true;
      await nextTick();
      expect(formOf().checkValidity()).toBe(true);
      expect(input()).not.toHaveAttribute("aria-invalid");
    });
  });

  describe("markup", () => {
    it("color-picker/works-in-field: a Field names it, describes it and marks it", async () => {
      render({
        render: () =>
          h(Field, { id: "color", label: NAME, hint: "For your buttons.", error: "Pick another color", required: true, size: "lg" }, () =>
            h(ColorPicker, { name: "color", id: "color", modelValue: BLUE }),
          ),
      });
      await nextTick();
      expect(input()).toHaveAccessibleDescription("For your buttons. Pick another color vibrant blue");
      expect(input()).toBeInvalid();
      expect(input()).toBeRequired();
      expect(document.querySelector(".color-picker-field")).toHaveAttribute("data-size", "lg");
    });

    it("color-picker/root-attributes: classes and attributes land on the root, and id on the text field", async () => {
      await setup({ class: "mine", "data-test": "x", title: "Hi" });
      const root = document.querySelector(".color-picker-field")!;
      expect(root).toHaveClass("mine");
      expect(root).toHaveAttribute("data-test", "x");
      expect(root).toHaveAttribute("title", "Hi");
      expect(root).not.toHaveAttribute("id");
      expect(input()).toHaveAttribute("id", "color");
    });

    it("color-picker/dev-warnings: warns about a missing name, a value and a swatch it can't use", async () => {
      const warnings = () =>
        warn.mock.calls.map(([text]: Array<unknown>) => String(text)).filter((text: string) => text.startsWith("[ColorPicker]"));
      const { unmount } = await setup({ alpha: true, swatches: SWATCHES }, "#3b82f680");
      expect(warnings()).toEqual([]);
      unmount();
      render(ColorPicker, {
        props: { id: "a", modelValue: "blue", swatches: [{ value: "#16a34a80", label: "Leaf" }, { value: BLUE, label: " " }] },
      });
      expect(warnings()).toEqual([
        expect.stringContaining("has no name"),
        expect.stringContaining('can\'t read its value, "blue"'),
        expect.stringContaining('leaves out the swatch "#16a34a80"'),
        expect.stringContaining("has a swatch with no label, #3b82f6"),
      ]);
    });

    it("color-picker/named: every control has a name", async () => {
      giveEyedropper(() => Promise.resolve({ sRGBHex: BLUE }));
      await setup({ inline: true, alpha: true, swatches: SWATCHES }, BLUE);
      await nextTick();
      expect(input()).toHaveAccessibleName(NAME);
      for (const role of ["slider", "button", "group"]) {
        for (const el of screen.getAllByRole(role)) {
          expect(el).toHaveAccessibleName();
        }
      }
    });

    it("color-picker/described: the line comes after the app's own description, and isn't a live region", async () => {
      await setup({ "aria-describedby": "hint" });
      expect(input()).toHaveAttribute("aria-describedby", "hint color-message");
      expect(line()).not.toHaveAttribute("aria-live");
      expect(line()).not.toHaveAttribute("role");
    });

    it("color-picker/invalid-state: is on the field only while its error shows", async () => {
      const { user } = await setup();
      await user.type(input(), "nope");
      expect(input()).not.toHaveAttribute("aria-invalid");
      await user.tab();
      expect(input()).toHaveAttribute("aria-invalid", "true");
      await enter(user, BLUE);
      expect(input()).not.toHaveAttribute("aria-invalid");
    });

    it("color-picker/swatch-pressed: each is a native button named by its label, and says whether it's the color", async () => {
      const { user, value } = await setup({ inline: true, swatches: SWATCHES }, "#3B82F6");
      const [leaf, sky] = SWATCHES.map(({ label }) => screen.getByRole("button", { name: label })) as [HTMLElement, HTMLElement];
      expect(leaf.tagName).toBe("BUTTON");
      expect(leaf).toHaveAttribute("type", "button");
      expect([leaf, sky].map((el) => el.getAttribute("aria-pressed"))).toEqual(["false", "true"]);
      await user.click(leaf);
      expect(value.value).toBe("#16a34a");
      expect([leaf, sky].map((el) => el.getAttribute("aria-pressed"))).toEqual(["true", "false"]);
    });

    it("color-picker/deterministic-dom: renders the same markup, and never replaces an input", async () => {
      const { user, app, container } = await setup({ alpha: true, swatches: SWATCHES }, BLUE);
      const plain = (html: string) => html.replaceAll(/popover-v-[\d-]+/g, "");
      const other = render({ render: app });
      await nextTick();
      expect(plain(other.container.innerHTML)).toBe(plain(container.innerHTML));
      other.unmount();
      const before = [...document.querySelectorAll("input")];
      await openIt(user);
      await press(20, 20);
      await user.click(screen.getByRole("button", { name: "Leaf" }));
      await enter(user, "#ff0000");
      expect([...document.querySelectorAll("input")]).toEqual(before);
    });

    it("color-picker/data-attributes: parts have a slot, and the root its size", async () => {
      giveEyedropper(() => Promise.resolve({ sRGBHex: BLUE }));
      await setup({ alpha: true, swatches: SWATCHES, size: "sm" }, BLUE);
      await nextTick();
      expect(document.querySelector(".color-picker-field")).toHaveAttribute("data-size", "sm");
      for (const slot of ["field", "toggle", "control", "value", "message", "panel", "square", "hue", "opacity", "eyedropper", "swatches", "swatch"]) {
        expect(document.querySelector(`.color-picker-field [data-slot="${slot}"]`), slot).not.toBeNull();
      }
    });
  });

  // jsdom draws nothing, so these read the stylesheet. The page's rules name the checks in a browser.
  describe("styles", () => {
    it("color-picker/thumb-contrast: each thumb has a white ring and a black one", () => {
      expect(rule("\n  .color-picker-field")).toMatch(/--color-picker--ring: 0 0 0 2px #fff, 0 0 0 4px #000;/);
      expect(rule('.color-picker-field [data-slot="square"] > [data-slot="thumb"]')).toContain("box-shadow: var(--color-picker--ring)");
      expect(rule('.color-picker-field [data-slot="panel"] .slider > [data-slot="thumb"]::before')).toContain("box-shadow: var(--color-picker--ring)");
    });

    it("color-picker/target-size: the tracks and the swatches are 24px or more at every size", () => {
      const rems = (token: string) => [...styles.matchAll(new RegExp(`--color-picker--${token}: ([\\d.]+)rem`, "g"))].map((match) => Number(match[1]));
      expect(rems("height")).toHaveLength(5);
      expect(Math.min(...rems("height"), ...rems("target--size"), ...rems("swatch--size"))).toBeGreaterThanOrEqual(1.5);
    });

    it("color-picker/forced-colors: the square, the tracks, the thumbs and the swatches keep their colors", () => {
      for (const selector of [
        '.color-picker-field [data-slot="square"]',
        '.color-picker-field [data-slot="square"] > [data-slot="thumb"]',
        '.color-picker-field [data-slot="panel"] .slider > [data-slot="track"]',
        '.color-picker-field [data-slot="panel"] .slider > [data-slot="control"] ~ [data-slot="thumb"]',
        '.color-picker-field [data-slot="swatch"]::before',
      ]) {
        expect(rule(selector), selector).toContain("forced-color-adjust: none");
      }
    });

    it("color-picker/keeps-its-picture: right to left, Right still raises the saturation, and the thumb is placed from the left", async () => {
      const { user } = await setup({ inline: true, dir: "rtl" }, "#804040");
      slider("Saturation").focus();
      await user.keyboard("{ArrowRight}");
      expect(slider("Saturation")).toHaveValue("51");
      expect(rule('.color-picker-field [data-slot="square"] > [data-slot="thumb"]')).toContain("left: var(--color-picker--x)");
    });
  });
});
