/**
 * Reads a time people typed, and writes one the way the language does. `Intl` has the clock, the
 * digits and the words for AM and PM, so there's no format to set and no library.
 */
import { isTime, timeOf } from "./times";

const SHORT: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };

// Making a formatter is slow, and the text is read on each key. They're all in UTC, so the page's
// own time zone never moves a time.
const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(locale: string, options: Intl.DateTimeFormatOptions) {
  const key = `${locale} ${JSON.stringify(options)}`;
  const made = formatters.get(key) ?? new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });
  formatters.set(key, made);
  return made;
}
const stamp = (time: string) => Date.parse(`2026-01-01T${time}:00Z`);

/** Whether the language writes AM and PM. */
const hasPeriods = (locale: string) =>
  ["h11", "h12"].includes(formatter(locale, SHORT).resolvedOptions().hourCycle ?? "");
/** `h11` writes noon as 0:00 PM and `h24` writes midnight as 24:00, which the field couldn't read back. */
const clockOf = (locale: string): Intl.DateTimeFormatOptions => ({ ...SHORT, hourCycle: hasPeriods(locale) ? "h12" : "h23" });

/** `Intl` puts narrow and no-break spaces in a time, which nobody types. */
const write = (time: string, locale: string, options: Intl.DateTimeFormatOptions) =>
  isTime(time) ? formatter(locale, options).format(stamp(time)).replaceAll(/[\u00A0\u202F]/g, " ") : "";

/** A time as the field shows it, like "9:30 PM", or nothing when it isn't one. */
export const fieldText = (time: string, locale: string) => write(time, locale, clockOf(locale));
/** A time with its part of the day in words, like "9:30 at night", which shows a wrong AM or PM. */
export const inWords = (time: string, locale: string) => write(time, locale, { ...SHORT, dayPeriod: "long", hourCycle: "h12" });

/** A text without what people can't see or tell apart, like full-width digits and direction marks. */
const clean = (text: string) =>
  text
    .normalize("NFKC")
    .replaceAll(/[\u200E\u200F\u061C]/g, "")
    .toLowerCase();

/** Turns the language's own digits into 0 to 9. */
function toAsciiDigits(text: string, locale: string) {
  const { numberingSystem } = formatter(locale, {}).resolvedOptions();
  const digits = new Intl.NumberFormat(`en-u-nu-${numberingSystem}`, { useGrouping: false });
  return Array.from({ length: 10 }, (_, digit) => digit).reduce(
    (read, digit) => read.replaceAll(digits.format(digit), String(digit)),
    text,
  );
}

const WORD = /\p{L}[\p{L}\p{M}.]*/gu;
/** The words in a text, without the periods of "p.m.". */
const wordsIn = (text: string) => (text.match(WORD) ?? []).map((word) => word.replaceAll(".", ""));

interface Words {
  am: Array<string>;
  pm: Array<string>;
  /** Words around a time that say nothing about it, like "Uhr". */
  fillers: Set<string>;
}

// What people put on an hour or a minute, which `Intl` may leave out of its own times.
const ON_NUMBERS = ["h", "min", "uhr", "時", "分", "时", "点", "點", "시", "분"];

const words = new Map<string, Words>();
function wordsOf(locale: string): Words {
  const known = words.get(locale);
  if (known) {
    return known;
  }
  const partsAt = (time: string, options: Intl.DateTimeFormatOptions) => formatter(locale, options).formatToParts(stamp(time));
  const periodAt = (time: string) => {
    const period = partsAt(time, { ...SHORT, hourCycle: "h12" }).find(({ type }) => type === "dayPeriod");
    return wordsIn(clean(period?.value ?? "")).join("");
  };
  const literals = [SHORT, { hour: "numeric" } as const]
    .flatMap((options) => partsAt("21:30", options))
    .filter(({ type }) => type === "literal");
  const found: Words = {
    am: ["am", "a", periodAt("09:30")].filter(Boolean),
    pm: ["pm", "p", periodAt("21:30")].filter(Boolean),
    fillers: new Set([...ON_NUMBERS, ...literals.flatMap(({ value }) => wordsIn(clean(value)))]),
  };
  words.set(locale, found);
  return found;
}

