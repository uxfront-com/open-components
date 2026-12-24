import { fireEvent, render, screen, waitFor, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, reactive, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import type { DateRange } from "../calendar/Calendar.vue";
import { addDays } from "../calendar/dates";
import Field from "../field/Field.vue";
import DatePicker from "./DatePicker.vue";
import { fieldText, readDate } from "./parse";

// jsdom has no Popover API, so these stand in for what the Popover needs, as its own tests do:
// showing and hiding, with `beforetoggle` at once and `toggle` a task later, a `popovertarget`
// button, and the close the browser makes after a press outside.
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
  document.addEventListener("pointerup", ({ target }) => {
    for (const el of shown) {
      if (!el.contains(target as Node) && !(target as Element).closest(`[popovertarget="${el.id}"]`)) {
        queueMicrotask(() => el.hidePopover());
      }
    }
  });
});

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  shown.clear();
  document.body.innerHTML = "";
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const TODAY = "2026-12-23";
const NAME = "Delivery date";
type Props = Record<string, unknown>;

/** A date with its label, or a range with its group's name, in a form. */
const form = (props: Props = {}) =>
  h("form", { onSubmit: (event: Event) => event.preventDefault() }, [
    props.range ? undefined : h("label", { for: "date" }, NAME),
    h(DatePicker, { id: "date", name: "date", today: TODAY, ...(props.range === true && { "aria-label": "Stay" }), ...props }),
    h("button", { type: "submit" }, "Send"),
  ]);

/** Renders one, with the script running, whose app holds the value, and whose props a test can change. */
async function setup(given: Props = {}, first: string | DateRange = given.range ? { start: "", end: "" } : "") {
  const value = ref<string | DateRange>(first);
  const props = reactive(given);
  const changes = vi.fn();
  const app = () =>
    form({
      ...props,
      modelValue: value.value,
      "onUpdate:modelValue": (next: string | DateRange) => {
        changes(next);
        value.value = next;
      },
    });
  const page = render({ render: app });
  // The native field turns into a text field once the script has started.
  await nextTick();
  return { value, props, changes, user: userEvent.setup(), app, ...page };
}

const inputs = () => screen.getAllByRole<HTMLInputElement>("textbox");
const input = () => screen.getByRole<HTMLInputElement>("textbox");
const start = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Start date" });
const end = () => screen.getByRole<HTMLInputElement>("textbox", { name: "End date" });
const line = () => document.getElementById("date-message")!;
const button = () => document.querySelector<HTMLButtonElement>('[data-slot="toggle"]')!;
const popup = () => document.querySelector<HTMLElement>(".popover")!;
const day = (date: string) => popup().querySelector<HTMLElement>(`[data-date="${date}"]`)!;
const formOf = () => document.querySelector("form")!;
const sent = () => new FormData(formOf()).getAll("date");

/** Opens the calendar and waits for focus to move in. */
async function openIt(user: ReturnType<typeof userEvent.setup>) {
  await user.click(button());
  await waitFor(() => expect(popup()).toContainElement(document.activeElement as HTMLElement));
}
/** The first value comes back a task after the reset. */
const afterReset = () =>
  new Promise((resolve) => {
    setTimeout(resolve, 5);
  });
const closed = () => waitFor(() => expect(popup()).toHaveAttribute("data-state", "closed"));
/** Types a date in place of the one there, and leaves the field. */
async function enter(user: ReturnType<typeof userEvent.setup>, el: HTMLElement, text: string) {
  await user.clear(el);
  if (text) {
    await user.type(el, text);
  }
  await fireEvent.blur(el);
  await user.click(document.body);
}

const CLOSED = [{ weekdays: [7], reason: "Closed on Sundays" }, { start: "2026-12-25", reason: "Closed for Christmas" }];

