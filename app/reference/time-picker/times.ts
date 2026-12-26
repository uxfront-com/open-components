/**
 * What a time is here: `HH:mm` on a 24-hour clock, with no date and no time zone, as in
 * `<input type="time">`. This has the day's limits, its taken times and its list.
 */

/** Times people can't type or pick. */
export interface UnavailableTimes {
  start: string;
  /** The first time that's free again. Without it, `start` alone is taken. */
  end?: string;
  /** Why, in words people read, like "Fully booked". */
  reason?: string;
}

const DAY = 24 * 60;

export const isTime = (time: string | undefined): time is string => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time ?? "");

const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
export const timeOf = (hour: number, minute: number) =>
  `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
/** The minutes from one time to the next one that reads `to`, past midnight when that's tomorrow. */
const minutesUntil = (from: string, to: string) => (minutesOf(to) - minutesOf(from) + DAY) % DAY;

/** The entry that takes a time, if there's one. Its `end` is free, so a meeting until 16:00 leaves 16:00 open. */
export const takenBy = (time: string, unavailable: Array<UnavailableTimes>) =>
  unavailable.find(
    ({ start, end }) =>
      isTime(start) && (time === start || (isTime(end) && minutesUntil(start, time) < minutesUntil(start, end))),
  );

/** The times from `min` to `max`, some minutes apart. With `min` later than `max`, they go past midnight. */
export function listTimes(min = "00:00", max = "23:59", interval = 30) {
  const count = Math.floor(minutesUntil(min, max) / interval) + 1;
  return Array.from({ length: count }, (_, index) => {
    const minutes = (minutesOf(min) + index * interval) % DAY;
    return timeOf(Math.floor(minutes / 60), minutes % 60);
  });
}

/** The time a list opens at: the one asked for, or the next one it has, or its first. */
export function nextIn(times: Array<string>, asked: string) {
  const [first = ""] = times;
  return times.find((time) => minutesUntil(first, time) >= minutesUntil(first, asked)) ?? first;
}
