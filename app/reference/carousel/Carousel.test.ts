import { fireEvent, render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MockInstance } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Carousel from "./Carousel.vue";
import type { CarouselSlide } from "./Carousel.vue";

const ROOMS = ["Kitchen", "Hall", "Bathroom", "Garden", "Attic", "Cellar", "Porch", "Study"];
const rooms = (total: number): Array<CarouselSlide> =>
  ROOMS.slice(0, total).map((label, index) => ({ value: `s${index + 1}`, label }));

// jsdom has no layout and doesn't scroll, so this stands in for both: a row of slides, all the same width,
// in a list that shows `room` pixels of it. A smooth scroll takes three steps, 20ms apart.
const layout = { room: 300, slide: 260, gap: 10, hidden: false };
let position = 0;
let steps: Array<ReturnType<typeof setTimeout>> = [];
let scrolls: Array<ScrollToOptions> = [];
let calm = false;
let resize: (el?: Element) => void = () => {};

const isList = (el: Element) => el.getAttribute("data-slot") === "list";
const rtl = (el: Element) => getComputedStyle(el).direction === "rtl";
const width = (el: Element) =>
  Math.max(layout.room, el.children.length * (layout.slide + layout.gap) - layout.gap);
const list = () => document.querySelector<HTMLElement>('[data-slot="list"]')!;

function moveTo(el: Element, place: number) {
  position = Math.max(0, Math.min(place, width(el) - layout.room));
  el.dispatchEvent(new Event("scroll"));
}
/** People move the list with their hand, a trackpad or the scrollbar. */
async function swipeTo(slide: number) {
  moveTo(list(), (slide - 1) * (layout.slide + layout.gap));
  await settle();
}
/** People take hold of the list, which stops where a press was taking it. */
async function grab() {
  await fireEvent.pointerDown(list());
  steps.forEach(clearTimeout);
}
/** Long enough for a scroll to run and for its end to be noticed. */
async function settle() {
  await vi.advanceTimersByTimeAsync(1000);
}

let warn: MockInstance<typeof console.warn>;

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  Object.assign(layout, { room: 300, slide: 260, gap: 10, hidden: false });
  position = 0;
  scrolls = [];
  calm = false;
  vi.stubGlobal("matchMedia", () => ({ matches: calm }));
  vi.stubGlobal(
    "ResizeObserver",
    class {
      watched = new Set<Element>();
      constructor(callback: () => void) {
        // The browser only says so for what's watched.
        resize = (el = list()) => this.watched.has(el) && callback();
      }
      observe(el: Element) {
        this.watched.add(el);
      }
      disconnect() {
        this.watched.clear();
      }
    },
  );
  vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(function (this: Element) {
    return isList(this) && !layout.hidden ? layout.room : 0;
  });
  vi.spyOn(Element.prototype, "scrollWidth", "get").mockImplementation(function (this: Element) {
    return isList(this) && !layout.hidden ? width(this) : 0;
  });
  vi.spyOn(Element.prototype, "scrollLeft", "get").mockImplementation(function (this: Element) {
    return isList(this) ? (rtl(this) ? -position : position) : 0;
  });
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (layout.hidden || !this.parentElement) {
      return new DOMRect();
    }
    if (isList(this)) {
      return new DOMRect(0, 0, layout.room, 100);
    }
    const start = [...this.parentElement.children].indexOf(this) * (layout.slide + layout.gap) - position;
    return new DOMRect(rtl(this) ? layout.room - start - layout.slide : start, 0, layout.slide, 100);
  });
  Element.prototype.scrollTo = function (this: Element, options?: ScrollToOptions | number) {
    const { left = 0, behavior } = options as ScrollToOptions;
    scrolls.push(options as ScrollToOptions);
    steps.forEach(clearTimeout);
    const from = position;
    const to = Math.abs(left);
    if (behavior !== "smooth") {
      moveTo(this, to);
      return;
    }
    steps = [1, 2, 3].map((step) => setTimeout(() => moveTo(this, from + ((to - from) * step) / 3), step * 20));
  };
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(async () => {
  steps.forEach(clearTimeout);
  // What was announced goes, so the next test hears only its own.
  await vi.advanceTimersByTimeAsync(6000);
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.documentElement.removeAttribute("dir");
});

