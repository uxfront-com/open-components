import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, reactive, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Field from "../field/Field.vue";
import { COUNT_PAUSE } from "../select/listbox";
import { fieldText, inWords, readTime, timesLike } from "./parse";
import TimePicker from "./TimePicker.vue";
import { listTimes } from "./times";

// jsdom has no Popover API and no layout, so these stand in for what the list needs of them.
function toggle(el: HTMLElement, newState: "open" | "closed") {
  el.dispatchEvent(Object.assign(new Event("beforetoggle"), { newState }));
  el.style.display = newState === "open" ? "block" : "";
}
beforeAll(() => {
  HTMLElement.prototype.showPopover = function (this: HTMLElement) {
    toggle(this, "open");
  };
  HTMLElement.prototype.hidePopover = function (this: HTMLElement) {
    toggle(this, "closed");
  };
  Element.prototype.scrollIntoView = () => {};
});

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const NAME = "Pickup time";
type Props = Record<string, unknown>;

/** A time with its label, in a form. */
const form = (props: Props = {}) =>
  h("form", { onSubmit: (event: Event) => event.preventDefault() }, [
    h("label", { for: "time" }, NAME),
    h(TimePicker, { id: "time", name: "time", ...props }),
    h("button", { type: "submit" }, "Send"),
  ]);

/** Renders one, with the script running, whose app holds the value, and whose props a test can change. */
async function setup(given: Props = {}, first = "") {
  const value = ref(first);
  const props = reactive(given);
  const changes = vi.fn();
  const app = () =>
    form({
      ...props,
      modelValue: value.value,
      "onUpdate:modelValue": (next: string) => {
        changes(next);
        value.value = next;
      },
    });
  const page = render({ render: app });
  // The native field turns into a text field once the script has started.
  await nextTick();
  return { value, props, changes, user: userEvent.setup(), app, ...page };
}

const input = () => document.getElementById("time") as HTMLInputElement;
const line = () => document.getElementById("time-message")!;
const button = () => document.querySelector<HTMLButtonElement>('[data-slot="arrow"]')!;
const list = () => document.getElementById("time-panel")!;
const isOpen = () => input().getAttribute("aria-expanded") === "true";
const options = () => [...list().querySelectorAll<HTMLElement>('[role="option"]')];
const listed = () => options().map((option) => option.dataset.time);
const option = (time: string) => list().querySelector<HTMLElement>(`[data-time="${time}"]`)!;
const highlighted = () => document.getElementById(input().getAttribute("aria-activedescendant") ?? "")?.dataset.time;
const formOf = () => document.querySelector("form")!;
const sent = () => new FormData(formOf()).getAll("time");

/** Types a time in place of the one there, and leaves the field. */
async function enter(user: ReturnType<typeof userEvent.setup>, text: string) {
  await user.clear(input());
  if (text) {
    await user.type(input(), text);
  }
  await fireEvent.blur(input());
  await user.click(document.body);
}
/** The first value comes back a task after the reset. */
const afterReset = () =>
  new Promise((resolve) => {
    setTimeout(resolve, 5);
  });

const any = () => true;
const MEETINGS = [{ start: "10:00", end: "11:00", reason: "Team meeting" }, { start: "14:00" }];

