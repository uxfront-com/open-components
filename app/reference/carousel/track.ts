// Where a Carousel's slides are, and which one a press goes to. Only `trackOf` reads the page. The rest
// works on numbers, counted from the side people start reading on, so right to left needs no case of its own.

export interface Track {
  /** Where each slide starts and ends along the list, in reading order. */
  slides: Array<{ start: number; end: number }>;
  /** How much of the row the list shows at once. */
  room: number;
  /** As far as the list scrolls. */
  max: number;
}

/** The first and the last slide fully in view, from 0, and whether the list is at an end. */
export interface View {
  from: number;
  to: number;
  atStart: boolean;
  atEnd: boolean;
  /** Every slide is in view, so there's nothing to scroll. */
  fits: boolean;
}

// Browsers round where a scroll ends, so two places this close are the same one.
const SAME = 1;

export const isRtl = (list: HTMLElement) => getComputedStyle(list).direction === "rtl";
/** How far the list has scrolled. The browser counts down from 0 where the page reads right to left. */
export const scrolledBy = (list: HTMLElement) => Math.abs(list.scrollLeft);
export const isSamePlace = (one: number, other: number) => Math.abs(one - other) < SAME;

export function trackOf(list: HTMLElement): Track {
  const rtl = isRtl(list);
  const box = list.getBoundingClientRect();
  // A slide snaps inside the list's padding, which leaves room for the focus rings in it.
  const style = getComputedStyle(list);
  const before = Number.parseFloat(style.scrollPaddingInlineStart) || 0;
  const after = Number.parseFloat(style.scrollPaddingInlineEnd) || 0;
  const origin = scrolledBy(list) - before;
  return {
    slides: [...list.children].map((slide) => {
      const rect = slide.getBoundingClientRect();
      const start = (rtl ? box.right - rect.right : rect.left - box.left) + origin;
      return { start, end: start + rect.width };
    }),
    room: list.clientWidth - before - after,
    max: list.scrollWidth - list.clientWidth,
  };
}

/** Where the list scrolls to for a slide to come first, or as near as the row allows. Past an end, that's the end. */
export const placeOf = (track: Track, index: number) =>
  Math.max(0, Math.min(track.slides[Math.min(index, track.slides.length - 1)]?.start ?? 0, track.max));

export function viewAt(track: Track, at: number): View {
  const inside = track.slides.flatMap(({ start, end }, index) =>
    start >= at - SAME && end <= at + track.room + SAME ? [index] : [],
  );
  // Halfway through a scroll, no slide may be all in view, so the nearest one counts.
  const distances = track.slides.map(({ start }) => Math.abs(start - at));
  const nearest = Math.max(0, distances.indexOf(Math.min(...distances)));
  return {
    from: inside[0] ?? nearest,
    to: inside.at(-1) ?? nearest,
    atStart: at <= SAME,
    atEnd: at >= track.max - SAME,
    fits: track.max <= SAME,
  };
}

/** The first slide that isn't all in view. */
export function slideAfter(track: Track, at: number): number {
  const cutOff = track.slides.findIndex(({ end }) => end > at + track.room + SAME);
  // A slide wider than the list is never all in view, so this always moves on by one.
  return cutOff === -1 ? track.slides.length - 1 : Math.max(cutOff, viewAt(track, at).from + 1);
}

/** As many slides back as fit in the list, so people see the ones they passed. */
export function slideBefore(track: Track, at: number): number {
  const last = track.slides.findLast(({ start }) => start < at - SAME);
  return last ? track.slides.findIndex((slide) => slide === last || last.end - slide.start <= track.room + SAME) : 0;
}