const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
const link = ({ slide }: { slide: CarouselSlide }) => h("a", { href: `#${slide.value}` }, `See the ${slide.label ?? slide.value}`);

const photos = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) =>
  h(Carousel, { label: "Photos of the flat", slides: rooms(5), ...props }, { slide: link, ...slots });

async function mount(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const result = render({ render: () => photos(props, slots) });
  await settle();
  return result;
}
/** Three slides in view at once. */
const three = () => Object.assign(layout, { slide: 90, gap: 15 });

/** With the value in the app, which each change is written to. */
async function mountBound(start: string | undefined, props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const value = ref(start);
  const changes: Array<string> = [];
  const result = render({
    render: () =>
      photos(
        {
          modelValue: value.value,
          "onUpdate:modelValue": (next: string) => {
            changes.push(next);
            value.value = next;
          },
          ...props,
        },
        slots,
      ),
  });
  await settle();
  return { ...result, value, changes };
}

/** With slides that come and go. */
async function mountSlides(slides: { value: Array<CarouselSlide> }, start: string) {
  const value = ref(start);
  const result = render({
    render: () => photos({ slides: slides.value, modelValue: value.value, "onUpdate:modelValue": (next: string) => (value.value = next) }),
  });
  await settle();
  return { ...result, value };
}

const next = () => screen.getByRole("button", { name: "Next" });
const previous = () => screen.getByRole("button", { name: "Previous" });
const count = () => document.querySelector('[data-slot="count"]')?.textContent;
const said = () => [...document.querySelectorAll('[role="status"] > *')].map((el) => el.textContent);
/** Presses in the same moment, before the first scroll has moved anything. */
const press = (button: HTMLElement) => fireEvent.click(button);
const key = (name: string, init: KeyboardEventInit = {}, el: Element = list()) =>
  !el.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true, ...init }));