describe("DatePicker", () => {
  describe("typing", () => {
    it("date-picker/typing-works: takes a typed date, with no need for the calendar", async () => {
      const { user, value } = await setup();
      await user.tab();
      expect(input()).toHaveFocus();
      await user.keyboard("12/31/2026");
      await user.tab();
      expect(value.value).toBe("2026-12-31");
      expect(input()).toHaveValue("12/31/2026");
      expect(popup()).toHaveAttribute("data-state", "closed");
    });

    it("date-picker/says-format: shows an example under the field, and never as a placeholder", async () => {
      await setup();
      expect(line()).toHaveTextContent("For example, 12/31/2026");
      expect(input()).not.toHaveAttribute("placeholder");
    });

    it.each([
      ["en-US", "3/4/2026", "2026-03-04"],
      ["en-GB", "3/4/2026", "2026-04-03"],
      ["de-DE", "3.4.2026", "2026-04-03"],
      ["ko-KR", "2026. 3. 4.", "2026-03-04"],
      ["fa-IR", "۱۴۰۵/۱۰/۲", "2026-12-23"],
      ["fa-IR", "1405/10/2", "2026-12-23"],
      ["ar-EG", "٣١/١٢/٢٠٢٦", "2026-12-31"],
      ["th-TH", "31/12/2569", "2026-12-31"],
    ])("date-picker/locale-order: in %s, reads %s as %s", async (locale, text, date) => {
      const { user, value } = await setup({ locale });
      await enter(user, input(), text);
      expect(value.value).toBe(date);
      expect(input()).toHaveValue(fieldText(date, locale));
    });

    it.each([
      ["12/31/2026", "en-US"],
      ["12-31-2026", "en-US"],
      ["12.31.2026", "en-US"],
      ["12 31 2026", "en-US"],
      ["12312026", "en-US"],
      ["123126", "en-US"],
      ["12/31/26", "en-US"],
      ["Dec 31, 2026", "en-US"],
      ["31 december 2026", "en-US"],
      ["Thursday, December 31st, 2026", "en-US"],
      ["2026-12-31", "en-US"],
      ["2026/12/31", "en-US"],
      ["１２/３１/２０２６", "en-US"],
      ["2026-12-31", "de-DE"],
      ["31. Dezember 2026", "de-DE"],
      ["2026-12-31", "fa-IR"],
      ["2026-12-31", "am-ET-u-ca-ethiopic"],
      ["31 בדצמבר 2026", "he-IL"],
      ["31 tháng 12, 2026", "vi-VN"],
      ["2026年12月31日", "ja-JP"],
    ])("date-picker/forgiving-formats: reads %s in %s", (text, locale) => {
      expect(readDate(text, locale, { today: TODAY })).toBe("2026-12-31");
    });

    it("date-picker/forgiving-formats: reads YYYY-MM-DD in the language's own calendar, once it's centuries away in ours", () => {
      expect(readDate("1405-10-02", "fa-IR", { today: TODAY })).toBe(TODAY);
    });

    it("date-picker/forgiving-formats: reads a short year as the closest to today, inside the limits first", async () => {
      expect(readDate("1/2/85", "en-US", { today: TODAY })).toBe("1985-01-02");
      expect(readDate("1/2/85", "en-US", { today: TODAY, min: TODAY })).toBe("2085-01-02");
      expect(readDate("1/2/70", "en-US", { today: TODAY, max: TODAY })).toBe("1970-01-02");
    });

    it.each(["en-US", "en-GB", "de-DE", "fr-FR", "pl-PL", "ja-JP", "ko-KR", "ar-EG", "fa-IR", "th-TH", "hi-IN", "he-IL", "vi-VN"])(
      "date-picker/forgiving-formats: in %s, reads back every date it writes",
      (locale) => {
        for (let days = 0; days < 800; days += 13) {
          const date = addDays("2025-01-01", days);
          expect(readDate(fieldText(date, locale), locale, { today: TODAY })).toBe(date);
        }
      },
    );

    it.each([
      ["en-US", "2/30/2026", "Enter a real date, like 12/31/2026"],
      ["en-GB", "30/2/2026", "Enter a real date, like 31/12/2026"],
      ["de-DE", "30.2.2026", "Enter a real date, like 31.12.2026"],
      ["en-US", "31/12/2026", "Enter a real date, like 12/31/2026"],
      ["en-US", "1/0/2026", "Enter a real date, like 12/31/2026"],
      ["en-US", "0/1/2026", "Enter a real date, like 12/31/2026"],
      ["en-US", "tomorrow", "Enter a real date, like 12/31/2026"],
      ["en-US", "12/31", "Enter a real date, like 12/31/2026"],
      ["en-US", "ju 3 2026", "Enter a real date, like 12/31/2026"],
    ])("date-picker/never-guesses: in %s, %s is an error, and its text stays", async (locale, text, error) => {
      const { user, value } = await setup({ locale }, "2026-12-01");
      await enter(user, input(), text);
      expect(value.value).toBe("");
      expect(input()).toHaveValue(text);
      expect(line()).toHaveTextContent(error);
      expect(sent()).toEqual([""]);
    });

    it("date-picker/never-guesses: takes text of any length without hanging", async () => {
      const began = performance.now();
      for (const text of ["1".repeat(1e5), "a".repeat(1e5), "1/".repeat(5e4)]) {
        expect(readDate(text, "en-US", { today: TODAY })).toBeUndefined();
      }
      expect(performance.now() - began).toBeLessThan(2000);
    });

    it("date-picker/leaves-text-alone: changes nothing while people type, and never moves focus", async () => {
      const { user } = await setup({ range: true });
      await user.click(start());
      let typed = "";
      for (const key of "1-2-2027") {
        await user.keyboard(key);
        typed += key;
        expect(start()).toHaveValue(typed);
        expect(start()).toHaveFocus();
      }
    });

    it("date-picker/validate-late: shows an error once people leave, and takes it away once it's right", async () => {
      const { user } = await setup();
      await user.type(input(), "13/1/2026");
      expect(input()).not.toHaveAttribute("aria-invalid");
      await user.tab();
      expect(input()).toHaveAttribute("aria-invalid", "true");

      await user.clear(input());
      expect(input()).not.toHaveAttribute("aria-invalid");
      // The same text again fires no change, and it's as wrong as it was.
      await user.type(input(), "13/1/2026");
      await user.tab();
      expect(input()).toHaveAttribute("aria-invalid", "true");
      // It's still wrong on the next key, so it still says so.
      await user.type(input(), "{Backspace}");
      expect(input()).toHaveAttribute("aria-invalid", "true");
      expect(line()).toHaveTextContent("Enter a real date, like 12/31/2026");
      await user.clear(input());
      await user.type(input(), "12/1/2026");
      expect(input()).not.toHaveAttribute("aria-invalid");
      expect(line()).toHaveTextContent("For example, 12/31/2026");
    });

    it("date-picker/validate-late: leaving the start never marks an end people are still typing", async () => {
      const { user } = await setup({ range: true });
      await enter(user, start(), "12/28/2026");
      await user.type(end(), "12/2");
      expect(end()).not.toHaveAttribute("aria-invalid");
      await user.tab();
      expect(end()).toHaveAttribute("aria-invalid", "true");
      expect(start()).not.toHaveAttribute("aria-invalid");
    });

    it("date-picker/validate-late: an end before its start is no error while people type it", async () => {
      const { user } = await setup({ range: true });
      await enter(user, start(), "12/28/2026");
      await user.type(end(), "12/2/2026");
      expect(end()).not.toHaveAttribute("aria-invalid");
      expect(line()).toHaveTextContent("Monday, December 28, 2026");
      await user.tab();
      expect(end()).toHaveAttribute("aria-invalid", "true");
      expect(line()).toHaveTextContent("Enter an end date on or after the start date");
    });

    it.each([
      ["end", start, end],
      ["start", end, start],
    ])("date-picker/validate-late: once a missing %s is given, clearing it to type another shows no error", async (_, given, missing) => {
      const { user } = await setup({ range: true });
      await enter(user, given(), "12/28/2026");
      formOf().checkValidity();
      await nextTick();
      expect(missing()).toHaveAttribute("aria-invalid", "true");
      await enter(user, missing(), "12/28/2026");
      expect(missing()).not.toHaveAttribute("aria-invalid");
      await user.clear(missing());
      expect(missing()).toHaveFocus();
      expect(missing()).not.toHaveAttribute("aria-invalid");
      // The next check says it again.
      formOf().checkValidity();
      await nextTick();
      expect(missing()).toHaveAttribute("aria-invalid", "true");
    });

    it("date-picker/validate-late: a check that found a wrong end says nothing as people clear it", async () => {
      const { user } = await setup({ range: true, max: "2026-12-31" });
      await enter(user, start(), "12/28/2026");
      await enter(user, end(), "1/5/2050");
      formOf().checkValidity();
      await user.clear(end());
      expect(end()).not.toHaveAttribute("aria-invalid");
    });

    it("date-picker/reads-back: says the date in words, with its weekday", async () => {
      const { user } = await setup();
      await enter(user, input(), "12/31/2026");
      expect(line()).toHaveTextContent("Thursday, December 31, 2026");
    });

    it("date-picker/reads-back: says one end of a range, then both", async () => {
      const { user } = await setup({ range: true });
      await enter(user, start(), "12/28/2026");
      expect(line()).toHaveTextContent("Monday, December 28, 2026");
      await enter(user, end(), "12/31/2026");
      expect(line()).toHaveTextContent(/^December 28 – 31, 2026$/);
    });
  });

  describe("limits", () => {
    it.each([
      ["12/1/2026", "Enter 12/10/2026 or later"],
      ["1/20/2027", "Enter 1/10/2027 or earlier"],
      ["12/27/2026", "Closed on Sundays"],
      ["12/25/2026", "Closed for Christmas"],
    ])("date-picker/error-text: for %s, says %s", async (text, error) => {
      const { user, value } = await setup({ min: "2026-12-10", max: "2027-01-10", unavailable: CLOSED });
      await enter(user, input(), text);
      expect(line()).toHaveTextContent(error);
      expect(value.value).toBe("");
    });

    it("date-picker/error-look: an error is in words, beside its color", async () => {
      const { user } = await setup();
      await enter(user, input(), "nope");
      expect(line()).toHaveAttribute("data-error");
      expect(line()).toHaveTextContent("Enter a real date, like 12/31/2026");
    });

    it("date-picker/same-limits: refuses exactly the days the calendar does", async () => {
      const limits = { min: "2026-12-04", max: "2026-12-29", unavailable: [...CLOSED, { start: "2026-12-14", end: "2026-12-16", reason: "Full" }] };
      const { user, value } = await setup(limits);
      await openIt(user);
      const days = [...popup().querySelectorAll<HTMLElement>("[data-date]")];
      const refused = new Set([...popup().querySelectorAll<HTMLElement>('[data-date][aria-disabled="true"]')].map((el) => el.dataset.date));
      expect(days).toHaveLength(31);
      expect(refused).toContain("2026-12-15");
      for (const { dataset } of days) {
        await fireEvent.update(input(), fieldText(dataset.date!, "en-US"));
        await fireEvent.change(input());
        expect(value.value, dataset.date).toBe(refused.has(dataset.date) ? "" : dataset.date);
      }
    });

    it("date-picker/same-limits: a range can't run over a closed day, unless acrossUnavailable lets it", async () => {
      const { user, value, props } = await setup({ range: true, unavailable: CLOSED });
      await enter(user, start(), "12/24/2026");
      await enter(user, end(), "12/26/2026");
      expect(line()).toHaveTextContent("Some of these dates are unavailable");
      expect(value.value).toEqual({ start: "", end: "" });
      expect(end()).toHaveAttribute("aria-invalid", "true");

      props.acrossUnavailable = true;
      await nextTick();
      expect(line()).not.toHaveAttribute("data-error");
      await fireEvent.change(end());
      expect(value.value).toEqual({ start: "2026-12-24", end: "2026-12-26" });
    });

    it("date-picker/same-limits: checks a range of centuries at once", async () => {
      const { user } = await setup({ range: true, unavailable: CLOSED });
      await enter(user, start(), "1/1/1000");
      const began = performance.now();
      await enter(user, end(), "1/1/9000");
      expect(performance.now() - began).toBeLessThan(1500);
      expect(line()).toHaveTextContent("Some of these dates are unavailable");
    });

    it("date-picker/same-limits: a limit that changes while the page is open counts at once", async () => {
      const { props } = await setup({}, "2026-12-23");
      expect(input().validity.valid).toBe(true);
      props.max = "2026-12-10";
      await nextTick();
      expect(line()).toHaveTextContent("Enter 12/10/2026 or earlier");
      expect(input().validationMessage).toBe("Enter 12/10/2026 or earlier");

      props.max = "2026-12-31";
      await nextTick();
      expect(line()).toHaveTextContent("Wednesday, December 23, 2026");
      expect(input().validity.valid).toBe(true);
    });
  });

  describe("the calendar", () => {
    it("date-picker/opens-by-button: opens on the button, and never on focus or typing", async () => {
      const { user } = await setup();
      await user.click(input());
      await user.keyboard("12/3{ArrowDown}");
      expect(popup()).toHaveAttribute("data-state", "closed");
      await openIt(user);
      expect(popup()).toHaveAttribute("data-state", "open");
    });

    it.each([
      ["the picked day", {}, "2027-02-03", "2027-02-03"],
      ["today, with no date", {}, "", TODAY],
      ["the start of a range", { range: true }, { start: "2027-02-03", end: "2027-02-05" }, "2027-02-03"],
    ])("date-picker/opens-on-day: puts focus on %s", async (_, props, value, date) => {
      const { user } = await setup(props, value);
      await openIt(user);
      expect(day(date)).toHaveFocus();
    });

    it("date-picker/opens-on-day: opens on the date just typed, and on the one end typed", async () => {
      const { user } = await setup({ range: true });
      await enter(user, end(), "3/15/2027");
      await openIt(user);
      expect(day("2027-03-15")).toBeInTheDocument();
    });

    it.each([
      ["2 centuries past a limit", "1/5/2250"],
      ["a day past a limit", "1/16/2027"],
      ["on a closed day", "12/27/2026"],
    ])("date-picker/opens-on-day: a refused date isn't picked, so %s it opens on today", async (_, text) => {
      const { user } = await setup({ min: "2026-12-01", max: "2027-01-15", unavailable: CLOSED });
      await enter(user, input(), text);
      await openIt(user);
      expect(day(TODAY)).toHaveFocus();
    });

    it("date-picker/opens-on-day: a range that isn't right yet opens on the end that is", async () => {
      const { user } = await setup({ range: true, max: "2027-06-30" });
      await enter(user, start(), "1/5/2050");
      await openIt(user);
      expect(day(TODAY)).toHaveFocus();
      await user.keyboard("{Escape}");
      await closed();
      await enter(user, end(), "3/15/2027");
      await openIt(user);
      expect(day("2027-03-15")).toBeInTheDocument();
    });

    it("date-picker/opens-on-day: a value the app set past a limit is still the picked day", async () => {
      const { user } = await setup({ max: "2026-12-10" }, "2026-12-24");
      await openIt(user);
      expect(day("2026-12-24")).toHaveFocus();
    });

    it.each([
      ["xs", "sm"],
      ["md", "md"],
      ["xl", "lg"],
    ])("sizes the calendar with the field: %s has a calendar of %s", async (size, calendar) => {
      await setup({ size });
      expect(popup().querySelector(".calendar")).toHaveAttribute("data-size", calendar);
    });

    it("date-picker/closes-on-pick: closes on a picked day, and on the one that's already picked", async () => {
      const { user, value, changes } = await setup();
      await openIt(user);
      await user.click(day("2026-12-31"));
      await closed();
      expect(value.value).toBe("2026-12-31");
      expect(input()).toHaveValue("12/31/2026");

      await openIt(user);
      await user.keyboard("{Enter}");
      await closed();
      expect(changes).toHaveBeenCalledExactlyOnceWith("2026-12-31");
    });

    it("date-picker/closes-on-pick: a range closes on its second press", async () => {
      const { user, value, changes } = await setup({ range: true });
      await openIt(user);
      await user.click(day("2026-12-28"));
      await nextTick();
      expect(popup()).toHaveAttribute("data-state", "open");
      await user.click(day("2026-12-31"));
      await closed();
      expect(value.value).toEqual({ start: "2026-12-28", end: "2026-12-31" });
      expect([start().value, end().value]).toEqual(["12/28/2026", "12/31/2026"]);
      expect(changes).toHaveBeenCalledOnce();
    });

    it.each([
      ["a pick", () => day("2026-12-31").click()],
      ["Escape", () => userEvent.keyboard("{Escape}")],
      ["Close", () => within(popup()).getByRole("button", { name: "Close" }).click()],
    ])("date-picker/returns-focus: focus is on the button after %s", async (_, close) => {
      const { user } = await setup();
      await openIt(user);
      await close();
      await closed();
      expect(button()).toHaveFocus();
    });

    // Safari doesn't focus a button on a press, and neither does click() here.
    it("date-picker/returns-focus: the button takes focus on a press, so there's one to come back to", async () => {
      await setup();
      button().click();
      expect(button()).toHaveFocus();
    });

    it("date-picker/outside-press: a press outside closes it, and leaves focus there", async () => {
      const { user } = await setup();
      await openIt(user);
      await user.click(screen.getByRole("button", { name: "Send" }));
      await closed();
      expect(screen.getByRole("button", { name: "Send" })).toHaveFocus();
    });

    it("date-picker/unavailable-stays-open: pressing a closed day keeps it open, with its reason", async () => {
      const { user, value } = await setup({ unavailable: CLOSED });
      await openIt(user);
      await user.click(day("2026-12-25"));
      await nextTick();
      expect(popup()).toHaveAttribute("data-state", "open");
      expect(popup()).toHaveTextContent("Closed for Christmas");
      expect(value.value).toBe("");
    });
  });

  describe("a range", () => {
    it("date-picker/range-labels: each end has an input with a visible label", async () => {
      await setup({ range: true });
      expect(inputs().map((el) => el.labels?.[0]?.textContent)).toEqual(["Start date", "End date"]);
      expect(inputs().map((el) => el.id)).toEqual(["date", "date-end"]);
    });

    it.each(["start", "end"])("date-picker/range-order: an end before its start is wrong on the end, whether people left the %s last", async (last) => {
      const { user, value } = await setup({ range: true });
      const steps: Array<[() => HTMLElement, string]> = [[start, "12/31/2026"], [end, "12/28/2026"]];
      for (const [el, text] of last === "end" ? steps : steps.toReversed()) {
        await enter(user, el(), text);
      }
      expect(line()).toHaveTextContent("Enter an end date on or after the start date");
      expect(end()).toHaveAttribute("aria-invalid", "true");
      expect(start()).not.toHaveAttribute("aria-invalid");
      expect([start().value, end().value]).toEqual(["12/31/2026", "12/28/2026"]);
      expect(value.value).toEqual({ start: "", end: "" });
    });

    it.each([
      ["end", start, end, "Enter an end date"],
      ["start", end, start, "Enter a start date"],
    ])("date-picker/range-missing: stops the form, and says the %s is missing once it's checked", async (_, given, missing, error) => {
      const { user } = await setup({ range: true });
      await enter(user, given(), "12/28/2026");
      expect(formOf().matches(":invalid")).toBe(true);
      expect(line()).toHaveTextContent("Monday, December 28, 2026");
      expect(formOf().reportValidity()).toBe(false);
      await nextTick();
      expect(line()).toHaveTextContent(error);
      expect(missing()).toHaveAttribute("aria-invalid", "true");
      expect(given()).not.toHaveAttribute("aria-invalid");
    });

    it("date-picker/range-abandoned: a calendar closed halfway changes nothing, and starts fresh", async () => {
      const { user, changes } = await setup({ range: true });
      await openIt(user);
      await user.click(day("2026-12-28"));
      await user.keyboard("{Escape}");
      await closed();
      expect(changes).not.toHaveBeenCalled();
      expect(start()).toHaveValue("");

      await openIt(user);
      expect(popup().querySelector("[data-picking]")).toBeNull();
      expect(day(TODAY)).toHaveFocus();
    });
  });

  describe("language", () => {
    it("date-picker/language: the line has its language, and labels are the app's", async () => {
      await setup({ locale: "de-DE", labels: { example: "Zum Beispiel {date}", open: "Datum wählen" } });
      expect(line()).toHaveAttribute("lang", "de-DE");
      expect(line()).toHaveTextContent("Zum Beispiel 31.12.2026");
      expect(button()).toHaveAccessibleName("Datum wählen");
    });

    it("date-picker/language: a new locale writes the same date again", async () => {
      const { props, value, changes } = await setup({}, "2026-12-23");
      props.locale = "en-GB";
      await nextTick();
      expect(input()).toHaveValue("23/12/2026");
      expect(input().validationMessage).toBe("");
      expect(line()).toHaveTextContent(/^Wednesday,? 23 December 2026$/);
      expect(value.value).toBe("2026-12-23");
      expect(changes).not.toHaveBeenCalled();
    });

    it("date-picker/language: a new locale writes both ends of a range again", async () => {
      const { props } = await setup({ range: true }, { start: "2026-12-05", end: "2026-12-07" });
      props.locale = "en-GB";
      await nextTick();
      expect([start().value, end().value]).toEqual(["05/12/2026", "07/12/2026"]);
      expect(formOf().checkValidity()).toBe(true);
    });

    it("date-picker/language: a new locale keeps a refused date's day, and text that isn't a date", async () => {
      const { user, props } = await setup({ range: true, max: "2026-12-10" });
      await enter(user, start(), "12/11/2026");
      await enter(user, end(), "soon");
      props.locale = "en-GB";
      await nextTick();
      expect([start().value, end().value]).toEqual(["11/12/2026", "soon"]);
      expect(line()).toHaveTextContent("Enter 10/12/2026 or earlier");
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
    const native = (id: string) => document.getElementById(id) as HTMLInputElement;

    it("date-picker/before-script: is a native date field, with its limits and its name", async () => {
      await served(() => form({ modelValue: "2026-12-23", min: "2026-12-01", max: "2026-12-31", required: true }));
      expect(native("date")).toHaveAttribute("type", "date");
      expect(native("date")).toHaveAttribute("min", "2026-12-01");
      expect(native("date")).toHaveAttribute("max", "2026-12-31");
      expect(native("date")).toBeRequired();
      expect(button()).toBeNull();
      expect(popup()).toBeNull();
      expect(line()).toBeEmptyDOMElement();
      expect(sent()).toEqual(["2026-12-23"]);

      await fireEvent.update(native("date"), "2026-12-24");
      expect(sent()).toEqual(["2026-12-24"]);
    });

    it("date-picker/before-script: a range is two of them, under one name", async () => {
      await served(() => form({ range: true, modelValue: { start: "2026-12-23", end: "2026-12-24" } }));
      expect(native("date-end")).toHaveAttribute("type", "date");
      expect(sent()).toEqual(["2026-12-23", "2026-12-24"]);
    });

    it("date-picker/keeps-early-date: a date entered before the script becomes the value, once", async () => {
      const changes = vi.fn();
      const app = () => form({ "onUpdate:modelValue": changes });
      const root = await served(app);
      const field = native("date");
      await fireEvent.update(field, "2026-12-31");
      const client = await hydrate(root, app);
      expect(changes).toHaveBeenCalledExactlyOnceWith("2026-12-31");
      expect(native("date")).toBe(field);
      expect(field).toHaveAttribute("type", "text");
      expect(field).toHaveValue("12/31/2026");
      expect(line()).toHaveTextContent("Thursday, December 31, 2026");
      expect(sent()).toEqual(["2026-12-31"]);
      client.unmount();
    });

    it("date-picker/keeps-early-date: keeps both ends of a range", async () => {
      const changes = vi.fn();
      const app = () => form({ range: true, modelValue: { start: "", end: "" }, "onUpdate:modelValue": changes });
      const root = await served(app);
      await fireEvent.update(native("date"), "2026-12-28");
      await fireEvent.update(native("date-end"), "2026-12-31");
      const client = await hydrate(root, app);
      expect(changes).toHaveBeenCalledExactlyOnceWith({ start: "2026-12-28", end: "2026-12-31" });
      client.unmount();
    });

    it("date-picker/keeps-early-date: one that's refused stays, with its error", async () => {
      const app = () => form({ unavailable: CLOSED });
      const root = await served(app);
      await fireEvent.update(native("date"), "2026-12-25");
      const client = await hydrate(root, app);
      expect(native("date")).toHaveValue("12/25/2026");
      expect(line()).toHaveTextContent("Closed for Christmas");
      expect(sent()).toEqual([""]);
      client.unmount();
    });

    it("date-picker/keeps-early-date: a cleared field stays empty, and an untouched one says nothing", async () => {
      const changes = vi.fn();
      const app = () => form({ modelValue: "2026-12-23", "onUpdate:modelValue": changes });
      const root = await served(app);
      const client = await hydrate(root, app);
      expect(changes).not.toHaveBeenCalled();
      expect(native("date")).toHaveValue("12/23/2026");
      client.unmount();
      root.remove();

      const again = await served(app);
      await fireEvent.update(native("date"), "");
      const cleared = await hydrate(again, app);
      expect(changes).toHaveBeenCalledExactlyOnceWith("");
      cleared.unmount();
    });
  });

  describe("value and form", () => {
    it("date-picker/iso-dates: every date in and out is YYYY-MM-DD", async () => {
      const { user, changes } = await setup({ locale: "de-DE", min: "2026-12-01" }, "2026-12-24");
      expect(input()).toHaveValue("24.12.2026");
      await enter(user, input(), "31.12.2026");
      expect(changes).toHaveBeenCalledExactlyOnceWith("2026-12-31");
    });

    it("date-picker/controllable: reports each change once, and is empty while the text isn't a date", async () => {
      const { user, changes, value } = await setup({}, "2026-12-24");
      await enter(user, input(), "12/31/2026");
      await enter(user, input(), "Dec 31 2026");
      expect(changes.mock.calls).toEqual([["2026-12-31"]]);
      await enter(user, input(), "nope");
      await enter(user, input(), "nope again");
      expect(changes.mock.calls).toEqual([["2026-12-31"], [""]]);

      value.value = "2027-01-02";
      await nextTick();
      expect(input()).toHaveValue("1/2/2027");
      expect(line()).toHaveTextContent("Saturday, January 2, 2027");
      expect(changes).toHaveBeenCalledTimes(2);
    });

    it("date-picker/controllable: works unbound", async () => {
      render({ render: () => form() });
      await nextTick();
      await enter(userEvent.setup(), input(), "12/31/2026");
      expect(line()).toHaveTextContent("Thursday, December 31, 2026");
      expect(sent()).toEqual(["2026-12-31"]);
    });

    it("date-picker/controllable: a value past a limit stays, with its error at once", async () => {
      const { changes } = await setup({ max: "2026-12-10" }, "2026-12-24");
      expect(input()).toHaveValue("12/24/2026");
      expect(line()).toHaveTextContent("Enter 12/10/2026 or earlier");
      expect(input()).toBeInvalid();
      expect(sent()).toEqual(["2026-12-24"]);
      expect(changes).not.toHaveBeenCalled();
    });

    it("date-picker/controllable: shows an end the app changes in place, in a range people typed too", async () => {
      const { user, value } = await setup({ range: true });
      await enter(user, start(), "12/24/2026");
      await enter(user, end(), "12/26/2026");
      (value.value as DateRange).start = "2026-12-20";
      await nextTick();
      expect(start()).toHaveValue("12/20/2026");
      expect(sent()).toEqual(["2026-12-20", "2026-12-26"]);
    });

    it("date-picker/controllable: a preset set while the calendar is halfway through a range wins", async () => {
      const { user, value } = await setup({ range: true });
      await openIt(user);
      await user.click(day("2026-12-28"));
      value.value = { start: "2027-01-04", end: "2027-01-08" };
      await nextTick();
      expect([start().value, end().value]).toEqual(["1/4/2027", "1/8/2027"]);
      expect(sent()).toEqual(["2027-01-04", "2027-01-08"]);
    });

    it.each(["en-US", "de-DE", "fa-IR", "ar-EG"])("date-picker/submits-iso: sends YYYY-MM-DD in %s", async (locale) => {
      await setup({ locale }, "2026-12-31");
      expect(sent()).toEqual(["2026-12-31"]);
    });

    it("date-picker/submits-iso: sends the date when Enter follows the last digit at once", async () => {
      let data: Array<FormDataEntryValue> = [];
      await setup({ max: "2026-12-31" }, "2027-05-05");
      formOf().addEventListener("submit", () => (data = sent()));
      // Enter fires `change` and submits in one task, before any render.
      input().value = "12/30/2026";
      input().dispatchEvent(new Event("input", { bubbles: true }));
      input().dispatchEvent(new Event("change", { bubbles: true }));
      formOf().requestSubmit();
      expect(data).toEqual(["2026-12-30"]);
    });

    it("date-picker/submits-iso: never sends the old date once the text is another", async () => {
      const { user } = await setup({}, "2026-12-24");
      await user.type(input(), "{Backspace}");
      expect(sent()).not.toEqual(["2026-12-24"]);
    });

    it("date-picker/submits-iso: a range sends both ends under one name, read-only sends, disabled doesn't", async () => {
      const { props } = await setup({ range: true }, { start: "2026-12-28", end: "2026-12-31" });
      expect(sent()).toEqual(["2026-12-28", "2026-12-31"]);
      props.readonly = true;
      await nextTick();
      expect(button()).toBeNull();
      expect(sent()).toEqual(["2026-12-28", "2026-12-31"]);
      props.readonly = false;
      props.disabled = true;
      await nextTick();
      expect(button()).toBeDisabled();
      expect(sent()).toEqual([]);
    });

    it("date-picker/submits-iso: sends its dates to the form it names, from outside it", async () => {
      const values = { modelValue: { start: "2026-12-28", end: "2026-12-31" }, "aria-label": "Stay" };
      render({
        render: () => [h("form", { id: "booking" }), h(DatePicker, { id: "date", name: "date", form: "booking", range: true, ...values })],
      });
      await nextTick();
      expect(sent()).toEqual(["2026-12-28", "2026-12-31"]);
    });

    it("date-picker/same-date: Intl is in the time zone the test asked for", async () => {
      const zone = process.env.TZ;
      expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(zone || Intl.DateTimeFormat().resolvedOptions().timeZone);
    });

    it("date-picker/same-date: the same date is typed, picked and sent", async () => {
      const { user, value } = await setup();
      await enter(user, input(), "12/31/2026");
      expect([value.value, ...sent()]).toEqual(["2026-12-31", "2026-12-31"]);
      await enter(user, input(), "");
      expect(value.value).toBe("");
      await openIt(user);
      await user.click(day("2026-12-31"));
      await closed();
      expect([value.value, ...sent()]).toEqual(["2026-12-31", "2026-12-31"]);
    });

    it("date-picker/form-reset: a reset brings back the first value", async () => {
      const { user, value, changes } = await setup({}, "2026-12-24");
      await enter(user, input(), "12/31/2026");
      changes.mockClear();
      formOf().reset();
      await waitFor(() => expect(input()).toHaveValue("12/24/2026"));
      expect(value.value).toBe("2026-12-24");
      expect(sent()).toEqual(["2026-12-24"]);
      expect(changes).toHaveBeenCalledExactlyOnceWith("2026-12-24");
    });

    it("date-picker/form-reset: clears refused text and its error, with a value that never changed", async () => {
      const { user } = await setup();
      await enter(user, input(), "nope");
      formOf().reset();
      await waitFor(() => expect(line()).toHaveTextContent("For example, 12/31/2026"));
      expect(input()).toHaveValue("");
      expect(input()).toBeValid();
    });

    it("date-picker/form-reset: keeps the first value when nothing changed", async () => {
      const { changes } = await setup({}, "2026-12-24");
      formOf().reset();
      await afterReset();
      expect(input()).toHaveValue("12/24/2026");
      expect(changes).not.toHaveBeenCalled();
    });

    it("date-picker/form-reset: brings back a range the app changed in place, each time", async () => {
      const first = { start: "2026-12-24", end: "2026-12-26" };
      const { value } = await setup({ range: true }, { ...first });
      for (const start of ["2026-12-20", "2026-12-21"]) {
        (value.value as DateRange).start = start;
        await nextTick();
        formOf().reset();
        await waitFor(() => expect(value.value).toEqual(first));
      }
    });

    it("date-picker/form-reset: says nothing when a range has its first dates, in another object", async () => {
      const { value, changes } = await setup({ range: true }, { start: "2026-12-24", end: "2026-12-26" });
      value.value = { start: "2026-12-24", end: "2026-12-26" };
      await nextTick();
      formOf().reset();
      await afterReset();
      expect(changes).not.toHaveBeenCalled();
    });

    it("date-picker/form-reset: another form's reset changes nothing, and neither does one the app stops", async () => {
      const { user, value } = await setup({}, "2026-12-24");
      await enter(user, input(), "12/31/2026");
      const other = document.createElement("form");
      document.body.append(other);
      other.reset();
      await afterReset();
      expect(value.value).toBe("2026-12-31");
      formOf().addEventListener("reset", (event) => event.preventDefault());
      formOf().reset();
      await afterReset();
      expect(value.value).toBe("2026-12-31");
      expect(input()).toHaveValue("12/31/2026");
    });

    it("date-picker/native-validity: an error is the input's own, and stops the form", async () => {
      const { user } = await setup({ max: "2026-12-10" });
      await enter(user, input(), "12/24/2026");
      expect(input().validationMessage).toBe("Enter 12/10/2026 or earlier");
      expect(formOf().checkValidity()).toBe(false);
      await enter(user, input(), "12/9/2026");
      expect(formOf().checkValidity()).toBe(true);
    });

    it("date-picker/native-validity: stops an empty required field, and never a read-only or disabled one", async () => {
      const { props, value } = await setup({ required: true });
      expect(formOf().checkValidity()).toBe(false);
      props.required = false;
      props.max = "2026-12-10";
      props.readonly = true;
      value.value = "2026-12-24";
      await nextTick();
      expect(formOf().checkValidity()).toBe(true);
      expect(line()).toHaveTextContent("Thursday, December 24, 2026");
      expect(input()).not.toHaveAttribute("aria-invalid");
    });
  });

  describe("markup", () => {
    it("date-picker/works-in-field: a Field names it, describes it and marks it", async () => {
      render({
        render: () =>
          h(Field, { id: "date", label: NAME, hint: "We deliver by noon.", error: "Pick another day", required: true, size: "lg" }, () =>
            h(DatePicker, { name: "date", id: "date", today: TODAY }),
          ),
      });
      await nextTick();
      const field = screen.getByRole("textbox", { name: NAME });
      expect(field).toHaveAccessibleDescription("We deliver by noon. Pick another day For example, 12/31/2026");
      expect(field).toBeInvalid();
      expect(field).toBeRequired();
      expect(document.querySelector(".date-picker")).toHaveAttribute("data-size", "lg");
    });

    it("date-picker/root-attributes: classes and attributes land on the root, and id on the first input", async () => {
      await setup({ class: "mine", "data-test": "x", style: "color: red", title: "Hi" });
      const root = document.querySelector(".date-picker")!;
      expect(root).toHaveClass("mine");
      expect(root).toHaveAttribute("data-test", "x");
      expect(root).toHaveAttribute("title", "Hi");
      expect(root).not.toHaveAttribute("id");
      expect(input()).toHaveAttribute("id", "date");
    });

    it("date-picker/dev-warnings: warns about a missing name, bad dates and the wrong shape", async () => {
      const said = () => warn.mock.calls.map(([text]: Array<unknown>) => String(text)).filter((text: string) => text.startsWith("[DatePicker]"));
      const { unmount } = await setup({ range: false });
      expect(said()).toEqual([]);
      unmount();
      render(DatePicker, { props: { id: "a", modelValue: "12/31/2026", min: "2026-02-30" } });
      render(DatePicker, { props: { id: "b", modelValue: "2026-12-31", range: true, min: "2027-01-01", max: "2026-01-01" } });
      expect(said()).toEqual([
        expect.stringContaining("has no name"),
        expect.stringContaining('can\'t read min="2026-02-30"'),
        expect.stringContaining('can\'t read its value, "12/31/2026"'),
        expect.stringContaining("has no name for its two dates"),
        expect.stringContaining("has a min, 2027-01-01, after its max, 2026-01-01"),
        expect.stringContaining('can\'t read its value, "2026-12-31": pass { start, end }'),
      ]);
    });

    it("date-picker/text-input: each date is one native text input", async () => {
      await setup({ range: true });
      expect(inputs()).toHaveLength(2);
      for (const el of inputs()) {
        expect(el).toHaveAttribute("type", "text");
        expect(el).not.toHaveAttribute("role");
      }
      expect(screen.queryByRole("combobox")).toBeNull();
      expect(screen.queryByRole("spinbutton")).toBeNull();
    });

    it("date-picker/named: an input takes its label, and a range is a named group", async () => {
      const { unmount } = await setup();
      expect(input()).toHaveAccessibleName(NAME);
      unmount();
      await setup({ range: true });
      const group = screen.getByRole("group", { name: "Stay" });
      expect(within(group).getByRole("textbox", { name: "Start date" })).toBe(start());
    });

    it("date-picker/described: the line comes after the app's own description, on each input", async () => {
      await setup({ range: true, "aria-describedby": "hint" });
      for (const el of inputs()) {
        expect(el).toHaveAttribute("aria-describedby", "hint date-message");
      }
      expect(line()).toHaveAttribute("id", "date-message");
    });

    it("date-picker/invalid-state: is on the end that's wrong, only while its error shows", async () => {
      const { user } = await setup({ range: true });
      await enter(user, start(), "nope");
      expect(start()).toHaveAttribute("aria-invalid", "true");
      expect(end()).not.toHaveAttribute("aria-invalid");
      await enter(user, start(), "12/28/2026");
      expect(start()).not.toHaveAttribute("aria-invalid");
    });

    it("date-picker/not-live: the line isn't a live region", async () => {
      await setup();
      expect(line()).not.toHaveAttribute("aria-live");
      expect(line()).not.toHaveAttribute("role");
    });

    it("date-picker/button-name: says what it does, then the date in full", async () => {
      const { value } = await setup();
      expect(button()).toHaveAccessibleName("Choose date");
      value.value = "2026-12-31";
      await nextTick();
      expect(button()).toHaveAccessibleName("Change date, Thursday, December 31, 2026");
    });

    it("date-picker/button-popup: is a native button after the inputs that says it opens a dialog", async () => {
      await setup({ range: true });
      expect(button().tagName).toBe("BUTTON");
      expect(button()).toHaveAttribute("type", "button");
      expect(button()).toHaveAttribute("aria-haspopup", "dialog");
      expect(end().compareDocumentPosition(button())).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });

    it("date-picker/popup-named: the popup is a dialog with a name", async () => {
      const { user } = await setup();
      await openIt(user);
      expect(screen.getByRole("dialog", { name: "Choose date" })).toBe(popup());
    });

    it("date-picker/deterministic-dom: renders the same markup, and never replaces an input", async () => {
      const { user, app, container } = await setup({}, "2026-12-24");
      const other = render({ render: app });
      await nextTick();
      expect(other.container.innerHTML.replaceAll(/popover-v-[\d-]+/g, "")).toBe(container.innerHTML.replaceAll(/popover-v-[\d-]+/g, ""));
      other.unmount();
      const field = input();
      await enter(user, field, "12/31/2026");
      await openIt(user);
      await user.click(day("2026-12-30"));
      await closed();
      expect(input()).toBe(field);
      expect(field).toHaveValue("12/30/2026");
    });

    it("date-picker/data-attributes: its parts have data-slot, and the root its size and range", async () => {
      await setup({ range: true, size: "lg" });
      const root = document.querySelector(".date-picker")!;
      expect(root).toHaveAttribute("data-size", "lg");
      expect(root).toHaveAttribute("data-range", "");
      const slots = [...root.querySelectorAll(":scope > [data-slot], :scope > [data-slot] > [data-slot]")].map((el) => el.getAttribute("data-slot"));
      expect(slots).toEqual(["field", "name", "control", "separator", "name", "control", "toggle", "value", "value", "message"]);
    });
  });
});
