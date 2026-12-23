import { fireEvent, render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MockInstance } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Calendar from "./Calendar.vue";
import type { DateRange, UnavailableDates } from "./Calendar.vue";
import { firstDayOf, isDate, localToday, monthsOfYear, monthStart, moveMonths, moveYears, yearName, yearsBetween } from "./dates";

type Props = Record<string, unknown>;

const TODAY = "2026-12-21";
const PERSIAN = "fa-IR";
const HEBREW = "he-IL-u-ca-hebrew";

/** A Calendar bound to refs, the way a page binds it, with every change it reports. */
function mount(props: Props = {}, start: { value?: string | DateRange; month?: string } = {}) {
  const value = ref(start.value);
  const month = ref(start.month);
  const given = ref<Props>(props);
  const values: Array<unknown> = [];
  const months: Array<unknown> = [];
  const view = render({
    render: () =>
      h(Calendar, {
        label: "Delivery date",
        today: TODAY,
        ...given.value,
        modelValue: value.value,
        "onUpdate:modelValue": (next: string | DateRange | undefined) => {
          values.push(next);
          value.value = next;
        },
        month: month.value,
        "onUpdate:month": (next: string | undefined) => {
          months.push(next);
          month.value = next;
        },
      }),
  });
  return { ...view, given, month, months, value, values };
}

const button = (date: string) => document.querySelector<HTMLElement>(`[data-date="${date}"]`)!;
const cell = (date: string) => button(date).parentElement!;
const nameOf = (date: string) => button(date).getAttribute("aria-label");
const shownDates = () => [...document.querySelectorAll<HTMLElement>("[data-date]")].map((day) => day.dataset.date);
const titles = () => screen.getAllByRole("grid").map((grid) => grid.getAttribute("aria-label"));
const stops = () => [...document.querySelectorAll<HTMLElement>('[data-date][tabindex="0"]')].map((day) => day.dataset.date);
const message = () => document.querySelector('[data-slot="message"]')!.textContent;
const focusedDate = () => (document.activeElement as HTMLElement).dataset.date;
const press = (date: string) => userEvent.click(button(date));
const previous = () => screen.getByRole("button", { name: "Previous month" });
const next = () => screen.getByRole("button", { name: "Next month" });
const announced = () => [...document.querySelectorAll('[role="status"] > div')].map((node) => node.textContent);

/** Presses keys on a day, then says where focus is. */
async function keys(from: string | undefined, typed: string) {
  if (from) {
    button(from).focus();
  }
  await userEvent.keyboard(typed);
  return focusedDate();
}
// Whether the Calendar takes a key pressed on a day. One it leaves goes on to the page.
const takes = (date: string, key: string, init: KeyboardEventInit = {}) =>
  !button(date).dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }));

const SUNDAYS: UnavailableDates = { weekdays: [7], reason: "Closed on Sundays" };
const BOOKED: UnavailableDates = { start: "2026-12-12", reason: "Fully booked", booked: true };

let warn: MockInstance<typeof console.warn>;

beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  warn.mockRestore();
  vi.useRealTimers();
  document.documentElement.removeAttribute("style");
  document.querySelectorAll('[role="status"]').forEach((region) => region.replaceChildren());
});

