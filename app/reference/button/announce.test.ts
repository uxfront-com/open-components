import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { announce, announceOnMount, prepareAnnouncer } from "./announce";

const region = () => document.querySelector<HTMLElement>('[role="status"]')!;
const messages = () => [...region().children].map((node) => node.textContent);

beforeEach(() => {
  region()?.remove();
  vi.useFakeTimers();
  // The clock starts at 0, where every region looks new. A page has been open for a while.
  vi.advanceTimersByTime(10_000);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("announce", () => {
  it("makes every message wait for a region it just added, and says them in order", () => {
    announce("Payment received");
    announce("Your plan is active");
    vi.advanceTimersByTime(60);
    announce("3 files uploaded");
    expect(messages()).toEqual([]);

    vi.advanceTimersByTime(40);
    expect(messages()).toEqual(["Payment received", "Your plan is active", "3 files uploaded"]);

    // The region has been there long enough by now, so the next one goes in at once.
    announce("Link copied");
    expect(messages()).toHaveLength(4);
  });

  it("speaks at once through a region that was prepared ahead", () => {
    prepareAnnouncer();
    announce("Changes saved");
    expect(messages()).toEqual(["Changes saved"]);
  });

  it("removes each message 5 seconds after it went in", () => {
    announce("Payment received");
    vi.advanceTimersByTime(100);
    announce("Link copied");
    vi.advanceTimersByTime(4999);
    expect(messages()).toHaveLength(2);
    vi.advanceTimersByTime(1);
    expect(messages()).toEqual([]);
  });

  it("starts over with a new region when the old one was taken out of the page", () => {
    announce("Lost with its region");
    region().remove();
    announce("Payment received");
    vi.advanceTimersByTime(100);
    expect(messages()).toEqual(["Payment received"]);
  });
});

describe("announceOnMount", () => {
  it("waits for a region that a component beside it prepared in the same task", () => {
    prepareAnnouncer();
    announceOnMount("Payment received");
    announce("Link copied");
    expect(messages()).toEqual([]);

    vi.advanceTimersByTime(100);
    expect(messages()).toEqual(["Payment received", "Link copied"]);
  });

  it("waits only for what's left of the region's first 100ms", () => {
    prepareAnnouncer();
    vi.advanceTimersByTime(70);
    announceOnMount("Payment received");
    vi.advanceTimersByTime(29);
    expect(messages()).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(messages()).toEqual(["Payment received"]);
  });

  it("speaks at once through a region that has been in the page for a while", () => {
    prepareAnnouncer();
    vi.advanceTimersByTime(100);
    announceOnMount("Payment received");
    expect(messages()).toEqual(["Payment received"]);
  });

  it("adds the region itself when nothing has, and waits for it", () => {
    announceOnMount("Payment received");
    expect(messages()).toEqual([]);
    vi.advanceTimersByTime(100);
    expect(messages()).toEqual(["Payment received"]);
  });
});
