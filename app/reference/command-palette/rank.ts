import { fold } from "../select/listbox";
import type { SelectOption } from "../select/listbox";

// Which commands match what people typed, and in what order. It knows nothing of the page,
// so you can test it, or swap it for a search of your own.

/** Something people can run. */
export interface Command extends SelectOption {
  /** Other words people use for it, like "create" for "New project". They're found, and never shown. */
  keywords?: Array<string>;
  /** The keys that run it from the page, as text to show, like "⌘N". Your page listens for them. */
  shortcut?: string;
  /** The commands its second step shows, like the people to assign something to. */
  page?: Array<Command | CommandGroup>;
}
/** A heading over some of the commands. */
export interface CommandGroup {
  label: string;
  commands: Array<Command>;
}

/** A command as the list shows it. The same one can be in two groups, so it's found by both. */
export interface Row extends Command {
  group: string | undefined;
}
/** A group, or a run of commands outside any group. */
export interface Section {
  label: string | undefined;
  rows: Array<Row>;
}

const isGroup = (item: Command | CommandGroup): item is CommandGroup => "commands" in item;

/** The groups and the runs of commands between them, copied, so a later change to `items` doesn't reach them. */
export function toSections(items: Array<Command | CommandGroup>) {
  const result: Array<Section> = [];
  for (const item of items) {
    if (isGroup(item)) {
      result.push({ label: item.label, rows: item.commands.map((command) => ({ ...command, group: item.label })) });
      continue;
    }
    const row = { ...item, group: undefined };
    const last = result.at(-1);
    if (last && last.label === undefined) {
      last.rows.push(row);
    } else {
      result.push({ label: undefined, rows: [row] });
    }
  }
  return result;
}

/** Typed text without the spaces around it, or more than one between its words. */
export const tidy = (text: string) => text.trim().replaceAll(/\s+/g, " ");

// Letters, their marks and digits make a word, in any script.
const words = (text: string) => text.split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);

// A short word with a typo is close to half the words there are, so it has to be typed right.
const TYPO_MIN_LENGTH = 4;

// Whether a word starts with what people typed, give or take one letter: two swapped, one
// wrong, one too many or one left out.
function nearlyStarts(word: string, typed: string) {
  if (typed.length < TYPO_MIN_LENGTH) {
    return false;
  }
  let at = 0;
  while (at < typed.length && typed[at] === word[at]) {
    at++;
  }
  const swapped = typed[at] === word[at + 1] && typed[at + 1] === word[at] && word.startsWith(typed.slice(at + 2), at + 2);
  const wrong = word.startsWith(typed.slice(at + 1), at + 1);
  const extra = word.startsWith(typed.slice(at + 1), at);
  const missing = word.startsWith(typed.slice(at), at + 1);
  return swapped || wrong || extra || missing;
}

/** How well a command matches, from 0 for its whole name to 5 for a typo, or `undefined` when it doesn't. */
export function rank(command: Command, text: string) {
  const typed = fold(tidy(text));
  const name = fold(tidy(command.label));
  const keywords = (command.keywords ?? []).map((keyword) => fold(tidy(keyword)));
  const typedWords = words(typed);
  const nameWords = words(name);
  const allWords = [...nameWords, ...keywords.flatMap(words)];
  // Each typed word starts one of these, in any order, so "proj new" finds "New project".
  const startWords = (list: Array<string>) =>
    typedWords.length > 0 && typedWords.every((part) => list.some((word) => word.startsWith(part)));

  const tests = [
    () => name === typed,
    () => name.startsWith(typed),
    () => startWords(nameWords),
    () => name.includes(typed),
    () => keywords.some((keyword) => keyword.includes(typed)) || startWords(allWords),
    () =>
      typedWords.length > 0 &&
      typedWords.every((part) => allWords.some((word) => word.startsWith(part) || nearlyStarts(word, part))),
  ];
  const place = tests.findIndex((test) => test());
  return place === -1 ? undefined : place;
}

/**
 * The commands that match, the best first, and their groups by their best match. Those that
 * match equally well keep the order they came in. A command in two groups shows once, in
 * the group that comes first.
 */
export function search(sections: Array<Section>, text: string) {
  const seen = new Set<string>();
  const found: Array<Section & { best: number }> = [];
  for (const { label, rows } of sections) {
    const matches: Array<{ row: Row; place: number }> = [];
    for (const row of rows) {
      const place = rank(row, text);
      if (place !== undefined && !seen.has(row.value)) {
        seen.add(row.value);
        matches.push({ row, place });
      }
    }
    if (!matches.length) {
      continue;
    }
    matches.sort((a, b) => a.place - b.place);
    // A group goes by its best command that can run, so the first of those in the list is
    // the best of them all, and it's the one Enter runs.
    const best = matches.find(({ row }) => !row.disabled)?.place ?? Infinity;
    found.push({ label, rows: matches.map(({ row }) => row), best });
  }
  // Infinity less Infinity isn't a number, so groups are compared rather than subtracted.
  found.sort((a, b) => (a.best === b.best ? 0 : a.best < b.best ? -1 : 1));
  return found.map(({ label, rows }): Section => ({ label, rows }));
}
