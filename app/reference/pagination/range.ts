export interface PaginationEntry {
  /** The same for a page wherever it shows, so its element stays, and keeps its focus, as the row changes. */
  key: string;
  /** A page, or a gap that stands for the ones left out. */
  kind: "page" | "gap";
  page: number;
}

/** A whole number that's never under `least`, whatever comes in, like the `Infinity` of a total divided by 0. */
export function wholeNumber(value: number, least: number): number {
  return Number.isFinite(value) ? Math.max(least, Math.floor(value)) : least;
}

/** `template` with its `{page}` and `{pages}` filled in. */
export function fillPage(template: string, page: number, pages?: number): string {
  return template.replaceAll("{page}", String(page)).replaceAll("{pages}", String(pages ?? ""));
}

const run = (from: number, to: number): Array<PaginationEntry> =>
  Array.from({ length: to - from + 1 }, (_, index) => ({ key: `page-${from + index}`, kind: "page", page: from + index }));
const gap = (side: "start" | "end"): PaginationEntry => ({ key: `gap-${side}`, kind: "gap", page: 0 });

/**
 * The pages to show: the first, the last, the current one and its siblings, with a gap for the rest.
 * With a total, there are as many entries on every page, so Next stays where it is. A gap always
 * stands for two pages or more, since a single page would take the same room.
 */
export function paginationRange(page: number, pages: number | undefined, siblings: number): Array<PaginationEntry> {
  const gapBefore = page - siblings > 3;
  if (pages === undefined) {
    return gapBefore ? [...run(1, 1), gap("start"), ...run(page - siblings, page)] : run(1, page);
  }
  // An end with no gap shows this many pages: the first or last, the two a gap would hide, and the
  // current one with its siblings.
  const edge = siblings * 2 + 3;
  if (pages <= edge + 2) {
    return run(1, pages);
  }
  if (!gapBefore) {
    return [...run(1, edge), gap("end"), ...run(pages, pages)];
  }
  if (page + siblings >= pages - 2) {
    return [...run(1, 1), gap("start"), ...run(pages - edge + 1, pages)];
  }
  return [...run(1, 1), gap("start"), ...run(page - siblings, page + siblings), gap("end"), ...run(pages, pages)];
}