/** The numbers in a text and its word for AM or PM, or nothing when there's anything else in it. */
function split(typed: string, locale: string) {
  const text = toAsciiDigits(clean(typed), locale).trim();
  const { fillers } = wordsOf(locale);
  const rest = text.replaceAll(WORD, " ");
  if (!/^[\s\d:.,]*$/.test(rest)) {
    return undefined;
  }
  return {
    period: wordsIn(text).filter((word) => !fillers.has(word)).join(""),
    numbers: rest.match(/\d+/g) ?? [],
    /** People are done with the hour, as in `9:`. */
    isHourDone: /\d\s*[:.,]\s*$/.test(rest),
  };
}

/** The hour on a 24-hour clock, or nothing for one that doesn't exist, like 13 AM. */
function hourWith(hour: number, isPm: boolean) {
  if (hour > 12) {
    return isPm ? hour : undefined;
  }
  if (hour === 0) {
    return isPm ? undefined : 0;
  }
  return (hour % 12) + (isPm ? 12 : 0);
}

/**
 * The time some text says, as `HH:mm`, or nothing. A time that doesn't exist, like 25:00, is nothing
 * too, and never another time.
 *
 * With AM and PM, a time without either is read as written: `2` is 2 AM and `12` is noon. It's the
 * other half of the day only when `allows` refuses the first and takes the second.
 */
export function readTime(typed: string, locale: string, allows: (time: string) => boolean): string | undefined {
  const { period = "", numbers = [] } = split(typed, locale) ?? {};
  const [first = ""] = numbers;
  const isRun = numbers.length === 1 && first.length > 2;
  // `930` and `2130` have their minutes in the last two digits.
  const [hours = "", minutes = "00", seconds = "00"] = isRun ? [first.slice(0, -2), first.slice(-2)] : numbers;
  const hour = Number(hours);
  const minute = Number(minutes);
  const isReal = /^\d{1,2}$/.test(hours) && /^\d{2}$/.test(minutes) && hour < 24 && minute < 60;
  // HTML may write a time with its seconds, as in `09:30:00`. Any other second would be lost.
  if (!isReal || seconds !== "00" || numbers.length > 3) {
    return undefined;
  }

  if (period) {
    const { am, pm } = wordsOf(locale);
    const isPm = pm.includes(period);
    const read = isPm || am.includes(period) ? hourWith(hour, isPm) : undefined;
    return read === undefined ? undefined : timeOf(read, minute);
  }
  const written = timeOf(hour, minute);
  // A zero in front, as in `02:30`, is how a 24-hour clock writes the morning.
  const hasTwoReadings = hasPeriods(locale) && hour >= 1 && hour <= 12 && !hours.startsWith("0");
  const other = timeOf((hour + 12) % 24, minute);
  return hasTwoReadings && !allows(written) && allows(other) ? other : written;
}

/** The times people could be on their way to typing. `2` is on the way to 2:00, 14:00 and 21:30. */
export function timesLike(typed: string, times: Array<string>, locale: string) {
  const { period = "", numbers = [], isHourDone = false } = split(typed, locale) ?? {};
  const [first, second = ""] = numbers;
  if (!first || numbers.length > 2) {
    return [];
  }
  const { am, pm } = wordsOf(locale);
  // `9p` and `9:` have the whole hour, while `9` may go on, as in `930`.
  const hasHour = numbers.length > 1 || isHourDone || (period !== "" && first.length < 3);
  return times.filter((time) => {
    const hour = Number(time.slice(0, 2));
    const minutes = time.slice(3);
    if (period && !(hour < 12 ? am : pm).some((word) => word.startsWith(period))) {
      return false;
    }
    const hours = [String(hour), time.slice(0, 2)];
    if (period || hasPeriods(locale)) {
      hours.push(String(hour % 12 || 12));
    }
    return hasHour ? hours.includes(first) && minutes.startsWith(second) : hours.some((each) => (each + minutes).startsWith(first));
  });
}
