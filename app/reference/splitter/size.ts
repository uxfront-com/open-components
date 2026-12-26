// A Splitter's arithmetic and its keys. There's no Vue and no page in here, so it works in any framework.

/** The panel people can fold. */
export type Side = "start" | "end";

export interface Limits {
  min: number;
  max: number;
}

export interface Size {
  /** The start panel's share of the room, in percent. */
  value: number;
  /** The panel that can fold is folded. `value` is then the size it comes back at. */
  folded: boolean;
}

/** What people ask of the handle. Every size is in percent. */
export type Ask =
  | { kind: "drag"; to: number }
  /** Toward the end when `by` is above 0. `held` is a key that repeats. */
  | { kind: "step"; by: number; held?: boolean }
  | { kind: "limit"; last: boolean }
  | { kind: "fold" };

/** `Page Up` and `Page Down` take this many steps. */
const PAGE = 4;

// A drag gives a share like 41.66666666666667, and two decimals are finer than a pixel on any screen.
const tidy = (value: number) => Number(value.toFixed(2));

/** Limits that hold: from 0 to 100, and never crossed. */
export function limitsOf(min: number, max: number): Limits {
  const low = Math.min(100, Math.max(0, min));
  return { min: low, max: Math.max(low, Math.min(100, max)) };
}

/** The nearest size between the limits. */
export function settle(value: number, { min, max }: Limits) {
  return tidy(Math.min(max, Math.max(min, Number.isFinite(value) ? value : 50)));
}

/** What's left for the end panel. */
export const restOf = (value: number) => tidy(100 - value);

/** Where the handle is, in percent. A folded panel has no room at all. */
export function placeOf({ value, folded }: Size, side: Side | undefined) {
  if (folded && side) {
    return side === "start" ? 0 : 100;
  }
  return value;
}

/** Half way past its limit, a dragged panel folds. It keeps the size it had before the drag. */
function dragged(to: number, before: Size, limits: Limits, side: Side | undefined): Size {
  const folds = (side === "start" && to < limits.min / 2) || (side === "end" && to > (100 + limits.max) / 2);
  return folds ? { value: before.value, folded: true } : { value: settle(to, limits), folded: false };
}

function stepped(now: Size, by: number, held: boolean, limits: Limits, side: Side | undefined): Size {
  // Away from the edge the panel folds to.
  const opens = side === "start" ? by > 0 : by < 0;
  if (now.folded) {
    return { ...now, folded: !opens };
  }
  const value = settle(now.value + by, limits);
  // It's at the limit already, so this step folds the panel. A held key stops there, or people would fold it by accident.
  return { value, folded: !!side && !opens && !held && value === now.value };
}

/** The size people get for what they ask. `before` is the size from before the drag or the key. */
export function answer(ask: Ask, now: Size, before: Size, limits: Limits, side: Side | undefined): Size {
  switch (ask.kind) {
    case "drag":
      return dragged(ask.to, before, limits, side);
    case "step":
      return stepped(now, ask.by, ask.held ?? false, limits, side);
    case "limit":
      return { value: ask.last ? limits.max : limits.min, folded: false };
    case "fold":
      return side ? { value: now.value, folded: !now.folded } : now;
  }
}

/** A step that way changes nothing. */
export function isStuck(by: number, now: Size, limits: Limits, side: Side | undefined) {
  const next = stepped(now, by, false, limits, side);
  return next.value === now.value && next.folded === now.folded;
}

/**
 * What a key asks for. The handle goes where the arrow points, so Down makes the top panel of a vertical
 * Splitter bigger. On a side by side one, Up and Down raise and lower the size, as on every slider.
 */
export function askOf(key: string, held: boolean, step: number, vertical: boolean, rtl: boolean): Ask | undefined {
  const across = rtl ? -step : step;
  const up = vertical ? -step : step;
  const by = new Map([
    ["ArrowRight", across],
    ["ArrowLeft", -across],
    ["ArrowUp", up],
    ["ArrowDown", -up],
    ["PageUp", up * PAGE],
    ["PageDown", -up * PAGE],
  ]).get(key);
  if (by !== undefined) {
    return { kind: "step", by, held };
  }
  return key === "Home" || key === "End" ? { kind: "limit", last: key === "End" } : undefined;
}