describe("Carousel", () => {
  describe("what agents and screen readers find", () => {
    it("carousel/group-name: is a group, named by label or by a heading", async () => {
      await mount();
      expect(screen.getByRole("group", { name: "Photos of the flat" })).toHaveClass("carousel");
      render({
        render: () =>
          h(Carousel, { slides: rooms(5), "aria-labelledby": "rooms", "aria-describedby": "more" }, { heading: () => h("h2", { id: "rooms" }, "Rooms"), default: () => [] }),
      });
      expect(screen.getByRole("group", { name: "Rooms" })).toHaveAttribute("aria-describedby", "more");
    });

    it("carousel/list-semantics: has a named list with one item for each slide, in order", async () => {
      await mount();
      const slides = within(screen.getByRole("list", { name: "Slides" })).getAllByRole("listitem");
      expect(slides.map((el) => el.textContent)).toEqual(rooms(5).map(({ label }) => `See the ${label}`));
      // Written out, since Safari drops it from a list with no bullets.
      expect(list()).toHaveAttribute("role", "list");
    });

    it("carousel/no-roledescription: replaces no role with a word of its own", async () => {
      const { container } = await mount();
      expect(container.querySelector("[aria-roledescription]")).toBeNull();
    });

    it("carousel/all-exposed: hides no slide, and takes no link out of the tab order", async () => {
      const { container } = await mount();
      await press(next());
      await settle();
      expect(container.querySelector('[data-slot="list"] :is([hidden], [inert], [aria-hidden], [tabindex])')).toBeNull();
      expect(screen.getAllByRole("link")).toHaveLength(5);
    });

    it("carousel/list-focusable: gives the list a tab stop while it scrolls", async () => {
      await mount();
      expect(list()).toHaveAttribute("tabindex", "0");
    });

    it("carousel/button-names: has two native buttons, whose names stay the same at the ends", async () => {
      await mount();
      const names = () => screen.getAllByRole("button").map((el) => [el.tagName, el.getAttribute("type"), el.getAttribute("aria-label")]);
      const both = [["BUTTON", "button", "Previous"], ["BUTTON", "button", "Next"]];
      expect(names()).toEqual(both);
      await swipeTo(5);
      expect(names()).toEqual(both);
    });

    it("carousel/controls-first: puts the count and the buttons before the slides", async () => {
      const { container } = await mount({}, { heading: () => h("h2", "Photos") });
      const slots = [...container.querySelectorAll("[data-slot]:not([data-slot=slide])")].map((el) => el.getAttribute("data-slot"));
      expect(slots).toEqual(["header", "heading", "controls", "count", "previous", "next", "list"]);
    });

    it("carousel/deterministic-dom: renders the same markup from the same props, on the server and in the browser", async () => {
      const own = (html: string) => html.replaceAll(/<!--.*?-->/g, "");
      const [one, other] = await Promise.all([1, 2].map(() => renderToString(createSSRApp({ render: () => photos() }))));
      expect(one).toBe(other);
      const first = await mount();
      const html = own(first.container.innerHTML);
      first.unmount();
      position = 0;
      const second = await mount();
      expect(own(second.container.innerHTML)).toBe(html);
      expect(html).not.toMatch(/\bid=/);
    });

    it("carousel/data-attributes: says its size on the root, and what each part is", async () => {
      const { container } = await mount({ size: "lg" });
      expect(container.querySelector(".carousel")).toHaveAttribute("data-size", "lg");
      expect(container.querySelectorAll('[data-slot="slide"]')).toHaveLength(5);
      render({ render: () => photos({ label: "Other" }) });
      expect(screen.getByRole("group", { name: "Other" })).toHaveAttribute("data-size", "md");
    });
  });

  describe("the buttons", () => {
    it("carousel/buttons: reach every slide, one press at a time, and back", async () => {
      await mount();
      const seen = [count()];
      for (let press = 0; press < 4; press += 1) {
        await user().click(next());
        await settle();
        seen.push(count());
      }
      expect(seen).toEqual(["1 of 5", "2 of 5", "3 of 5", "4 of 5", "5 of 5"]);
      for (let press = 0; press < 4; press += 1) {
        await user().click(previous());
        await settle();
      }
      expect(count()).toBe("1 of 5");
    });

    it("carousel/next-unseen: go to the first slide that isn't all in view, and back by as many as fit", async () => {
      three();
      await mount({ slides: rooms(8) });
      const seen = [count()];
      for (const button of [next, next, previous, previous, previous]) {
        await press(button());
        await settle();
        seen.push(count());
      }
      expect(seen).toEqual(["1–3 of 8", "4–6 of 8", "6–8 of 8", "3–5 of 8", "1–3 of 8", "1–3 of 8"]);
    });

    it("carousel/next-unseen: move on by one when a slide is wider than the list", async () => {
      layout.slide = 400;
      await mount();
      await press(next());
      await settle();
      expect(count()).toBe("2 of 5");
      await press(previous());
      await settle();
      expect(count()).toBe("1 of 5");
    });

    it("carousel/stops-at-ends: do nothing at the first and the last slide", async () => {
      await mount();
      await press(previous());
      await settle();
      expect(count()).toBe("1 of 5");
      await swipeTo(5);
      await press(next());
      await settle();
      expect(count()).toBe("5 of 5");
      expect(said()).toEqual([]);
    });

    it("carousel/ends-keep-focus: stay focusable at an end, with aria-disabled", async () => {
      await mount({ slides: rooms(2) });
      expect(previous()).toHaveAttribute("aria-disabled", "true");
      expect(next()).not.toHaveAttribute("aria-disabled");
      next().focus();
      await user().keyboard("{Enter}");
      await settle();
      expect(next()).toHaveAttribute("aria-disabled", "true");
      expect(next()).not.toHaveAttribute("disabled");
      expect(next()).toHaveFocus();
      expect(previous()).not.toHaveAttribute("aria-disabled");
    });

    it("carousel/keeps-focus: keep focus, and stay until it leaves once every slide fits", async () => {
      await mount();
      await user().click(next());
      await settle();
      expect(next()).toHaveFocus();

      layout.room = 2000;
      resize();
      await settle();
      expect(next()).toHaveFocus();
      expect(next()).toHaveAttribute("aria-disabled", "true");
      next().blur();
      await nextTick();
      expect(screen.queryByRole("button")).toBeNull();
    });

    it("carousel/quick-presses: count each press, from where the last one is going", async () => {
      await mount();
      await press(next());
      await press(next());
      await press(next());
      await settle();
      expect(count()).toBe("4 of 5");
      expect(said()).toEqual(["Garden, 4 of 5"]);
    });

    it("carousel/quick-presses: turn back while the first scroll is still on its way", async () => {
      await mount();
      await swipeTo(2);
      await press(next());
      await press(previous());
      await settle();
      expect(count()).toBe("2 of 5");
    });

    it("carousel/quick-presses: turn back from either end before the scroll has started", async () => {
      await mount();
      await press(next());
      await press(previous());
      await settle();
      expect(count()).toBe("1 of 5");
      await swipeTo(5);
      await press(previous());
      await press(next());
      await settle();
      expect(count()).toBe("5 of 5");
    });

    it("carousel/quick-presses: count from where people have swiped to, and not from the press before", async () => {
      await mount();
      await press(next());
      await grab();
      moveTo(list(), 3 * (layout.slide + layout.gap));
      await press(next());
      await settle();
      expect(count()).toBe("5 of 5");
    });
  });

  describe("the keyboard", () => {
    it("carousel/arrow-keys: move one slide on the list, and Home and End go to the ends", async () => {
      three();
      await mount({ slides: rooms(8) });
      const seen: Array<string | null | undefined> = [];
      for (const name of ["ArrowRight", "ArrowRight", "ArrowLeft", "End", "ArrowRight", "ArrowLeft", "Home", "ArrowLeft"]) {
        expect(key(name)).toBe(true);
        await settle();
        seen.push(count());
      }
      expect(seen).toEqual(["2–4 of 8", "3–5 of 8", "2–4 of 8", "6–8 of 8", "6–8 of 8", "5–7 of 8", "1–3 of 8", "1–3 of 8"]);
    });

    it("carousel/arrow-keys: stop at the ends, with one slide in view", async () => {
      await mount();
      key("ArrowLeft");
      await settle();
      expect(count()).toBe("1 of 5");
      key("End");
      await settle();
      key("ArrowRight");
      await settle();
      expect(count()).toBe("5 of 5");
    });

    it("carousel/arrow-keys: leave keys inside a slide, and up and down, alone", async () => {
      await mount();
      expect(key("ArrowRight", {}, screen.getAllByRole("link")[0])).toBe(false);
      expect(key("ArrowDown")).toBe(false);
      await settle();
      expect(count()).toBe("1 of 5");
    });

    it("carousel/modifier-keys: leave a key with a modifier to the browser", async () => {
      await mount();
      for (const modifier of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) {
        expect(key("ArrowRight", { [modifier]: true })).toBe(false);
      }
      await settle();
      expect(count()).toBe("1 of 5");
    });

    it("carousel/focus-in-view: brings in the whole slide that Tab and Shift+Tab reach", async () => {
      await mount();
      const keys = user();
      list().focus();
      for (const [index, el] of screen.getAllByRole("link").entries()) {
        await keys.tab();
        await settle();
        expect(el).toHaveFocus();
        expect(count()).toBe(`${index + 1} of 5`);
      }
      await keys.tab({ shift: true });
      await settle();
      expect(count()).toBe("4 of 5");
    });

    it("carousel/press-stays-put: never moves a slide that people press in, on a text field too", async () => {
      await mount({}, { slide: ({ slide }: { slide: CarouselSlide }) => h("input", { "aria-label": slide.label }) });
      const [, hall] = screen.getAllByRole("textbox");
      await user().click(hall!);
      await settle();
      expect(hall).toHaveFocus();
      expect(scrolls).toEqual([]);
      // The next key is the keyboard's again.
      const keys = user();
      await keys.tab();
      await settle();
      expect(count()).toBe("3 of 5");
    });
  });

  describe("when it moves", () => {
    it("carousel/never-moves-alone: stays on its slide for as long as nobody moves it", async () => {
      await mount();
      await vi.advanceTimersByTimeAsync(60_000);
      expect(scrolls).toEqual([]);
      expect(count()).toBe("1 of 5");
    });

    it("carousel/never-moves-alone: stays where people swiped to when they come back to the window", async () => {
      await mount();
      const [first] = screen.getAllByRole("link");
      list().focus();
      await user().tab();
      expect(first).toHaveFocus();
      // The window loses focus, and the link still has it.
      fireEvent.focusOut(first!);
      await swipeTo(3);
      fireEvent.focusIn(first!);
      await settle();
      expect(count()).toBe("3 of 5");
    });

    it("carousel/reduced-motion: slides smoothly, and goes at once with reduced motion", async () => {
      await mount();
      await press(next());
      await settle();
      calm = true;
      await press(next());
      await settle();
      expect(scrolls.map(({ behavior }) => behavior)).toEqual(["smooth", "instant"]);
      expect(count()).toBe("3 of 5");
    });

    it("carousel/count: says which slides are in view, and how many there are", async () => {
      await mount();
      expect(count()).toBe("1 of 5");
      await swipeTo(3);
      expect(count()).toBe("3 of 5");
    });

    it("carousel/count: says the range, with several slides in view", async () => {
      three();
      await mount();
      expect(count()).toBe("1–3 of 5");
    });

    it("carousel/announces-moves: says the slide's name and place once it stops, after a button or a key", async () => {
      await mount();
      await press(next());
      expect(said()).toEqual([]);
      await settle();
      expect(said()).toEqual(["Hall, 2 of 5"]);
      key("End");
      await settle();
      expect(said()).toEqual(["Hall, 2 of 5", "Attic, 5 of 5"]);
    });

    it("carousel/announces-moves: says the place alone, for slides with no label or with several in view", async () => {
      const { unmount } = await mount({ slides: [{ value: "a" }, { value: "b" }] });
      await press(next());
      await settle();
      expect(said()).toEqual(["2 of 2"]);
      unmount();
      position = 0;
      three();
      await mount({ slides: rooms(8) });
      await press(next());
      await settle();
      expect(said()).toEqual(["2 of 2", "4–6 of 8"]);
    });

    it("carousel/silent-otherwise: says nothing after a swipe, Tab, a resize or the app's own change", async () => {
      const { value } = await mountBound("s1");
      await swipeTo(3);
      value.value = "s1";
      await settle();
      list().focus();
      await user().tab();
      await user().tab();
      await settle();
      layout.room = 320;
      resize();
      await settle();
      expect(count()).toBe("2 of 5");
      expect(said()).toEqual([]);
    });

    it("carousel/silent-otherwise: says nothing after a swipe that follows a key with nowhere to go", async () => {
      await mount();
      key("Home");
      await swipeTo(2);
      expect(said()).toEqual([]);
    });

    it("carousel/silent-otherwise: says nothing after a swipe that takes over from a press", async () => {
      await mount();
      await press(next());
      await grab();
      await swipeTo(4);
      expect(count()).toBe("4 of 5");
      expect(said()).toEqual([]);
    });
  });

  describe("before the script, and when every slide fits", () => {
    it("carousel/before-script: sends every slide and a list that takes focus, and no button", async () => {
      document.body.innerHTML = await renderToString(createSSRApp({ render: () => photos({ modelValue: "s3" }) }));
      expect(screen.getAllByRole("listitem")).toHaveLength(5);
      expect(list()).toHaveAttribute("tabindex", "0");
      expect(screen.queryByRole("button")).toBeNull();
      expect(document.querySelector('[hidden], [inert], [data-slot="count"]')).toBeNull();
      document.body.innerHTML = "";
    });

    it("carousel/find-in-page: keeps the text of every slide in the page, where find in page looks", async () => {
      const { container } = await mount();
      for (const { label } of rooms(5)) {
        const slide = screen.getByText(`See the ${label}`);
        expect(slide.closest('[hidden], [inert], [style*="display"]')).toBeNull();
        expect(slide).toBeVisible();
      }
      // The browser scrolls to what it finds, and the Carousel follows.
      await swipeTo(4);
      expect(container.querySelector('[data-slot="count"]')).toHaveTextContent("4 of 5");
    });

    it("carousel/all-fit: has no buttons, count or tab stop when every slide is in view", async () => {
      await mount({ slides: rooms(1) });
      expect(screen.queryByRole("button")).toBeNull();
      expect(count()).toBeUndefined();
      expect(list()).not.toHaveAttribute("tabindex");
    });

    it("carousel/all-fit: copes with no slides, and with slides that arrive later", async () => {
      const slides = ref<Array<CarouselSlide>>([]);
      render({ render: () => photos({ slides: slides.value, modelValue: "s2" }) });
      await settle();
      expect(screen.queryByRole("button")).toBeNull();
      slides.value = rooms(5);
      await settle();
      expect(count()).toBe("2 of 5");
    });
  });

  describe("languages", () => {
    it("carousel/language: takes its words from labels and its numbers from locale", async () => {
      three();
      await mount({
        slides: rooms(8),
        locale: "fa-IR",
        labels: { previous: "قبلی", next: "بعدی", slides: "اسلایدها", count: "{current} از {total}" },
      });
      expect(screen.getByRole("list", { name: "اسلایدها" })).toBeInTheDocument();
      expect(count()).toBe(`${new Intl.NumberFormat("fa-IR").formatRange(1, 3)} از ۸`);
      await press(screen.getByRole("button", { name: "بعدی" }));
      await settle();
      expect(said()).toEqual([count()]);
    });

    it("carousel/follows-direction: goes on to the left where the page reads right to left", async () => {
      document.documentElement.dir = "rtl";
      await mount();
      await press(next());
      await settle();
      expect(count()).toBe("2 of 5");
      expect(scrolls.at(-1)!.left).toBeLessThan(0);
      key("ArrowLeft");
      await settle();
      expect(count()).toBe("3 of 5");
      key("ArrowRight");
      await settle();
      expect(count()).toBe("2 of 5");
    });
  });

  describe("what the app controls", () => {
    it("carousel/controllable: starts on value, follows it and reports each move once", async () => {
      const { value, changes } = await mountBound("s3");
      expect(count()).toBe("3 of 5");
      expect(changes).toEqual([]);
      await press(next());
      await press(next());
      await settle();
      expect(changes).toEqual(["s5"]);
      value.value = "s2";
      await settle();
      expect(count()).toBe("2 of 5");
      expect(changes).toEqual(["s5"]);
    });

    it("carousel/controllable: works with no value bound, and starts on the first slide", async () => {
      const onUpdate = vi.fn();
      await mount({ "onUpdate:modelValue": onUpdate });
      expect(onUpdate).not.toHaveBeenCalled();
      await press(next());
      await settle();
      expect(onUpdate).toHaveBeenCalledExactlyOnceWith("s2");
    });

    it("carousel/controllable: moves for a button in a slide that sets value, with focus still in it", async () => {
      const { value } = await mountBound("s1", {}, { slide: () => h("button", { onClick: () => (value.value = "s4") }, "Go") });
      const keys = user();
      list().focus();
      await keys.tab();
      await keys.keyboard("{Enter}");
      await settle();
      expect(count()).toBe("4 of 5");
      expect(screen.getAllByRole("button", { name: "Go" })[0]).toHaveFocus();
    });

    it("carousel/controllable: gives back the first slide in view, when the app asks for one that can't come first", async () => {
      three();
      const { value } = await mountBound("s1", { slides: rooms(8) });
      value.value = "s8";
      await settle();
      expect([count(), value.value]).toEqual(["6–8 of 8", "s6"]);
      // It's in view already, so nothing scrolls, and the value still comes back.
      value.value = "s7";
      await settle();
      expect(value.value).toBe("s6");
    });

    it("carousel/controllable: goes back when the app changes its mind before the list stops", async () => {
      const { value, changes } = await mountBound("s4");
      // Before the scroll has moved anything, on its way, and there but not yet still.
      for (const wait of [0, 30, 100]) {
        value.value = "s1";
        await vi.advanceTimersByTimeAsync(wait);
        value.value = "s4";
        await settle();
        expect([count(), value.value], `after ${wait}ms`).toEqual(["4 of 5", "s4"]);
      }
      expect(changes).toEqual([]);
      expect(said()).toEqual([]);
    });

    it("carousel/controllable: goes on with a press when the app is late to take the value before it", async () => {
      const value = ref("s1");
      const late = (next: string) => setTimeout(() => (value.value = next), 200);
      render({ render: () => photos({ modelValue: value.value, "onUpdate:modelValue": late }) });
      await settle();
      await press(next());
      // The list has stopped and said so, and the app hasn't written it down yet.
      await vi.advanceTimersByTimeAsync(300);
      expect([count(), value.value]).toEqual(["2 of 5", "s1"]);
      await press(next());
      await settle();
      expect([count(), value.value]).toEqual(["3 of 5", "s3"]);
      expect(scrolls).toHaveLength(2);
    });

    it("carousel/controllable: goes where the app asks after it turned that slide down", async () => {
      const value = ref("s1");
      const refuse = vi.fn();
      render({ render: () => photos({ modelValue: value.value, "onUpdate:modelValue": refuse }) });
      await settle();
      await press(next());
      await settle();
      expect(refuse).toHaveBeenCalledExactlyOnceWith("s2");
      await press(previous());
      await settle();
      value.value = "s2";
      await settle();
      expect(count()).toBe("2 of 5");
    });

    it("carousel/keeps-place: opens on its slide when it was hidden at first, or later", async () => {
      layout.hidden = true;
      const { value } = await mountBound("s3");
      layout.hidden = false;
      resize();
      await settle();
      expect(count()).toBe("3 of 5");

      layout.hidden = true;
      resize();
      value.value = "s4";
      await settle();
      expect(value.value).toBe("s4");
      // A browser forgets where a list was once it has no box.
      position = 0;
      layout.hidden = false;
      resize();
      await settle();
      expect([count(), value.value]).toEqual(["4 of 5", "s4"]);
    });

    it("carousel/slides-change: keeps the slide in view as others come and go", async () => {
      const slides = ref(rooms(5));
      const { value } = await mountSlides(slides, "s3");
      slides.value = [{ value: "s0", label: "Street" }, ...slides.value];
      await settle();
      expect([count(), value.value]).toEqual(["4 of 6", "s3"]);
      slides.value = slides.value.slice(2);
      await settle();
      expect([count(), value.value]).toEqual(["2 of 4", "s3"]);
    });

    it("carousel/slides-change: shows the slide that takes the place of the one that went", async () => {
      const slides = ref(rooms(5));
      const { value } = await mountSlides(slides, "s3");
      slides.value = slides.value.filter((slide) => slide.value !== "s3");
      await settle();
      expect([count(), value.value]).toEqual(["3 of 4", "s4"]);
      await swipeTo(4);
      slides.value = slides.value.slice(0, -1);
      await settle();
      expect([count(), value.value]).toEqual(["3 of 3", "s4"]);
      expect(said()).toEqual([]);
    });

    it("carousel/slides-change: goes on to the slide people pressed for as others come and go", async () => {
      const slides = ref(rooms(5));
      const { value } = await mountSlides(slides, "s1");
      await press(next());
      await vi.advanceTimersByTimeAsync(45);
      slides.value = rooms(6);
      await settle();
      expect([count(), value.value]).toEqual(["2 of 6", "s2"]);
      await press(next());
      await vi.advanceTimersByTimeAsync(45);
      slides.value = [{ value: "s0", label: "Street" }, ...slides.value];
      await settle();
      expect([count(), value.value]).toEqual(["4 of 7", "s3"]);
      expect(said()).toEqual(["Hall, 2 of 6", "Bathroom, 4 of 7"]);
      await press(next());
      slides.value = slides.value.filter((slide) => slide.value !== "s4");
      await settle();
      expect([count(), value.value]).toEqual(["5 of 6", "s5"]);
    });

    it("carousel/slides-change: leaves a swipe alone when a slide is added after it", async () => {
      const slides = ref(rooms(5));
      const { value } = await mountSlides(slides, "s1");
      await grab();
      const halfway = 1.6 * (layout.slide + layout.gap);
      moveTo(list(), halfway);
      slides.value = rooms(6);
      await nextTick();
      expect(position).toBe(halfway);
      await swipeTo(3);
      expect([count(), value.value]).toEqual(["3 of 6", "s3"]);
    });

    it("carousel/slides-change: keeps the slide people swiped to when one is added before it", async () => {
      const slides = ref(rooms(5));
      const { value } = await mountSlides(slides, "s1");
      await grab();
      moveTo(list(), 2 * (layout.slide + layout.gap));
      slides.value = [{ value: "s0", label: "Street" }, ...slides.value];
      await settle();
      expect([count(), value.value]).toEqual(["4 of 6", "s3"]);
      expect(said()).toEqual([]);
    });

    it("carousel/slides-change: goes to a slide that the app adds and picks during a scroll", async () => {
      const slides = ref(rooms(5));
      const { value } = await mountSlides(slides, "s1");
      await press(next());
      slides.value = rooms(6);
      value.value = "s6";
      await settle();
      expect([count(), value.value]).toEqual(["6 of 6", "s6"]);
      expect(said()).toEqual([]);
    });

    it("carousel/resize-keeps-slide: leaves the list to a swipe when a picture loads", async () => {
      await mount();
      await grab();
      const halfway = 1.6 * (layout.slide + layout.gap);
      moveTo(list(), halfway);
      resize();
      expect(position).toBe(halfway);
    });

    it("carousel/resize-keeps-slide: watches the slides that are added later too", async () => {
      const slides = ref(rooms(3));
      await mountSlides(slides, "s3");
      slides.value = rooms(4);
      await settle();
      layout.slide = 200;
      resize(screen.getAllByRole("listitem")[3]);
      await settle();
      expect(position).toBe(2 * (layout.slide + layout.gap));
    });

    it("carousel/resize-keeps-slide: keeps the first slide in view when its size changes", async () => {
      const { value } = await mountBound("s3");
      Object.assign(layout, { room: 500, slide: 460 });
      resize();
      await settle();
      expect([count(), value.value]).toEqual(["3 of 5", "s3"]);
      expect(position).toBe(2 * (layout.slide + layout.gap));
    });

    it("carousel/any-content: renders anything in a slide, which gets its slide", async () => {
      await mount({}, { slide: ({ slide }: { slide: CarouselSlide }) => [h("h3", slide.label), h("p", slide.value)] });
      expect(screen.getAllByRole("heading").map((el) => el.textContent)).toEqual(rooms(5).map(({ label }) => label));
      expect(screen.getAllByRole("listitem")[1]).toHaveTextContent("s2");
    });

    it("carousel/any-content: takes other icons for the buttons", async () => {
      await mount({}, { previous: () => h("i", "<"), next: () => h("i", ">") });
      expect(next()).toHaveTextContent(">");
      expect(previous()).toHaveTextContent("<");
    });

    it("leaves nothing listening on the page once it's gone", async () => {
      const added = vi.spyOn(document, "addEventListener");
      const removed = vi.spyOn(document, "removeEventListener");
      const { unmount } = await mount();
      const ours = added.mock.calls.filter(([type]) => type === "keydown");
      unmount();
      expect(ours).toHaveLength(1);
      expect(removed.mock.calls).toEqual(expect.arrayContaining(ours));
    });

    it("carousel/root-attributes: puts classes, attributes and listeners on the root", async () => {
      const onClick = vi.fn();
      await mount({ class: "flat", "data-test": "photos", onClick });
      const root = screen.getByRole("group");
      expect(root).toHaveClass("carousel", "flat");
      expect(root).toHaveAttribute("data-test", "photos");
      await press(next());
      expect(onClick).toHaveBeenCalledOnce();
    });

    it("carousel/dev-warnings: warns about a missing name, a repeated value and a value with no slide", async () => {
      await mount({ slides: rooms(2) });
      expect(warn).not.toHaveBeenCalled();
      await mountBound("nope", { label: undefined, slides: [{ value: "a" }, { value: "a" }] });
      const messages = warn.mock.calls.map(([message]) => String(message)).filter((message) => message.startsWith("[Carousel]"));
      expect(messages).toEqual([
        expect.stringContaining("has no name"),
        expect.stringContaining('more than one slide with the value "a"'),
        expect.stringContaining('no slide with the value "nope"'),
      ]);
    });
  });
});