describe("Calendar", () => {
  describe("roles, names and states", () => {
    it("calendar/group-named: is a group, named by its label or by a heading", () => {
      render({
        render: () => [
          h("h2", { id: "heading" }, "Check-in"),
          h(Calendar, { today: TODAY, "aria-labelledby": "heading" }),
          h(Calendar, { today: TODAY, label: "Delivery date" }),
        ],
      });
      expect(screen.getByRole("group", { name: "Check-in" })).toBeInTheDocument();
      expect(screen.getByRole("group", { name: "Delivery date" })).toBeInTheDocument();
    });

    it("calendar/grid-named: names each grid by its month and year", () => {
      mount({ months: 2 });
      expect(screen.getByRole("grid", { name: "December 2026" })).toBeInTheDocument();
      expect(screen.getByRole("grid", { name: "January 2027" })).toBeInTheDocument();
    });

    it("calendar/day-name: says the weekday and the date, then the states, then why it's unavailable", () => {
      mount({ unavailable: [SUNDAYS] }, { value: TODAY });
      expect(nameOf("2026-12-23")).toBe("Wednesday, December 23, 2026");
      expect(nameOf(TODAY)).toBe("Monday, December 21, 2026, today, selected");
      expect(nameOf("2026-12-20")).toBe("Sunday, December 20, 2026. Closed on Sundays");
      expect(within(cell(TODAY)).getByRole("button", { name: /^Monday, December 21/ })).toHaveTextContent(/^21$/);
    });

    it("calendar/day-name: says a day's place in a range", () => {
      mount({ range: true }, { value: { start: "2026-12-08", end: "2026-12-10" } });
      expect(["2026-12-08", "2026-12-09", "2026-12-10"].map(nameOf)).toEqual([
        "Tuesday, December 8, 2026, start of range",
        "Wednesday, December 9, 2026, in range",
        "Thursday, December 10, 2026, end of range",
      ]);
    });

    it("calendar/weekdays-hidden: hides the weekday row, which every day's name has", () => {
      mount();
      const row = document.querySelector("thead")!;
      expect(row).toHaveAttribute("aria-hidden", "true");
      expect(row.textContent).toBe("SunMonTueWedThuFriSat");
      expect(screen.queryByRole("columnheader")).toBeNull();
    });

    it("calendar/selected-state: gives every day's cell aria-selected, and a range's grid aria-multiselectable", () => {
      const { unmount } = mount({}, { value: "2026-12-23" });
      expect(document.querySelectorAll("td[aria-selected]")).toHaveLength(31);
      expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(1);
      expect(cell("2026-12-23")).toHaveAttribute("aria-selected", "true");
      expect(screen.getByRole("grid")).not.toHaveAttribute("aria-multiselectable");
      unmount();
      mount({ range: true }, { value: { start: "2026-12-23", end: "2026-12-25" } });
      expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(3);
      expect(screen.getByRole("grid")).toHaveAttribute("aria-multiselectable", "true");
    });

    it("calendar/today-state: marks today's cell alone with aria-current", () => {
      mount();
      expect([...document.querySelectorAll("[aria-current]")]).toEqual([cell(TODAY)]);
      expect(cell(TODAY)).toHaveAttribute("aria-current", "date");
    });

    it("calendar/data-attributes: puts the state in attributes", async () => {
      mount({ range: true, months: 1, unavailable: [BOOKED] }, { value: { start: "2026-12-01", end: "2026-12-03" } });
      const root = screen.getByRole("group");
      expect(root).toHaveAttribute("data-size", "md");
      expect(root).toHaveAttribute("data-range", "");
      expect(root).not.toHaveAttribute("data-picking");
      expect(["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04"].map((date) => cell(date).dataset.range)).toEqual(["start", "middle", "end", undefined]);
      expect(button("2026-12-12")).toHaveAttribute("data-booked", "");
      await press("2026-12-05");
      expect(root).toHaveAttribute("data-picking", "");
      expect(cell("2026-12-05")).toHaveAttribute("data-range", "single");
      const slots = [...root.querySelectorAll<HTMLElement>("[data-slot]")].map((part) => part.dataset.slot);
      expect([...new Set(slots)]).toEqual(["header", "previous", "next", "months", "month", "title", "grid", "weekday", "cell", "day", "message"]);
    });

    it("calendar/deterministic-dom: renders the same markup from the same props, and a pick changes no element", async () => {
      const props = { label: "Delivery date", today: TODAY, modelValue: "2026-12-23" };
      const [one, other] = await Promise.all([1, 2].map(() => renderToString(createSSRApp(Calendar, props))));
      expect(one).toBe(other);
      expect(one).not.toMatch(/ id=/);

      mount({}, { value: "2026-12-23" });
      const before = [...document.querySelectorAll(".calendar *")];
      await press("2026-12-09");
      const after = [...document.querySelectorAll(".calendar *")];
      expect(after).toHaveLength(before.length);
      expect(after.every((element, index) => element === before[index])).toBe(true);
    });
  });

  describe("days", () => {
    it("calendar/days-once: leaves the cells outside the month blank, so no date shows twice", () => {
      mount({ months: 2 });
      const dates = shownDates();
      expect(dates).toHaveLength(31 + 31);
      expect(new Set(dates).size).toBe(dates.length);
      expect(document.querySelectorAll("td:empty:not([aria-selected])").length).toBeGreaterThan(0);
    });

    it("calendar/first-day: starts the week on the locale's day, or on firstDay", () => {
      const heads = (props: Props) => {
        const { unmount } = mount(props);
        const week = [...document.querySelectorAll("th")].map((head) => head.textContent);
        // The first full week, to check the days line up under their names.
        const first = document.querySelectorAll("tbody tr")[1]!.querySelector<HTMLElement>("[data-date]")!.dataset.date;
        unmount();
        return [week[0], first];
      };
      expect(heads({ locale: "en-US" })).toEqual(["Sun", "2026-12-06"]);
      expect(heads({ locale: "de-DE" })).toEqual(["Mo", "2026-12-07"]);
      expect(heads({ locale: "ar-EG" })).toEqual(["س", "2026-12-05"]);
      expect(heads({ locale: "en-US", firstDay: 1 })).toEqual(["Mon", "2026-12-07"]);
      expect([firstDayOf("dv-MV"), firstDayOf("en-US-u-ca-buddhist-fw-wed"), firstDayOf("pt")]).toEqual([5, 3, 7]);
    });

    it("calendar/first-day: is the same on the server, whatever its Intl.Locale has", async () => {
      const html = await renderToString(createSSRApp(Calendar, { label: "Date", today: TODAY, locale: "en-GB" }));
      expect(html).toMatch(/<th[^>]*>Mon<\/th>/);
      const weekInfo = Object.getOwnPropertyDescriptor(Intl.Locale.prototype, "getWeekInfo");
      Reflect.deleteProperty(Intl.Locale.prototype, "getWeekInfo");
      const without = await renderToString(createSSRApp(Calendar, { label: "Date", today: TODAY, locale: "en-GB" }));
      if (weekInfo) {
        Object.defineProperty(Intl.Locale.prototype, "getWeekInfo", weekInfo);
      }
      expect(without).toBe(html);
    });

    it("calendar/locale-text: takes names, order, digits and months from the locale", () => {
      const { unmount } = mount({ locale: "de-DE" });
      expect(titles()).toEqual(["Dezember 2026"]);
      expect(nameOf("2026-12-23")).toBe("Mittwoch, 23. Dezember 2026");
      unmount();
      mount({ locale: PERSIAN });
      expect(titles()).toEqual(["۱۴۰۵ آذر"]);
      expect(shownDates().at(0)).toBe("2026-11-22");
      expect(shownDates()).toHaveLength(30);
      expect(button("2026-11-22")).toHaveTextContent("۱");
    });

    it("calendar/locale-text: finds the months of eight calendar systems", () => {
      const starts = {
        "en-US": "2026-12-01",
        "th-TH": "2026-12-01",
        "ja-JP-u-ca-japanese": "2026-12-01",
        [PERSIAN]: "2026-12-22",
        "ar-SA-u-ca-islamic-umalqura": "2026-12-10",
        [HEBREW]: "2026-12-11",
        "en-u-ca-ethiopic": "2026-12-10",
        "hi-u-ca-indian": "2026-12-22",
      };
      expect(Object.keys(starts).map((locale) => monthStart("2026-12-23", locale))).toEqual(Object.values(starts));
    });

    it("calendar/language: marks its language on the root, and takes its words from labels", () => {
      mount({ locale: "de-DE", labels: { previous: "Voriger Monat", today: "heute", unavailable: "Nicht verfügbar" }, max: "2026-12-24" });
      expect(screen.getByRole("group")).toHaveAttribute("lang", "de-DE");
      expect(screen.getByRole("button", { name: "Voriger Monat" })).toBeInTheDocument();
      expect(nameOf(TODAY)).toBe("Montag, 21. Dezember 2026, heute");
      expect(nameOf("2026-12-25")).toBe("Freitag, 25. Dezember 2026. Nicht verfügbar");
      // One that's left out keeps its default.
      expect(screen.getByRole("button", { name: "Next month" })).toBeInTheDocument();
    });
  });

  describe("time zones", () => {
    it.runIf(process.env.TZ)("runs in the time zone TZ names", () => {
      expect(new Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(process.env.TZ);
    });

    it("calendar/same-date: picks the date people pressed, whatever the time zone", async () => {
      const { values } = mount();
      await press("2026-12-09");
      expect(values).toEqual(["2026-12-09"]);
      expect(nameOf("2026-12-09")).toBe("Wednesday, December 9, 2026, selected");
    });

    it("calendar/browser-today: marks no day on the server, and the browser's own once it runs", async () => {
      // Half past midnight and 23:30 on the last day of the year, on the clock of whoever runs this.
      // In UTC it's the day before for people in the east, and the day after for people in the west.
      vi.useFakeTimers({ now: new Date(2026, 11, 31, 0, 30), toFake: ["Date"] });
      expect(localToday()).toBe("2026-12-31");
      vi.setSystemTime(new Date(2026, 11, 31, 23, 30));
      expect(localToday()).toBe("2026-12-31");
      const html = await renderToString(createSSRApp(Calendar, { label: "Date", month: "2026-12-01" }));
      expect(html).not.toContain("aria-current");
      mount({ today: undefined }, { month: "2026-12-01" });
      await nextTick();
      expect(cell("2026-12-31")).toHaveAttribute("aria-current", "date");
    });

    it("calendar/browser-today: sends the room for its months when the server has none to show", async () => {
      vi.useFakeTimers({ now: new Date(2026, 11, 31, 23, 30), toFake: ["Date"] });
      const html = await renderToString(createSSRApp(Calendar, { label: "Date", months: 2 }));
      expect(html.match(/data-slot="month"/g)).toHaveLength(2);
      expect(html).not.toContain("data-date");
      mount({ today: undefined });
      await nextTick();
      expect(titles()).toEqual(["December 2026"]);
    });
  });

  describe("keyboard", () => {
    it("calendar/one-tab-stop: stops once in the days, on the picked one, or on today, or on the first people can reach", async () => {
      const stopFor = (props: Props, start?: Parameters<typeof mount>[1]) => {
        const { unmount } = mount(props, start);
        const found = stops();
        unmount();
        return found;
      };
      expect(stopFor({}, { value: "2026-12-23" })).toEqual(["2026-12-23"]);
      expect(stopFor({ range: true }, { value: { start: "2026-11-23", end: "2026-12-05" }, month: "2026-12-01" })).toEqual(["2026-12-05"]);
      expect(stopFor({})).toEqual([TODAY]);
      expect(stopFor({ min: "2026-12-24" })).toEqual(["2026-12-24"]);
      expect(stopFor({}, { month: "2027-03-15" })).toEqual(["2027-03-01"]);

      mount({}, { value: "2026-12-23" });
      await userEvent.tab();
      await userEvent.tab();
      await userEvent.tab();
      expect(focusedDate()).toBe("2026-12-23");
      await userEvent.tab();
      expect(document.body).toHaveFocus();
    });

    it("calendar/one-tab-stop: keeps one on a value before min or after max", () => {
      for (const limits of [{ min: "2027-02-01" }, { max: "2026-10-31" }]) {
        const { unmount } = mount(limits, { value: "2026-12-23" });
        expect(stops()).toEqual(["2026-12-23"]);
        unmount();
      }
      mount({ max: "2026-10-31" }, { month: "2026-12-01" });
      expect(stops()).toEqual(["2026-12-01"]);
    });

    it("calendar/one-tab-stop: follows focus, and goes back to the value once focus leaves", async () => {
      mount({}, { value: "2026-12-23" });
      await keys("2026-12-23", "{ArrowRight}");
      expect(stops()).toEqual(["2026-12-24"]);
      await userEvent.tab();
      expect(stops()).toEqual(["2026-12-23"]);
    });

    it("calendar/arrow-keys: moves by a day and by a week", async () => {
      mount();
      expect(await keys("2026-12-16", "{ArrowRight}")).toBe("2026-12-17");
      expect(await keys("2026-12-16", "{ArrowLeft}")).toBe("2026-12-15");
      expect(await keys("2026-12-16", "{ArrowDown}")).toBe("2026-12-23");
      expect(await keys("2026-12-16", "{ArrowUp}")).toBe("2026-12-09");
    });

    it("calendar/arrows-follow-direction: goes to the day on that side, right to left too", async () => {
      const { unmount } = mount({ locale: "en-US" });
      expect(await keys("2026-12-16", "{ArrowLeft}")).toBe("2026-12-15");
      unmount();
      document.documentElement.style.direction = "rtl";
      mount({ locale: "ar-EG" });
      expect(await keys("2026-12-16", "{ArrowLeft}")).toBe("2026-12-17");
      expect(await keys("2026-12-16", "{ArrowRight}")).toBe("2026-12-15");
      // The week starts on Saturday in Egypt.
      expect(await keys("2026-12-16", "{Home}")).toBe("2026-12-12");
    });

    it("calendar/home-end: goes to the first and the last day of the week", async () => {
      mount();
      expect(await keys("2026-12-16", "{Home}")).toBe("2026-12-13");
      expect(await keys("2026-12-16", "{End}")).toBe("2026-12-19");
      expect(await keys("2026-12-01", "{Home}")).toBe("2026-11-29");
    });

    it("calendar/page-keys: moves a month, and a year with Shift, to the same day or the month's last", async () => {
      mount({}, { month: "2027-01-01" });
      expect(await keys("2027-01-31", "{PageDown}")).toBe("2027-02-28");
      expect(await keys(undefined, "{PageUp}")).toBe("2027-01-28");
      expect(await keys(undefined, "{Shift>}{PageDown}{/Shift}")).toBe("2028-01-28");
      expect(await keys(undefined, "{Shift>}{PageUp}{/Shift}")).toBe("2027-01-28");
      expect(moveYears("2028-02-29", 1, "en-US")).toBe("2029-02-28");
      expect(moveMonths("2026-12-23", -10, "en-US")).toBe("2026-02-23");
    });

    it("calendar/page-keys: keeps the month's name across a leap month", () => {
      // 1 Nisan 5787, 5788 and 5786. 5787 has two months of Adar.
      expect(moveYears("2027-04-08", 1, HEBREW)).toBe("2028-03-28");
      expect(moveYears("2027-04-08", -1, HEBREW)).toBe("2026-03-19");
    });

    it("calendar/page-keys: goes from Adar to Adar II, and from either Adar to Adar", () => {
      // 10 Adar 5786, 10 Adar I and 10 Adar II 5787, and 10 Adar 5788.
      expect(moveYears("2026-02-27", 1, HEBREW)).toBe("2027-03-19");
      expect(moveYears("2027-02-17", 1, HEBREW)).toBe("2028-03-08");
      expect(moveYears("2027-03-19", 1, HEBREW)).toBe("2028-03-08");
      expect(moveYears("2028-03-08", -1, HEBREW)).toBe("2027-03-19");
      expect(moveYears("2027-02-17", -1, HEBREW)).toBe("2026-02-27");
      expect(moveYears("2027-03-19", -1, HEBREW)).toBe("2026-02-27");
    });

    it("calendar/crosses-months: turns to the new day, no further than it takes, with focus on it", async () => {
      const { months } = mount({ months: 2 });
      expect(await keys("2026-12-31", "{ArrowRight}")).toBe("2027-01-01");
      expect(titles()).toEqual(["December 2026", "January 2027"]);
      expect(await keys("2027-01-31", "{ArrowRight}")).toBe("2027-02-01");
      expect(titles()).toEqual(["January 2027", "February 2027"]);
      expect(await keys("2027-01-01", "{ArrowLeft}")).toBe("2026-12-31");
      expect(titles()).toEqual(["December 2026", "January 2027"]);
      expect(months).toEqual(["2027-01-01", "2026-12-01"]);
      expect(stops()).toEqual(["2026-12-31"]);
    });

    it("calendar/limits: stops keys and buttons at min and max, and keeps focus on the button", async () => {
      const { months } = mount({ min: "2026-12-10", max: "2027-01-05" });
      expect(await keys("2026-12-11", "{PageUp}")).toBe("2026-12-10");
      expect(await keys(undefined, "{ArrowLeft}")).toBe("2026-12-10");
      expect(previous()).toHaveAttribute("aria-disabled", "true");
      await userEvent.click(previous());
      expect(titles()).toEqual(["December 2026"]);
      await userEvent.click(next());
      expect(next()).toHaveAttribute("aria-disabled", "true");
      expect(next()).toHaveFocus();
      await userEvent.keyboard("{Enter}");
      expect(months).toEqual(["2027-01-01"]);
      expect(await keys("2027-01-04", "{PageDown}")).toBe("2027-01-05");
    });

    it("calendar/limits: goes to the limit from a value past it", async () => {
      const { unmount } = mount({ min: "2027-02-01" }, { value: "2026-12-23" });
      expect(await keys("2026-12-23", "{ArrowRight}")).toBe("2027-02-01");
      unmount();
      mount({ max: "2026-10-31" }, { value: "2026-12-23" });
      expect(await keys("2026-12-23", "{ArrowLeft}")).toBe("2026-10-31");
    });

    it("calendar/modifier-keys: leaves keys with a modifier, and Escape, to the page", () => {
      mount();
      expect(takes("2026-12-16", "ArrowLeft")).toBe(true);
      expect(takes("2026-12-16", "ArrowLeft", { altKey: true })).toBe(false);
      expect(takes("2026-12-16", "ArrowLeft", { metaKey: true })).toBe(false);
      expect(takes("2026-12-16", "Home", { ctrlKey: true })).toBe(false);
      expect(takes("2026-12-16", "ArrowLeft", { shiftKey: true })).toBe(false);
      expect(takes("2026-12-16", "Escape")).toBe(false);
      expect(takes("2026-12-16", "a")).toBe(false);
    });
  });

  describe("picking a date", () => {
    it("calendar/keeps-focus: leaves focus on the picked day, and on the button that turned the month", async () => {
      mount();
      await press("2026-12-09");
      expect(button("2026-12-09")).toHaveFocus();
      await userEvent.click(next());
      expect(next()).toHaveFocus();
    });

    it("calendar/keeps-focus: focuses a pressed day in a browser that doesn't, like Safari", async () => {
      mount();
      await fireEvent.click(button("2026-12-09"));
      expect(button("2026-12-09")).toHaveFocus();
    });

    it.each([
      ["a date", 1, false],
      ["a date", 2, false],
      ["a range", 1, true],
      ["a range", 2, true],
    ])("calendar/steady-months: picking %s in the last of %i shown turns nothing", async (_, months, range) => {
      const { months: turned } = mount({ months, range });
      const [first, second] = months === 1 ? ["2026-12-14", "2026-12-16"] : ["2027-01-13", "2027-01-15"];
      const before = titles();
      const kept = [button(first), button(second)];
      await press(first);
      await press(second);
      expect(titles()).toEqual(before);
      expect([button(first), button(second)]).toEqual(kept);
      expect(kept[1]).toHaveFocus();
      expect(turned).toEqual([]);
    });

    it("calendar/steady-months: turns for a value from the app with neither end in sight, and for month", async () => {
      const { month, value } = mount({ range: true, months: 2 });
      value.value = { start: "2026-11-20", end: "2026-12-02" };
      await nextTick();
      expect(titles()).toEqual(["December 2026", "January 2027"]);
      value.value = { start: "2027-06-10", end: "2027-06-12" };
      await nextTick();
      expect(titles()).toEqual(["June 2027", "July 2027"]);
      value.value = undefined;
      await nextTick();
      expect(titles()).toEqual(["June 2027", "July 2027"]);
      month.value = "2030-03-15";
      await nextTick();
      expect(titles()).toEqual(["March 2030", "April 2030"]);
    });

    it("calendar/controllable: reports each change of value and month once, bound or not", async () => {
      const { months, value, values } = mount();
      await press("2026-12-09");
      await press("2026-12-09");
      expect(values).toEqual(["2026-12-09"]);
      await userEvent.click(next());
      expect(months).toEqual(["2027-01-01"]);
      value.value = "2027-01-05";
      await nextTick();
      expect(cell("2027-01-05")).toHaveAttribute("aria-selected", "true");
      expect(values).toHaveLength(1);
    });

    it("calendar/controllable: keeps its own value and month when nothing is bound", async () => {
      render(Calendar, { props: { label: "Date", today: TODAY } });
      await press("2026-12-09");
      expect(cell("2026-12-09")).toHaveAttribute("aria-selected", "true");
      await userEvent.click(next());
      expect(titles()).toEqual(["January 2027"]);
    });

    it("calendar/controllable: drops a half-picked day for a value the app sets, like a preset", async () => {
      const { value, values } = mount({ range: true });
      await press("2026-12-02");
      value.value = { start: "2026-12-14", end: "2026-12-20" };
      await nextTick();
      expect(screen.getByRole("group")).not.toHaveAttribute("data-picking");
      expect(cell("2026-12-02")).toHaveAttribute("aria-selected", "false");
      expect(cell("2026-12-14")).toHaveAttribute("data-range", "start");
      // The next press starts a range. It doesn't finish one from the 2nd.
      await press("2026-12-22");
      expect(values).toEqual([]);
      expect(nameOf("2026-12-22")).toContain("start of range");
    });

    it("calendar/controllable: keeps a half-picked day when the app renders the same value again", async () => {
      const { given, value } = mount({ range: true }, { value: { start: "2026-12-01", end: "2026-12-03" } });
      await press("2026-12-09");
      value.value = { start: "2026-12-01", end: "2026-12-03" };
      given.value = { range: true, size: "lg" };
      await nextTick();
      expect(cell("2026-12-09")).toHaveAttribute("data-range", "single");
    });

    it("calendar/announces-pick: announces the date, and a range without what its ends share", async () => {
      const { unmount } = mount();
      await press("2026-12-09");
      expect(announced().at(-1)).toBe("Wednesday, December 9, 2026, selected");
      unmount();
      mount({ range: true });
      await press("2026-12-09");
      await press("2026-12-11");
      expect(announced().at(-1)).toMatch(/^December 9\s–\s11, 2026, selected$/u);
    });

    it("calendar/announces-month: announces a month from a button or a select, and not from a key", async () => {
      mount({ caption: "select", months: 2 });
      await userEvent.click(next());
      expect(announced()).toEqual(["January 2027, February 2027"]);
      await fireEvent.update(screen.getByRole("combobox", { name: "Year" }), "2030-01-01");
      expect(announced().at(-1)).toBe("January 2030, February 2030");
      const count = announced().length;
      expect(await keys("2030-01-01", "{PageUp}")).toBe("2029-12-01");
      expect(announced()).toHaveLength(count);
    });

    it("readonly: people can look and turn the months, and pick nothing", async () => {
      const { values } = mount({ readonly: true }, { value: "2026-12-23" });
      expect(screen.getByRole("grid")).toHaveAttribute("aria-readonly", "true");
      await press("2026-12-09");
      expect(values).toEqual([]);
      expect(await keys("2026-12-09", "{ArrowRight}")).toBe("2026-12-10");
      await userEvent.click(next());
      expect(titles()).toEqual(["January 2027"]);
    });

    it("disabled: nothing picks or turns, and every part says so", async () => {
      const { months, values } = mount({ disabled: true, caption: "select" });
      expect(screen.getByRole("group")).toHaveAttribute("aria-disabled", "true");
      expect(screen.getByRole("combobox", { name: "Month" })).toBeDisabled();
      await press("2026-12-09");
      await userEvent.click(next());
      expect([...months, ...values]).toEqual([]);
      expect(button("2026-12-09")).toHaveAttribute("aria-disabled", "true");
    });

    it("disabled: the keys go to the days shown, and turn nothing", async () => {
      const { months } = mount({ disabled: true });
      expect(await keys("2026-12-16", "{ArrowRight}")).toBe("2026-12-17");
      for (const [date, key] of [
        ["2026-12-31", "{ArrowRight}"],
        ["2026-12-01", "{ArrowLeft}"],
        ["2026-12-16", "{PageDown}"],
        ["2026-12-16", "{Shift>}{PageUp}{/Shift}"],
      ] as const) {
        expect(await keys(date, key)).toBe(date);
        expect([titles(), months]).toEqual([["December 2026"], []]);
      }
    });
  });

  describe("unavailable days", () => {
    it("calendar/unavailable-reachable: goes to one with the keys", async () => {
      mount({ unavailable: [BOOKED] });
      expect(await keys("2026-12-11", "{ArrowRight}")).toBe("2026-12-12");
      expect(await keys(undefined, "{ArrowRight}")).toBe("2026-12-13");
    });

    it("calendar/unavailable-inert: has aria-disabled, and a press picks nothing", async () => {
      const { values } = mount({ unavailable: [BOOKED], min: "2026-12-05" });
      for (const date of ["2026-12-12", "2026-12-04"]) {
        expect(button(date)).toHaveAttribute("aria-disabled", "true");
        expect(button(date)).not.toHaveAttribute("disabled");
        await press(date);
      }
      await keys("2026-12-12", "{Enter}");
      expect(values).toEqual([]);
      expect(button("2026-12-05")).not.toHaveAttribute("aria-disabled");
    });

    it("calendar/unavailable-reason: says why in its name, and under the days once it has focus", async () => {
      mount({ unavailable: [BOOKED, SUNDAYS] });
      expect(nameOf("2026-12-12")).toBe("Saturday, December 12, 2026. Fully booked");
      expect(message()).toBe("");
      await keys("2026-12-11", "{ArrowRight}");
      expect(message()).toBe("Fully booked");
      await press("2026-12-13");
      expect(message()).toBe("Closed on Sundays");
      expect(announced().at(-1)).toBe("Closed on Sundays");
      await keys("2026-12-13", "{ArrowRight}");
      expect(message()).toBe("");
    });

    it("takes a day, a span, an open end and weekdays", () => {
      mount({
        unavailable: [
          { end: "2026-12-02", reason: "Past" },
          { start: "2026-12-10", end: "2026-12-11", reason: "Holiday" },
          { start: "2026-12-14", end: "2026-12-31", weekdays: [1], reason: "Closed on Mondays" },
        ],
      });
      const closed = [...document.querySelectorAll<HTMLElement>('[data-date][aria-disabled="true"]')].map((day) => day.dataset.date!.slice(-2));
      expect(closed).toEqual(["01", "02", "10", "11", "14", "21", "28"]);
    });
  });

  describe("picking a range", () => {
    it.each([
      ["2026-12-16", "2026-12-18"],
      ["2026-12-18", "2026-12-16"],
    ])("calendar/range-presses: picks one from %s to %s, in either order", async (one, other) => {
      const { values } = mount({ range: true });
      await press(one);
      await press(other);
      expect(values).toEqual([{ start: "2026-12-16", end: "2026-12-18" }]);
    });

    it("calendar/range-presses: picks one day with two presses on it", async () => {
      const { values } = mount({ range: true });
      await press("2026-12-16");
      await press("2026-12-16");
      expect(values).toEqual([{ start: "2026-12-16", end: "2026-12-16" }]);
      expect(nameOf("2026-12-16")).toBe("Wednesday, December 16, 2026, selected");
    });

    it("calendar/range-presses: picks one over months people turned to in between", async () => {
      const { values } = mount({ range: true });
      await press("2026-12-28");
      await userEvent.click(next());
      expect(message()).toBe("Pick an end date");
      await press("2027-01-03");
      expect(values).toEqual([{ start: "2026-12-28", end: "2027-01-03" }]);
      expect(titles()).toEqual(["January 2027"]);
    });

    it("calendar/range-hint: shows and announces that the first press wants an end date", async () => {
      mount({ range: true });
      await press("2026-12-16");
      expect(message()).toBe("Pick an end date");
      expect(announced().at(-1)).toBe("Wednesday, December 16, 2026, start of range. Pick an end date");
      await press("2026-12-18");
      expect(message()).toBe("");
    });

    it("calendar/range-keeps-value: changes the value once, with both ends", async () => {
      const { value, values } = mount({ range: true }, { value: { start: "2026-12-01", end: "2026-12-03" } });
      await press("2026-12-16");
      expect(value.value).toEqual({ start: "2026-12-01", end: "2026-12-03" });
      expect(values).toHaveLength(0);
      await press("2026-12-18");
      expect(values).toHaveLength(1);
    });

    it("calendar/range-restart: starts a new one after a full range, and past an unavailable day", async () => {
      const { values } = mount({ range: true, unavailable: [BOOKED] }, { value: { start: "2026-12-01", end: "2026-12-03" } });
      await press("2026-12-10");
      expect(cell("2026-12-02")).toHaveAttribute("aria-selected", "false");
      expect(cell("2026-12-10")).toHaveAttribute("data-range", "single");
      await press("2026-12-16");
      expect(cell("2026-12-10")).toHaveAttribute("aria-selected", "false");
      expect(nameOf("2026-12-16")).toBe("Wednesday, December 16, 2026, start of range");
      expect(values).toEqual([]);
      await press("2026-12-18");
      expect(values).toEqual([{ start: "2026-12-16", end: "2026-12-18" }]);
    });

    it("calendar/range-gap: runs over no unavailable day, and says that a day past one starts a new range", async () => {
      mount({ range: true, unavailable: [BOOKED] });
      await press("2026-12-10");
      expect(nameOf("2026-12-16")).toBe("Wednesday, December 16, 2026. Starts a new range");
      expect(button("2026-12-16")).not.toHaveAttribute("aria-disabled");
      expect(nameOf("2026-12-11")).toBe("Friday, December 11, 2026");
      expect(await keys("2026-12-16", "{ArrowRight}")).toBe("2026-12-17");
      expect(message()).toBe("Starts a new range");
    });

    it("calendar/range-gap: runs over one with acrossUnavailable, and still never ends on one", async () => {
      const { values } = mount({ range: true, unavailable: [BOOKED], acrossUnavailable: true });
      await press("2026-12-10");
      expect(nameOf("2026-12-16")).toBe("Wednesday, December 16, 2026");
      await press("2026-12-12");
      expect(values).toEqual([]);
      await press("2026-12-16");
      expect(values).toEqual([{ start: "2026-12-10", end: "2026-12-16" }]);
    });

    it("calendar/range-preview: shows the range up to the focus or the pointer between the presses", async () => {
      const { values } = mount({ range: true, unavailable: [BOOKED] });
      const places = () => ["2026-12-08", "2026-12-09", "2026-12-10"].map((date) => cell(date).dataset.range);
      await press("2026-12-10");
      await keys("2026-12-10", "{ArrowLeft}{ArrowLeft}");
      expect(places()).toEqual(["start", "middle", "end"]);
      await userEvent.hover(button("2026-12-09"));
      expect(places()).toEqual([undefined, "start", "end"]);
      // It would run over a booked day, so there's no range to show.
      await userEvent.hover(button("2026-12-16"));
      expect(places()).toEqual([undefined, undefined, "single"]);
      expect(values).toEqual([]);
    });
  });

  describe("the selects", () => {
    it("lists the months of the year shown, and the years between the limits", async () => {
      const { months } = mount({ caption: "select", min: "2020-05-10", max: "2030-03-05" });
      const [monthSelect, yearSelect] = screen.getAllByRole<HTMLSelectElement>("combobox");
      expect(monthSelect!.selectedOptions[0]).toHaveTextContent("December");
      expect(within(yearSelect!).getAllByRole("option").map((option) => option.textContent)).toEqual(Array.from({ length: 11 }, (_, index) => String(2020 + index)));
      await fireEvent.update(monthSelect!, "2026-03-01");
      expect(titles()).toEqual(["March 2026"]);
      // December 2030 is past max, so it goes to the last month there is.
      await fireEvent.update(monthSelect!, "2026-12-01");
      await fireEvent.update(yearSelect!, "2030-01-01");
      expect(titles()).toEqual(["March 2030"]);
      expect(monthSelect!.value).toBe("2030-03-01");
      expect(yearSelect!.value).toBe("2030-01-01");
      expect(within(monthSelect!).getByRole("option", { name: "April" })).toBeDisabled();
      expect(months).toEqual(["2026-03-01", "2026-12-01", "2030-03-01"]);
    });

    it("counts the locale's own months and years", () => {
      expect(monthsOfYear("2027-03-20", HEBREW)).toHaveLength(13);
      expect(monthsOfYear("2027-12-20", HEBREW)).toHaveLength(12);
      expect(monthsOfYear("2026-12-23", PERSIAN)[0]).toBe("2026-03-21");
      expect(yearsBetween("2018-06-01", "2020-06-01", "en-US")).toEqual(["2018-01-01", "2019-01-01", "2020-01-01"]);
      // Reiwa started in May 2019, partway through a year.
      const japanese = "ja-JP-u-ca-japanese";
      expect(yearsBetween("2018-06-01", "2020-06-01", japanese).map((start) => yearName(start, japanese))).toEqual(["平成30年", "平成31年", "令和元年", "令和2年"]);
    });

    it("keeps the year of a value past the limits in the list", () => {
      mount({ caption: "select", max: "2026-12-31" }, { value: "2029-05-05" });
      expect(screen.getByRole<HTMLSelectElement>("combobox", { name: "Year" }).value).toBe("2029-01-01");
    });
  });

  describe("dates and the root", () => {
    it("calendar/iso-dates: takes and reports dates as YYYY-MM-DD, and knows a real one", async () => {
      const { months, values } = mount({ range: true });
      await press("2026-12-09");
      await press("2026-12-11");
      await userEvent.click(next());
      expect(values).toEqual([{ start: "2026-12-09", end: "2026-12-11" }]);
      expect(months).toEqual(["2027-01-01"]);
      expect(["2028-02-29", "2027-02-29", "2026-1-5", "2026-12-23T00:00:00Z", "", undefined, 20_261_223].map(isDate)).toEqual([true, false, false, false, false, false, false]);
    });

    it("calendar/root-attributes: puts attributes, classes and listeners on the root", async () => {
      const onClick = vi.fn<() => void>();
      render(Calendar, { props: { label: "Date", today: TODAY }, attrs: { id: "delivery", class: "wide", dir: "rtl", "data-testid": "root", onClick } });
      const root = screen.getByTestId("root");
      expect(root).toBe(screen.getByRole("group", { name: "Date" }));
      expect(root).toHaveClass("calendar", "wide");
      expect(root).toHaveAttribute("id", "delivery");
      expect(root).toHaveAttribute("dir", "rtl");
      await press("2026-12-09");
      expect(onClick).toHaveBeenCalledOnce();
    });

    it("fills the previous and next slots, for icons of your own", () => {
      render(Calendar, { props: { label: "Date", today: TODAY }, slots: { previous: "<i>back</i>", next: "<i>on</i>" } });
      expect(previous()).toHaveTextContent("back");
      expect(next()).toHaveTextContent("on");
    });
  });

  describe("development warnings", () => {
    const warnings = () => warn.mock.calls.map(([text]) => String(text));

    it("calendar/dev-warnings: warns about a missing name, a bad date, limits that cross and a value of the wrong shape", () => {
      const warnsAbout = (props: Props, start?: Parameters<typeof mount>[1]) => {
        warn.mockClear();
        mount(props, start).unmount();
        return warnings().join("\n");
      };
      expect(warnsAbout({ label: undefined })).toContain("has no name");
      expect(warnsAbout({ min: "2026-02-30" })).toContain('can\'t read min="2026-02-30"');
      expect(warnsAbout({}, { month: "12/2026" })).toContain('can\'t read month="12/2026"');
      expect(warnsAbout({ min: "2027-01-01", max: "2026-01-01" })).toContain("after its max");
      expect(warnsAbout({ unavailable: [{ start: "soon", reason: "Closed" }] })).toContain("left out an entry of unavailable");
      expect(warnsAbout({}, { value: "tomorrow" })).toContain("can't read its value");
      expect(warnsAbout({ range: true }, { value: "2026-12-23" })).toContain("{ start, end }");
      expect(warnsAbout({ range: true }, { value: { start: "2026-12-23", end: "2026-12-01" } })).toContain("start the earlier date");
    });

    it("calendar/dev-warnings: stays quiet when it's used as the page shows", async () => {
      mount({ range: true, months: 2, caption: "select", min: "2026-01-01", max: "2027-12-31", unavailable: [SUNDAYS] }, { value: { start: "2026-12-01", end: "2026-12-03" }, month: "2026-12-01" });
      await press("2026-12-09");
      expect(warnings()).toEqual([]);
    });

    it("treats a date it can't read as none, and still shows a month", () => {
      mount({ min: "soon", unavailable: [{ start: "soon", reason: "Closed" }] }, { value: "2026-13-01", month: "nope" });
      expect(titles()).toEqual(["December 2026"]);
      expect(document.querySelector('[aria-selected="true"], [data-date][aria-disabled]')).toBeNull();
    });

    it("stays within the years it can write", async () => {
      const { unmount } = mount({ months: 2 }, { value: "9999-12-31" });
      expect(titles()).toEqual(["December 9899", "January 9900"]);
      expect(next()).toHaveAttribute("aria-disabled", "true");
      unmount();
      mount({ min: "0001-01-01", max: "9999-12-31" }, { month: "0001-01-01" });
      expect(titles()).toEqual(["January 101"]);
      expect(await keys("0101-01-01", "{Shift>}{PageUp}{/Shift}")).toBe("0101-01-01");
    });
  });
});