describe("TimePicker", () => {
  describe("typing", () => {
    it("time-picker/typing-works: takes a typed time, with no need for the list", async () => {
      const { user, value } = await setup();
      await user.tab();
      expect(input()).toHaveFocus();
      await user.keyboard("9:30 PM");
      await user.tab();
      expect(value.value).toBe("21:30");
      expect(input()).toHaveValue("9:30 PM");
      expect(isOpen()).toBe(false);
    });

    it("time-picker/any-minute: takes a time that isn't in the list", async () => {
      const { user, value } = await setup();
      await enter(user, "9:10");
      expect(listed()).not.toContain("09:10");
      expect(value.value).toBe("09:10");
      expect(line()).not.toHaveAttribute("data-error");
    });

    it("time-picker/says-format: shows an example under the field, and never as a placeholder", async () => {
      await setup();
      expect(line()).toHaveTextContent("For example, 9:30 PM");
      expect(input()).not.toHaveAttribute("placeholder");
    });

    it("time-picker/says-format: the example is a time the field takes", async () => {
      const { user, value } = await setup({ min: "09:00", max: "17:00", unavailable: [{ start: "17:00" }] });
      expect(line()).toHaveTextContent("For example, 4:30 PM");
      await enter(user, "x");
      expect(line()).toHaveTextContent("Enter a real time, like 4:30 PM");
      await enter(user, "4:30 PM");
      expect(value.value).toBe("16:30");
    });

    it("time-picker/says-format: finds a free minute between the list's times, and says nothing with none", async () => {
      const { user, props } = await setup({ min: "09:00", max: "09:30", unavailable: [{ start: "09:00", end: "09:20" }, { start: "09:30" }] });
      expect(line()).toHaveTextContent("For example, 9:20 AM");
      props.unavailable = [{ start: "09:00", end: "09:30" }, { start: "09:30" }];
      await nextTick();
      expect(line()).toBeEmptyDOMElement();
      await enter(user, "x");
      expect(line()).toHaveTextContent("Unavailable");
    });

    it.each([
      ["9", "09:00", "9:00 AM"],
      ["930", "09:30", "9:30 AM"],
      ["9.30", "09:30", "9:30 AM"],
      ["9pm", "21:00", "9:00 PM"],
      ["21:30", "21:30", "9:30 PM"],
    ])("time-picker/forgiving-formats: reads %s as %s, and shows %s", async (text, time, shows) => {
      const { user, value } = await setup();
      await enter(user, text);
      expect(value.value).toBe(time);
      expect(input()).toHaveValue(shows);
    });

    it.each(["en-US", "de-DE", "fr-FR", "ja-JP", "fa-IR"])("time-picker/forgiving-formats: reads them all in %s", (locale) => {
      const read = (text: string) => readTime(text, locale, any);
      expect(["9", "09", "9h", "9 am"].map(read)).toEqual(["09:00", "09:00", "09:00", "09:00"]);
      expect(["930", "0930", "9.30", "9:30", "9 30", "9h30", "９：３０", "09:30:00"].map(read)).toEqual(Array.from({ length: 8 }, () => "09:30"));
      expect(["9pm", "9 PM", "9 p.m.", "9p", "9 p. m."].map(read)).toEqual(Array.from({ length: 5 }, () => "21:00"));
      expect(["21:30", "2130", "21.30 Uhr", "9:30pm"].map(read)).toEqual(Array.from({ length: 4 }, () => "21:30"));
      expect(["12am", "12pm", "0:15", "0015"].map(read)).toEqual(["00:00", "12:00", "00:15", "00:15"]);
    });

    it.each(
      "en-US en-GB de-DE fr-FR fr-CA es-MX pt-BR sv-SE da-DK fi-FI bg-BG el-GR tr-TR he-IL ar-EG fa-IR ur-PK hi-IN bn-BD mr-IN ta-IN th-TH vi-VN ja-JP ko-KR zh-CN zh-TW my-MM am-ET sq-AL en-US-u-hc-h23 de-DE-u-hc-h12 en-US-u-hc-h11 en-US-u-hc-h24".split(
        " ",
      ),
    )("time-picker/forgiving-formats: in %s, reads back every time it writes", (locale) => {
      const wrong = listTimes("00:00", "23:59", 1).filter((time) => readTime(fieldText(time, locale), locale, any) !== time);
      expect(wrong).toEqual([]);
    });

    it.each(["25:00", "24:00", "9:75"])("time-picker/never-guesses: %s is an error, and its text stays", async (text) => {
      const { user, value } = await setup({}, "09:30");
      await enter(user, text);
      expect(value.value).toBe("");
      expect(input()).toHaveValue(text);
      expect(line()).toHaveTextContent("Enter a real time, like 9:30 PM");
      expect(sent()).toEqual([""]);
    });

    it("time-picker/never-guesses: refuses text that could mean two things, or none", () => {
      for (const text of ["9:5", "975", "13am", "21:30 am", "0 pm", "noon", "tomorrow", "9-10", "-9", "9:30:15", "9:30:00:00", "9:300", "am", ":", "9 am pm", "½", "9/30"]) {
        expect(readTime(text, "en-US", any), text).toBeUndefined();
      }
    });

    it("time-picker/never-guesses: takes text of any length without hanging", () => {
      const began = performance.now();
      const times = listTimes();
      for (const text of ["1".repeat(1e5), "a".repeat(1e5), "1:".repeat(5e4), ". ".repeat(5e4), "a.".repeat(5e4)]) {
        expect(readTime(text, "en-US", any)).toBeUndefined();
        expect(timesLike(text, times, "en-US")).toEqual([]);
      }
      expect(performance.now() - began).toBeLessThan(2000);
    });

    it("time-picker/bare-hour: with AM and PM, reads a time without either as written, and 12 as noon", () => {
      expect(["2", "12", "2:30", "11"].map((text) => readTime(text, "en-US", any))).toEqual(["02:00", "12:00", "02:30", "11:00"]);
    });

    it("time-picker/bare-hour: takes the other half of the day when only that one is allowed, minutes and all", async () => {
      const { user, value } = await setup({ min: "13:00", max: "17:00" });
      await enter(user, "2");
      expect(value.value).toBe("14:00");
      await enter(user, "2:30");
      expect(value.value).toBe("14:30");
      // Neither half is allowed, so it stays as written.
      await enter(user, "12:30");
      expect(input()).toHaveValue("12:30");
      expect(line()).toHaveTextContent("Enter 1:00 PM or later");
      // AM, a zero in front and a 24-hour clock each leave no doubt.
      const afternoon = (time: string) => time >= "13:00";
      expect(readTime("2am", "en-US", afternoon)).toBe("02:00");
      expect(readTime("02", "en-US", afternoon)).toBe("02:00");
      expect(readTime("2", "de-DE", afternoon)).toBe("02:00");
    });

    it("time-picker/bare-hour: a taken morning counts as not allowed", async () => {
      const { user, value } = await setup({ unavailable: [{ start: "00:00", end: "12:00" }] });
      await enter(user, "9");
      expect(value.value).toBe("21:00");
    });

    it("time-picker/leaves-text-alone: changes nothing while people type, and never moves focus", async () => {
      const { user } = await setup();
      await user.click(input());
      let typed = "";
      for (const key of "9:30 pm") {
        await user.keyboard(key);
        typed += key;
        expect(input()).toHaveValue(typed);
        expect(input()).toHaveFocus();
      }
    });

    it("time-picker/validate-late: shows an error once people leave, and takes it away once it's right", async () => {
      const { user } = await setup();
      await user.type(input(), "9:75");
      expect(input()).not.toHaveAttribute("aria-invalid");
      await user.tab();
      expect(input()).toHaveAttribute("aria-invalid", "true");

      // It's still wrong on the next key, so it still says so.
      await user.type(input(), "{Backspace}");
      expect(input()).toHaveValue("9:7");
      expect(line()).toHaveTextContent("Enter a real time, like 9:30 PM");
      await user.type(input(), "{Backspace}30");
      expect(input()).not.toHaveAttribute("aria-invalid");

      // The same text again fires no change, and it's as wrong as it was.
      await enter(user, "9:75");
      await user.clear(input());
      expect(input()).not.toHaveAttribute("aria-invalid");
      await user.type(input(), "9:75");
      await user.tab();
      expect(input()).toHaveAttribute("aria-invalid", "true");
    });

    it("time-picker/reads-back: says the time with its part of the day", async () => {
      const { user } = await setup();
      await enter(user, "9:30 PM");
      expect(line()).toHaveTextContent(inWords("21:30", "en-US"));
      expect(line().textContent).toMatch(/^9:30 \D+$/);
      await enter(user, "2");
      expect(line()).toHaveTextContent(inWords("02:00", "en-US"));
      expect(inWords("02:00", "en-US")).not.toBe(inWords("14:00", "en-US"));
    });
  });

  describe("limits", () => {
    it.each([
      ["8:59 am", "Enter 9:00 AM or later"],
      ["5:01 pm", "Enter 5:00 PM or earlier"],
      ["10:15", "Team meeting"],
      ["2 pm", "Unavailable"],
      ["soon", "Enter a real time, like 5:00 PM"],
    ])("time-picker/error-text: for %s, says %s", async (text, error) => {
      const { user, value } = await setup({ min: "09:00", max: "17:00", unavailable: MEETINGS });
      await enter(user, text);
      expect(line()).toHaveTextContent(error);
      expect(value.value).toBe("");
    });

    it("time-picker/error-look: an error is in words, beside its color", async () => {
      const { user } = await setup();
      await enter(user, "nope");
      expect(line()).toHaveAttribute("data-error");
      expect(line()).toHaveTextContent("Enter a real time, like 9:30 PM");
    });

    it("time-picker/same-limits: refuses exactly the times the list does", async () => {
      const { value } = await setup({ min: "09:00", max: "17:00", unavailable: MEETINGS, interval: 15 });
      const refused = options().filter((each) => each.getAttribute("aria-disabled")).map((each) => each.dataset.time);
      expect(refused).toEqual(["10:00", "10:15", "10:30", "10:45", "14:00"]);
      const all = listed();
      for (const time of listTimes("00:00", "23:59", 15)) {
        await fireEvent.update(input(), fieldText(time, "en-US"));
        await fireEvent.change(input());
        expect(value.value, time).toBe(all.includes(time) && !refused.includes(time) ? time : "");
      }
    });

    it("time-picker/past-midnight: from 22:00 to 06:00, the times go past midnight in that order", async () => {
      const { user, value } = await setup({ min: "22:00", max: "06:00", interval: 60 });
      expect(listed()).toEqual(["22:00", "23:00", "00:00", "01:00", "02:00", "03:00", "04:00", "05:00", "06:00"]);
      for (const [text, time] of [["2", "02:00"], ["10", "22:00"], ["12", "00:00"], ["12:30", "00:30"], ["6", "06:00"]] as const) {
        await enter(user, text);
        expect(value.value, text).toBe(time);
      }
      await enter(user, "12:00 pm");
      expect(value.value).toBe("");
      expect(line()).toHaveTextContent("Enter a time from 10:00 PM to 6:00 AM");
    });

    it("time-picker/past-midnight: times can be taken past midnight too", async () => {
      await setup({ min: "22:00", max: "02:00", unavailable: [{ start: "23:30", end: "00:30", reason: "Break" }] });
      expect(options().filter((each) => each.getAttribute("aria-disabled")).map((each) => each.dataset.time)).toEqual(["23:30", "00:00"]);
    });
  });

  describe("the list", () => {
    it("time-picker/opens-on-request: opens on the arrow keys, the button and typing, and never on focus", async () => {
      const { user } = await setup();
      await user.click(input());
      expect(isOpen()).toBe(false);
      await user.keyboard("{ArrowDown}");
      expect(isOpen()).toBe(true);
      await user.keyboard("{Escape}{ArrowUp}");
      expect(isOpen()).toBe(true);
      await user.keyboard("{Escape}");
      await user.click(button());
      expect(isOpen()).toBe(true);
      await user.click(button());
      expect(isOpen()).toBe(false);
      await user.keyboard("9");
      expect(isOpen()).toBe(true);
    });

    it("time-picker/opens-on-request: stays closed when text comes without focus, as autofill's does", async () => {
      await setup();
      await fireEvent.update(input(), "9");
      expect(isOpen()).toBe(false);
    });

    it("time-picker/opens-on-request: stays closed when people leave as it's about to open", async () => {
      await setup();
      input().focus();
      const isDone = fireEvent.update(input(), "9");
      input().blur();
      await isDone;
      await nextTick();
      expect(isOpen()).toBe(false);
    });

    it.each(["readonly", "disabled"])("time-picker/opens-on-request: %s closes it, and it opens again once that's over", async (lock) => {
      const { user, props } = await setup({ readonly: false, disabled: false });
      await user.click(input());
      const field = document.querySelector('[data-slot="field"]');
      for (const open of [() => user.keyboard("{ArrowDown}"), () => user.click(button()), () => user.keyboard("9")]) {
        await open();
        expect(isOpen()).toBe(true);
        props[lock] = true;
        await nextTick();
        expect(field).toHaveAttribute("data-state", "closed");
        expect(input()).not.toHaveAttribute("aria-activedescendant");
        props[lock] = false;
        await nextTick();
        expect(isOpen()).toBe(false);
        expect(list()).not.toHaveStyle({ display: "block" });
        input().focus();
      }
    });

    it.each([
      [{}, "", "09:00"],
      [{ openAt: "13:10" }, "", "13:30"],
      [{ openAt: "13:00" }, "10:30", "10:30"],
      [{ openAt: "13:00" }, "10:40", "11:00"],
      [{ min: "14:00" }, "", "14:00"],
      [{ min: "22:00", max: "06:00", openAt: "01:00" }, "", "01:00"],
      [{ max: "08:00" }, "", "00:00"],
    ])("time-picker/opens-near: with %o and %o, opens at %s", async (props, first, time) => {
      const { user } = await setup(props, first);
      await user.click(input());
      await user.keyboard("{ArrowDown}");
      expect(highlighted()).toBe(time);
    });

    it.each([
      ["the button", (user: ReturnType<typeof userEvent.setup>) => user.click(button())],
      ["Alt with Down", (user: ReturnType<typeof userEvent.setup>) => user.keyboard("{Alt>}{ArrowDown}{/Alt}")],
    ])("time-picker/opens-near: %s scrolls the list to the field's time, with nothing highlighted", async (_, open) => {
      // jsdom has no layout, so each time is 30px below the one before.
      vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function (this: HTMLElement) {
        return 30 * options().indexOf(this);
      });
      const { user } = await setup({}, "10:30");
      await user.click(input());
      await open(user);
      expect(highlighted()).toBeUndefined();
      expect(list().scrollTop).toBe(30 * listed().indexOf("10:30"));
    });

    it("time-picker/opens-near: a refused time opens the list beside the ones that are free", async () => {
      const { user } = await setup({ unavailable: MEETINGS });
      await enter(user, "10:30 am");
      await user.click(input());
      await user.keyboard("{ArrowDown}");
      expect(highlighted()).toBe("10:30");
    });

    it("time-picker/narrows: typing leaves the times it could mean, and closes the list with none", async () => {
      const { user } = await setup();
      await user.click(input());
      await user.keyboard("2");
      expect(listed()).toEqual(["02:00", "02:30", "14:00", "14:30", "20:00", "20:30", "21:00", "21:30", "22:00", "22:30", "23:00", "23:30"]);
      expect(highlighted()).toBeUndefined();
      await user.keyboard("p");
      expect(listed()).toEqual(["14:00", "14:30"]);
      await user.clear(input());
      expect(isOpen()).toBe(false);
      await user.keyboard("9:1");
      expect(isOpen()).toBe(false);
    });

    it("time-picker/narrows: asked for with nothing that fits, it shows every time, until people type again", async () => {
      const { user } = await setup();
      await user.click(input());
      await user.keyboard("9:10");
      await user.click(button());
      expect(isOpen()).toBe(true);
      expect(listed()).toHaveLength(48);
      await user.keyboard("{ArrowDown}");
      expect(highlighted()).toBe("09:30");
      await user.keyboard("{Escape}{ArrowDown}");
      expect(listed()).toHaveLength(48);
      await user.keyboard("{Backspace}{Backspace}");
      expect(listed()).toEqual(["09:00", "09:30", "21:00", "21:30"]);
    });

    it("time-picker/fits-screen: the list fits in what an on-screen keyboard leaves", async () => {
      vi.stubGlobal("CSS", { supports: () => true });
      const visual = Object.assign(new EventTarget(), { height: window.innerHeight, offsetTop: 0, width: 390 });
      vi.stubGlobal("visualViewport", visual);
      const { user } = await setup();
      await user.click(input());
      await user.keyboard("{ArrowDown}");
      expect(list()).not.toHaveAttribute("data-fit");
      visual.height = window.innerHeight / 2;
      visual.dispatchEvent(new Event("resize"));
      expect(list()).toHaveAttribute("data-fit", "visual");
    });

    it.each([
      ["en-US", "9:", ["09:00", "09:30", "21:00", "21:30"]],
      ["en-US", "9:3", ["09:30", "21:30"]],
      ["en-US", "930p", ["21:30"]],
      ["de-DE", "21", ["21:00", "21:30"]],
      ["de-DE", "9", ["09:00", "09:30"]],
      ["fa-IR", "۲۱", ["21:00", "21:30"]],
      ["en-US", "x", []],
    ])("time-picker/narrows: in %s, %s narrows to %j", (locale, text, left) => {
      expect(timesLike(text, listTimes(), locale)).toEqual(left);
    });

    it("time-picker/keys: Down and Up move and stop at the ends, and pages move ten", async () => {
      const { user } = await setup({ min: "09:00", max: "17:00" });
      await user.click(input());
      await user.keyboard("{ArrowDown}");
      expect(highlighted()).toBe("09:00");
      await user.keyboard("{ArrowUp}");
      expect(highlighted()).toBe("09:00");
      await user.keyboard("{ArrowDown}{PageDown}");
      expect(highlighted()).toBe("14:30");
      await user.keyboard("{PageDown}{ArrowDown}");
      expect(highlighted()).toBe("17:00");
      await user.keyboard("{PageUp}");
      expect(highlighted()).toBe("12:00");
    });

    it("time-picker/keys: Alt with Down opens without a highlight, and Alt with Up closes", async () => {
      const { user } = await setup();
      await user.click(input());
      await user.keyboard("{Alt>}{ArrowDown}{/Alt}");
      expect([isOpen(), highlighted()]).toEqual([true, undefined]);
      await user.keyboard("{Alt>}{ArrowUp}{/Alt}");
      expect(isOpen()).toBe(false);
    });

    it("time-picker/keys: Tab picks the highlighted time and goes on", async () => {
      const { user, value } = await setup();
      await user.click(input());
      await user.keyboard("{ArrowDown}{ArrowDown}");
      await user.tab();
      expect(value.value).toBe("09:30");
      expect(input()).not.toHaveFocus();
      expect(isOpen()).toBe(false);
    });

    it("time-picker/keys: Escape closes only the list, and passes on once it's closed", async () => {
      const heard = vi.fn();
      const { user, value } = await setup({ onKeydown: heard }, "10:00");
      await user.click(input());
      await user.keyboard("{ArrowDown}{ArrowDown}");
      heard.mockClear();
      await user.keyboard("{Escape}");
      expect(isOpen()).toBe(false);
      expect(heard).not.toHaveBeenCalled();
      expect(value.value).toBe("10:00");
      await user.keyboard("{Escape}");
      expect(heard).toHaveBeenCalledOnce();
    });

    it("time-picker/keys: leaves an input method's own keys alone", async () => {
      await setup();
      input().focus();
      await fireEvent.keyDown(input(), { key: "ArrowDown", isComposing: true });
      await fireEvent.keyDown(input(), { key: "ArrowDown", keyCode: 229 });
      expect(isOpen()).toBe(false);
    });

    it("time-picker/keeps-focus: focus stays in the field as it opens, after a pick and after Escape", async () => {
      const { user, value } = await setup();
      await user.click(button());
      expect(input()).toHaveFocus();
      await user.click(option("10:00"));
      expect([isOpen(), value.value]).toEqual([false, "10:00"]);
      expect(input()).toHaveFocus();
      await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
      expect([isOpen(), value.value]).toEqual([false, "10:30"]);
      expect(input()).toHaveFocus();
      await user.keyboard("{ArrowDown}{Escape}");
      expect(input()).toHaveFocus();
    });

    it("time-picker/keeps-focus: leaving the field closes the list", async () => {
      const { user } = await setup();
      await user.click(button());
      await user.click(document.body);
      expect(isOpen()).toBe(false);
    });

    it("time-picker/enter-submits: Enter with nothing highlighted submits, and with a highlight only picks", async () => {
      const { user, value } = await setup();
      const submits = vi.fn();
      formOf().addEventListener("submit", submits);
      await user.click(input());
      await user.keyboard("{ArrowDown}{Enter}");
      expect(submits).not.toHaveBeenCalled();
      expect(value.value).toBe("09:00");
      await user.clear(input());
      await user.keyboard("9:10{Enter}");
      expect(submits).toHaveBeenCalledOnce();
      expect(input()).toHaveValue("9:10");
      expect(isOpen()).toBe(false);
    });

    it("time-picker/taken-times: a taken time can be reached and not picked, and the list stays", async () => {
      const { user, value } = await setup({ unavailable: MEETINGS }, "09:30");
      await user.click(input());
      await user.keyboard("{ArrowDown}{ArrowDown}");
      expect(highlighted()).toBe("10:00");
      await user.keyboard("{Enter}");
      expect([isOpen(), value.value]).toEqual([true, "09:30"]);
      await user.click(option("10:30"));
      expect([isOpen(), value.value]).toEqual([true, "09:30"]);
      await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
      expect([isOpen(), value.value]).toEqual([false, "11:00"]);
    });

    it("time-picker/taken-look: a taken time has its reason in words beside it", async () => {
      await setup({ unavailable: MEETINGS });
      expect(option("10:30").querySelector('[data-slot="reason"]')).toHaveTextContent("Team meeting");
      expect(option("14:00").querySelector('[data-slot="reason"]')).toHaveTextContent("Unavailable");
      expect(option("11:00").querySelector('[data-slot="reason"]')).toBeNull();
    });

    it("time-picker/count-announced: says how many times are left once typing pauses", async () => {
      vi.useFakeTimers();
      await setup();
      input().focus();
      const status = () => document.querySelector('[role="status"]')!.textContent;
      await vi.advanceTimersByTimeAsync(200);
      await fireEvent.update(input(), "9");
      await vi.advanceTimersByTimeAsync(COUNT_PAUSE / 2);
      await fireEvent.update(input(), "9:3");
      await vi.advanceTimersByTimeAsync(COUNT_PAUSE - 1);
      expect(status()).toBe("");
      await vi.advanceTimersByTimeAsync(1);
      expect(status()).toBe("2 times");
      await fireEvent.update(input(), "9:3p");
      await vi.advanceTimersByTimeAsync(COUNT_PAUSE);
      expect(status()).toContain("1 time");
      await vi.advanceTimersByTimeAsync(6000);
      await fireEvent.update(input(), "9:1");
      await vi.advanceTimersByTimeAsync(COUNT_PAUSE);
      expect(status()).toBe("");
    });

    it("time-picker/count-announced: says nothing once the list has closed", async () => {
      vi.useFakeTimers();
      await setup();
      input().focus();
      await vi.advanceTimersByTimeAsync(200);
      await fireEvent.update(input(), "9");
      await nextTick();
      expect(isOpen()).toBe(true);
      await fireEvent.keyDown(input(), { key: "Escape" });
      expect(isOpen()).toBe(false);
      await vi.advanceTimersByTimeAsync(COUNT_PAUSE);
      expect(document.querySelector('[role="status"]')).toHaveTextContent(/^$/);
    });
  });

  describe("language", () => {
    it.each([
      ["en-US", "9:30 PM", "9:30 PM"],
      ["de-DE", "21.30 Uhr", "21:30"],
      ["fa-IR", "۲۱:۳۰", "۲۱:۳۰"],
      ["en-US-u-hc-h23", "9:30pm", "21:30"],
      ["en-US-u-hc-h11", "9:30pm", "9:30 PM"],
    ])("time-picker/locale-clock: in %s, reads %s and shows %s", async (locale, text, shows) => {
      const { user, value } = await setup({ locale });
      await enter(user, text);
      expect(value.value).toBe("21:30");
      expect(input()).toHaveValue(shows);
      expect(option("21:30")).toHaveTextContent(shows);
    });

    it("time-picker/language: the line and the list have their language, and labels are the app's", async () => {
      const { user } = await setup({ locale: "de-DE", labels: { open: "Zeiten zeigen", list: "Zeiten", notTime: "Geben Sie eine Uhrzeit ein, zum Beispiel {time}" } });
      expect(line()).toHaveAttribute("lang", "de-DE");
      expect(list()).toHaveAttribute("lang", "de-DE");
      expect(button()).toHaveAccessibleName("Zeiten zeigen");
      expect(list()).toHaveAttribute("aria-label", "Zeiten");
      await enter(user, "x");
      expect(line()).toHaveTextContent("Geben Sie eine Uhrzeit ein, zum Beispiel 21:30");
    });

    it("time-picker/follows-changes: a new locale writes the same time again", async () => {
      const { props, value, changes } = await setup({}, "21:30");
      props.locale = "de-DE";
      await nextTick();
      expect([input().value, value.value, ...sent()]).toEqual(["21:30", "21:30", "21:30"]);
      expect(line()).toHaveTextContent(inWords("21:30", "de-DE"));
      expect(input().validationMessage).toBe("");
      expect(changes).not.toHaveBeenCalled();
    });

    it("time-picker/follows-changes: a new locale keeps a refused time, and text that isn't one", async () => {
      const { user, props } = await setup({ max: "20:00" });
      await enter(user, "9:30 PM");
      props.locale = "de-DE";
      await nextTick();
      expect(input()).toHaveValue("21:30");
      expect(line()).toHaveTextContent("Enter 20:00 or earlier");
      await enter(user, "soon");
      props.locale = "en-US";
      await nextTick();
      expect(input()).toHaveValue("soon");
    });

    it("time-picker/follows-changes: a limit that moves past the time keeps it, with its error", async () => {
      const { user, props, value } = await setup();
      await enter(user, "9:30 PM");
      props.max = "20:00";
      await nextTick();
      expect(line()).toHaveTextContent("Enter 8:00 PM or earlier");
      expect(input().validationMessage).toBe("Enter 8:00 PM or earlier");
      expect(formOf().checkValidity()).toBe(false);
      expect([input().value, value.value]).toEqual(["9:30 PM", "21:30"]);
    });

    it("time-picker/follows-changes: a limit that lets a refused time in makes it the value, once", async () => {
      const { user, props, changes } = await setup({ max: "20:00" });
      await enter(user, "9:30 PM");
      expect(changes).not.toHaveBeenCalled();
      props.max = "22:00";
      await nextTick();
      expect(changes).toHaveBeenCalledExactlyOnceWith("21:30");
      expect(line()).not.toHaveAttribute("data-error");
      expect(input().validationMessage).toBe("");
    });

    it("time-picker/follows-changes: a taken time that's added or removed counts at once", async () => {
      const { props, value } = await setup({ unavailable: [] }, "10:30");
      props.unavailable = MEETINGS;
      await nextTick();
      expect(line()).toHaveTextContent("Team meeting");
      props.unavailable = [];
      await nextTick();
      expect(line()).not.toHaveAttribute("data-error");
      expect(value.value).toBe("10:30");
    });

    it("time-picker/follows-changes: nothing changes under people's hands while they type", async () => {
      const { user, props, changes } = await setup({ max: "20:00" });
      await user.type(input(), "9:30 PM");
      props.max = "22:00";
      props.locale = "de-DE";
      await nextTick();
      expect(input()).toHaveValue("9:30 PM");
      expect(changes).not.toHaveBeenCalled();
    });
  });

  describe("before the script", () => {
    /** The page as the server sent it. */
    async function served(render_: () => ReturnType<typeof h>) {
      const root = document.createElement("div");
      document.body.append(root);
      root.innerHTML = await renderToString(createSSRApp({ render: render_ }));
      return root;
    }
    /** What a page's script does as it starts. */
    async function hydrate(root: HTMLElement, render_: () => ReturnType<typeof h>) {
      const app = createSSRApp({ render: render_ });
      const errors = vi.spyOn(console, "error").mockImplementation(() => {});
      app.mount(root);
      await nextTick();
      expect(errors).not.toHaveBeenCalled();
      expect(warn.mock.calls.filter(([text]: Array<unknown>) => String(text).includes("Hydration"))).toEqual([]);
      return app;
    }

    it("time-picker/before-script: is a native time field, with its limits and its name", async () => {
      await served(() => form({ modelValue: "09:30", min: "09:00", max: "17:00", required: true }));
      expect(input()).toHaveAttribute("type", "time");
      expect(input()).toHaveAttribute("min", "09:00");
      expect(input()).toHaveAttribute("max", "17:00");
      expect(input()).not.toHaveAttribute("role");
      expect(input()).toBeRequired();
      expect(button()).toBeNull();
      expect(list()).toBeNull();
      expect(line()).toBeEmptyDOMElement();
      expect(sent()).toEqual(["09:30"]);
      await fireEvent.update(input(), "10:30");
      expect(sent()).toEqual(["10:30"]);
    });

    it.each(["", "09:30"])("time-picker/keeps-early-time: over %j, a time entered before the script becomes the value, once", async (first) => {
      const changes = vi.fn();
      const app = () => form({ modelValue: first, "onUpdate:modelValue": changes });
      const root = await served(app);
      const field = input();
      await fireEvent.update(field, "21:30");
      const client = await hydrate(root, app);
      expect(changes).toHaveBeenCalledExactlyOnceWith("21:30");
      expect(input()).toBe(field);
      expect(field).toHaveAttribute("type", "text");
      expect(field).toHaveValue("9:30 PM");
      expect(sent()).toEqual(["21:30"]);
      client.unmount();
    });

    it("time-picker/keeps-early-time: takes one the browser gives with its seconds", async () => {
      const changes = vi.fn();
      const app = () => form({ "onUpdate:modelValue": changes });
      const root = await served(app);
      await fireEvent.update(input(), "21:30:00");
      expect(input()).toHaveValue("21:30:00");
      const client = await hydrate(root, app);
      expect(changes).toHaveBeenCalledExactlyOnceWith("21:30");
      expect(input()).toHaveValue("9:30 PM");
      client.unmount();
    });

    it("time-picker/keeps-early-time: each field on a page keeps its own", async () => {
      const app = () =>
        h("form", ["start", "end"].map((id) => h("label", [id, h(TimePicker, { id, name: id })])));
      const root = await served(app);
      const [start, end] = screen.getAllByLabelText<HTMLInputElement>(/start|end/);
      await fireEvent.update(start!, "09:30");
      await fireEvent.update(end!, "17:00");
      const client = await hydrate(root, app);
      expect(start).toHaveValue("9:30 AM");
      expect(end).toHaveValue("5:00 PM");
      expect(Object.fromEntries(new FormData(formOf()))).toEqual({ start: "09:30", end: "17:00" });
      client.unmount();
    });

    it("time-picker/keeps-early-time: one that's refused stays, with its error", async () => {
      const app = () => form({ max: "20:00" });
      const root = await served(app);
      await fireEvent.update(input(), "21:30");
      const client = await hydrate(root, app);
      expect(input()).toHaveValue("9:30 PM");
      expect(line()).toHaveTextContent("Enter 8:00 PM or earlier");
      expect(sent()).toEqual([""]);
      client.unmount();
    });

    it("time-picker/keeps-early-time: a cleared field stays empty, and an untouched one says nothing", async () => {
      const changes = vi.fn();
      const app = () => form({ modelValue: "09:30", "onUpdate:modelValue": changes });
      const root = await served(app);
      const client = await hydrate(root, app);
      expect(changes).not.toHaveBeenCalled();
      expect(input()).toHaveValue("9:30 AM");
      client.unmount();
      root.remove();

      const again = await served(app);
      await fireEvent.update(input(), "");
      const cleared = await hydrate(again, app);
      expect(changes).toHaveBeenCalledExactlyOnceWith("");
      expect(input()).toHaveValue("");
      cleared.unmount();
    });
  });

  describe("value and form", () => {
    it("time-picker/iso-times: every time in and out is HH:mm", async () => {
      const { user, changes } = await setup({ min: "09:00" }, "09:30");
      expect(input()).toHaveValue("9:30 AM");
      await enter(user, "9:30 PM");
      expect(changes).toHaveBeenCalledExactlyOnceWith("21:30");
    });

    it("time-picker/controllable: reports each change once, and is empty while the text isn't a time", async () => {
      const { user, changes, value } = await setup();
      await enter(user, "9");
      await enter(user, "9:00");
      expect(changes.mock.calls).toEqual([["09:00"]]);
      await enter(user, "nope");
      await enter(user, "nor this");
      expect(changes.mock.calls).toEqual([["09:00"], [""]]);
      value.value = "14:00";
      await nextTick();
      expect(input()).toHaveValue("2:00 PM");
      expect(changes).toHaveBeenCalledTimes(2);
    });

    it("time-picker/controllable: works unbound", async () => {
      render({ render: () => form() });
      await nextTick();
      await enter(userEvent.setup(), "9pm");
      expect(input()).toHaveValue("9:00 PM");
      expect(sent()).toEqual(["21:00"]);
    });

    it("time-picker/controllable: one the app sets past a limit stays, with its error at once", async () => {
      const { user, changes, value } = await setup({ max: "20:00" }, "21:30");
      expect(line()).toHaveTextContent("Enter 8:00 PM or earlier");
      expect(sent()).toEqual(["21:30"]);
      await user.click(input());
      await user.tab();
      expect(changes).not.toHaveBeenCalled();
      await enter(user, "9:00 PM");
      expect(value.value).toBe("");
      expect(sent()).toEqual([""]);
    });

    it("time-picker/submits-iso: sends the time when Enter follows the last key at once", async () => {
      const { user } = await setup();
      await enter(user, "nope");
      const got: Array<unknown> = [];
      formOf().addEventListener("submit", () => got.push(...sent()));
      // `change` and `submit` in one task, with no render between them.
      input().value = "9pm";
      input().dispatchEvent(new Event("input", { bubbles: true }));
      input().dispatchEvent(new Event("change", { bubbles: true }));
      formOf().requestSubmit();
      expect(got).toEqual(["21:00"]);
    });

    it.each(["en-US", "de-DE", "fa-IR"])("time-picker/submits-iso: in %s, sends HH:mm for a typed time and a picked one", async (locale) => {
      const { user } = await setup({ locale });
      await enter(user, "21:30");
      expect(sent()).toEqual(["21:30"]);
      await user.click(button());
      await user.click(option("22:00"));
      expect(sent()).toEqual(["22:00"]);
    });

    it("time-picker/submits-iso: disabled sends nothing, and a form it names gets it from outside", async () => {
      const { props } = await setup({ disabled: true }, "09:30");
      expect(sent()).toEqual([]);
      const other = document.createElement("form");
      other.id = "other";
      document.body.append(other);
      Object.assign(props, { disabled: false, form: "other" });
      await nextTick();
      expect(new FormData(other).getAll("time")).toEqual(["09:30"]);
    });

    it("time-picker/same-time: Intl is in the time zone the test asked for", () => {
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      expect(zone).toBe(process.env.TZ || zone);
    });

    it("time-picker/same-time: the hour daylight saving skips is typed, picked and sent as it is", async () => {
      vi.setSystemTime(new Date("2027-03-14T12:30:00Z"));
      const { user, value } = await setup();
      await enter(user, "2:30");
      expect([value.value, ...sent()]).toEqual(["02:30", "02:30"]);
      await enter(user, "");
      await user.click(button());
      await user.click(option("02:30"));
      expect([value.value, input().value, ...sent()]).toEqual(["02:30", "2:30 AM", "02:30"]);
    });

    it("time-picker/form-reset: a reset brings back the first value, and clears refused text", async () => {
      const { user, value } = await setup({}, "09:30");
      await enter(user, "9:30 PM");
      formOf().reset();
      await afterReset();
      expect([value.value, input().value, ...sent()]).toEqual(["09:30", "9:30 AM", "09:30"]);
      await enter(user, "nope");
      formOf().reset();
      await afterReset();
      expect(input()).toHaveValue("9:30 AM");
      expect(input()).not.toHaveAttribute("aria-invalid");
      expect(input().validationMessage).toBe("");
    });

    it("time-picker/form-reset: clears refused text when there was never a value", async () => {
      const { user } = await setup();
      await enter(user, "nope");
      formOf().reset();
      await afterReset();
      expect(input()).toHaveValue("");
      expect(line()).toHaveTextContent("For example, 9:30 PM");
    });

    it("time-picker/form-reset: another form's reset changes nothing, and neither does one the app stops", async () => {
      const { user, value } = await setup({}, "09:30");
      await enter(user, "9:30 PM");
      const other = document.createElement("form");
      document.body.append(other);
      other.reset();
      await afterReset();
      expect(value.value).toBe("21:30");
      formOf().addEventListener("reset", (event) => event.preventDefault());
      formOf().reset();
      await afterReset();
      expect(value.value).toBe("21:30");
    });

    it("time-picker/native-validity: an error is the input's own, stops the form, and then shows", async () => {
      const { user } = await setup();
      await user.type(input(), "9:75");
      expect(line()).not.toHaveAttribute("data-error");
      expect(formOf().checkValidity()).toBe(false);
      expect(input().validationMessage).toBe("Enter a real time, like 9:30 PM");
      await nextTick();
      expect(line()).toHaveTextContent("Enter a real time, like 9:30 PM");
    });

    it("time-picker/native-validity: stops an empty required field, and never a read-only or disabled one", async () => {
      const { props } = await setup({ required: true });
      expect(input().validity.valueMissing).toBe(true);
      Object.assign(props, { required: false, readonly: true, max: "08:00", modelValue: "09:30" });
      await nextTick();
      expect(formOf().checkValidity()).toBe(true);
      Object.assign(props, { readonly: false, disabled: true });
      await nextTick();
      expect(formOf().checkValidity()).toBe(true);
    });
  });

  describe("markup", () => {
    it("time-picker/works-in-field: a Field names it, describes it and marks it", async () => {
      render({
        render: () =>
          h(Field, { id: "time", label: NAME, hint: "We open at nine.", error: "Just taken", required: true, size: "lg" }, () =>
            h(TimePicker, { name: "time", id: "time" }),
          ),
      });
      await nextTick();
      const field = screen.getByRole("combobox", { name: NAME });
      expect(field).toHaveAccessibleDescription("We open at nine. Just taken For example, 9:30 PM");
      expect(field).toBeInvalid();
      expect(field).toBeRequired();
      expect(document.querySelector(".time-picker")).toHaveAttribute("data-size", "lg");
    });

    it("time-picker/root-attributes: classes and attributes land on the root, and id on the input", async () => {
      await setup({ class: "mine", "data-test": "x", style: "color: red" });
      const root = document.querySelector(".time-picker")!;
      expect(root).toHaveClass("mine");
      expect(root).toHaveAttribute("data-test", "x");
      expect(root).toHaveStyle({ color: "rgb(255, 0, 0)" });
      expect(root).not.toHaveAttribute("id");
      expect(input()).toHaveAttribute("id", "time");
    });

    it("time-picker/dev-warnings: warns about a missing name, bad times and a bad interval", async () => {
      const said = () => warn.mock.calls.map(([text]: Array<unknown>) => String(text)).filter((text: string) => text.startsWith("[TimePicker]"));
      const { unmount } = await setup({ min: "22:00", max: "06:00", unavailable: MEETINGS }, "23:00");
      expect(said()).toEqual([]);
      unmount();
      render(TimePicker, { props: { id: "a", modelValue: "9:30", min: "24:00", interval: 0, unavailable: [{ start: "10", end: "11:00" }] } });
      expect(said()).toEqual([
        expect.stringContaining("has no name"),
        expect.stringContaining('can\'t read its value, "9:30"'),
        expect.stringContaining('can\'t read its min, "24:00"'),
        expect.stringContaining('can\'t read its unavailable start, "10"'),
        expect.stringContaining("can't use an interval of 0"),
      ]);
      // It still works, with what it could read.
      await nextTick();
      expect(document.querySelectorAll('[role="option"]')).toHaveLength(48);
    });

    it("time-picker/combobox: is one native text input with the combobox role", async () => {
      await setup();
      const field = screen.getByRole("combobox", { name: NAME });
      expect(field.tagName).toBe("INPUT");
      expect(field).toHaveAttribute("type", "text");
      expect(field).toHaveAttribute("aria-autocomplete", "list");
      expect(field).toHaveAttribute("aria-controls", "time-panel");
      expect(list()).toHaveAttribute("role", "listbox");
    });

    it("time-picker/named: the input, the button, the list and each time have a name", async () => {
      const { user } = await setup({ unavailable: MEETINGS });
      await user.click(button());
      expect(screen.getByRole("combobox", { name: NAME })).toBe(input());
      expect(screen.getByRole("button", { name: "Show times" })).toBe(button());
      expect(screen.getByRole("listbox", { name: "Times" })).toBe(list());
      expect(screen.getByRole("option", { name: "9:30 AM" })).toBe(option("09:30"));
      expect(screen.getByRole("option", { name: "10:00 AM Team meeting" })).toBe(option("10:00"));
    });

    it("time-picker/described: the line comes after the app's own description", async () => {
      await setup({ "aria-describedby": "hint" });
      expect(input()).toHaveAttribute("aria-describedby", "hint time-message");
    });

    it("time-picker/invalid-state: is there only while an error shows", async () => {
      const { user } = await setup();
      expect(input()).not.toHaveAttribute("aria-invalid");
      await enter(user, "nope");
      expect(input()).toHaveAttribute("aria-invalid", "true");
      await enter(user, "9");
      expect(input()).not.toHaveAttribute("aria-invalid");
    });

    it("time-picker/not-live: the line isn't a live region", async () => {
      await setup();
      expect(line()).not.toHaveAttribute("aria-live");
      expect(line()).not.toHaveAttribute("role");
    });

    it("time-picker/active-option: names the highlighted time, and is gone with the highlight", async () => {
      const { user } = await setup();
      await user.click(input());
      expect(input()).not.toHaveAttribute("aria-activedescendant");
      await user.keyboard("{ArrowDown}");
      expect(input()).toHaveAttribute("aria-activedescendant", "time-option-0900");
      expect(option("09:00")).toHaveAttribute("data-active", "true");
      await user.keyboard("9");
      expect(input()).not.toHaveAttribute("aria-activedescendant");
      await user.keyboard("{ArrowDown}{Escape}");
      expect(input()).not.toHaveAttribute("aria-activedescendant");
    });

    it("time-picker/option-state: the field's time is selected, and each taken one disabled", async () => {
      await setup({ unavailable: MEETINGS }, "09:30");
      const having = (attribute: string) => options().filter((each) => each.getAttribute(attribute) === "true").map((each) => each.dataset.time);
      expect(having("aria-selected")).toEqual(["09:30"]);
      expect(having("aria-disabled")).toEqual(["10:00", "10:30", "14:00"]);
      expect(option("10:00")).toHaveAttribute("aria-selected", "false");
    });

    it("time-picker/option-state: the selected time is the one the text says, as people type", async () => {
      const { user, value } = await setup({}, "09:30");
      await user.click(input());
      await user.clear(input());
      await user.keyboard("10");
      expect(value.value).toBe("09:30");
      expect(options().filter((each) => each.getAttribute("aria-selected") === "true")).toEqual([option("10:00")]);
    });

    it("time-picker/readonly-plain: read-only has no list, no button and no combobox role, and sends its time", async () => {
      const { user } = await setup({ readonly: true }, "09:30");
      expect(screen.getByRole("textbox", { name: NAME })).toBe(input());
      expect(button()).toBeNull();
      expect(list()).toBeNull();
      await user.click(input());
      await user.keyboard("{ArrowDown}");
      expect(sent()).toEqual(["09:30"]);
    });

    it("time-picker/deterministic-dom: renders the same markup whatever the clock says, and never replaces the input", async () => {
      const { user, app, container } = await setup({}, "09:30");
      const plain = (html: string) => html.replaceAll(/--time-picker-v-[\d-]+/g, "");
      vi.setSystemTime(new Date("2030-07-01T23:59:00Z"));
      const other = render({ render: app });
      await nextTick();
      expect(plain(other.container.innerHTML)).toBe(plain(container.innerHTML));
      other.unmount();
      vi.useRealTimers();
      const field = input();
      await enter(user, "9pm");
      await user.click(button());
      await user.click(option("10:00"));
      expect(input()).toBe(field);
      expect(field).toHaveValue("10:00 AM");
    });

    it("time-picker/data-attributes: its parts have data-slot, each option its time, and the root its size", async () => {
      await setup({ size: "lg", max: "00:30" });
      const root = document.querySelector(".time-picker")!;
      expect(root).toHaveAttribute("data-size", "lg");
      const slots = [...root.querySelectorAll(":scope > [data-slot], :scope > [data-slot] > [data-slot]")].map((el) => el.getAttribute("data-slot"));
      expect(slots).toEqual(["field", "control", "arrow", "panel", "value", "message"]);
      expect(listed()).toEqual(["00:00", "00:30"]);
    });
  });
});
