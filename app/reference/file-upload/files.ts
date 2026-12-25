/**
 * What a File Upload knows about files, with no Vue and no page in it: the `File`s people added, the
 * checks each one goes through, and the words for what's wrong. It works in any framework.
 */

/**
 * The files people added, by the id each has in the list. They're out here since the list is plain
 * data, which an app can store, compare and send, and a `File` isn't.
 *
 * A file stays until the page closes. Forgetting one as it leaves the list would lose it when a reset
 * or an undo brings it back, and the app would take it for a file that's already on the server.
 */
const added = new Map<string, File>();

/** Keeps a file people added, and returns the id it has in the list. */
export function keepFile(file: File): string {
  const id = `added-${added.size + 1}`;
  added.set(id, file);
  return id;
}

/** The browser's `File` for an id in the list, to send. There's none for a file that's already on the server. */
export function fileOf(id: string): File | undefined {
  return added.get(id);
}

/** Puts values where a sentence has `{name}`, `{names}`, `{count}`, `{limit}` or `{error}`. */
export const fill = (sentence: string, values: Record<string, string>) =>
  sentence.replaceAll(/\{(\w+)\}/g, (whole, key: string) => values[key] ?? whole);

const UNITS = ["byte", "kilobyte", "megabyte", "gigabyte"];

/**
 * A size in words, like "4.2 MB", in the units phones and macOS use. Beside a limit it takes two
 * decimals: a limit rounds down and a file over it rounds up, so the two never read the same.
 */
export function sizeText(bytes: number, locale: string, rounding: "round" | "floor" | "ceil" = "round"): string {
  const digits = rounding === "round" ? 1 : 2;
  const inUnit = (step: number) => Math[rounding]((bytes * 10 ** digits) / 1000 ** step) / 10 ** digits;
  let step = 0;
  while (step < UNITS.length - 1 && inUnit(step) >= 1000) {
    step += 1;
  }
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: UNITS[step],
    unitDisplay: step ? "short" : "long",
    maximumFractionDigits: digits,
  }).format(inUnit(step));
}

const tokensOf = (accept: string) =>
  accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);

/**
 * Whether `accept` takes a file. A drop and a paste never go through the picker, and people can turn its
 * filter off. When the browser can't tell a file's type and `accept` lists only types, the file goes
 * through, for the server to check.
 */
export function accepts(file: File, accept = ""): boolean {
  const tokens = tokensOf(accept);
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  const takes = (token: string) => {
    if (token.startsWith(".")) {
      return name.endsWith(token);
    }
    return token === "*/*" || (token.endsWith("/*") ? type.startsWith(token.slice(0, -1)) : type === token);
  };
  return !tokens.length || tokens.some(takes) || (!type && !tokens.some((token) => token.startsWith(".")));
}

/** The words this needs, a part of the component's labels. */
export interface LimitWords {
  image: string;
  video: string;
  audio: string;
  wrongType: string;
  tooBig: string;
  tooMany: string;
  folder: string;
}

/** What `accept` takes, in words, like "PDF and image". A type with no short name stays as it's written. */
export function acceptText(accept: string, words: LimitWords, locale: string): string {
  const names = tokensOf(accept).map((token) => {
    const [kind = "", subtype = ""] = token.split("/");
    if (subtype === "*" && (kind === "image" || kind === "video" || kind === "audio")) {
      return words[kind];
    }
    const short = token === "text/plain" ? "txt" : token.startsWith(".") ? token.slice(1) : subtype.replace("+xml", "");
    return /^[\w.]{1,5}$/.test(short) || token.startsWith(".") ? short.toUpperCase() : token;
  });
  return new Intl.ListFormat(locale).format(new Set(names));
}

export interface Limits {
  accept?: string;
  /** In bytes. */
  maxSize?: number;
  /** How many more files there's room for. */
  room: number;
  /** How many files there can be in all, for the error's text. */
  maxFiles: number;
}

/** Sorts what people picked into the files that fit, and one error for each limit the others broke. */
export function checkFiles(files: Array<File>, folders: Array<string>, limits: Limits, words: LimitWords, locale: string) {
  const { accept, maxSize = Infinity, room, maxFiles } = limits;
  const fitting: Array<File> = [];
  const wrongType: Array<string> = [];
  const tooBig: Array<string> = [];
  const tooMany: Array<string> = [];
  for (const file of files) {
    if (!accepts(file, accept)) {
      wrongType.push(file.name);
    } else if (file.size > maxSize) {
      tooBig.push(`${file.name} (${sizeText(file.size, locale, "ceil")})`);
    } else if (fitting.length >= room) {
      tooMany.push(file.name);
    } else {
      fitting.push(file);
    }
  }
  const errorOf = (sentence: string, names: Array<string>, limit = () => "") =>
    names.length ? [fill(sentence, { names: new Intl.ListFormat(locale).format(names), limit: limit() })] : [];
  const errors = [
    ...errorOf(words.folder, folders),
    ...errorOf(words.wrongType, wrongType, () => acceptText(accept ?? "", words, locale)),
    ...errorOf(words.tooBig, tooBig, () => sizeText(maxSize, locale, "floor")),
    ...errorOf(words.tooMany, tooMany, () => new Intl.NumberFormat(locale).format(maxFiles)),
  ];
  return { fitting, errors };
}
