import { fireEvent, render, screen, waitFor, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, reactive } from "vue";
import type { VNodeChild } from "vue";
import { renderToString } from "vue/server-renderer";
import Dialog from "../dialog/Dialog.vue";
import CommandPalette from "./CommandPalette.vue";
import type { Command, CommandGroup, CommandPaletteProps } from "./CommandPalette.vue";
import { rank } from "./rank";

// jsdom has <dialog> but not showModal(), close() or scrollIntoView(), so these stand in for
// them. As in a browser, `close` fires in a task of its own, after close() has returned. They
// can't draw anything or make the page inert, which the checklist checks in a browser instead.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    if (this.open) {
      this.open = false;
      setTimeout(() => this.dispatchEvent(new Event("close")));
    }
  };
  Element.prototype.scrollIntoView = vi.fn();
});

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.mocked(Element.prototype.scrollIntoView).mockClear();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  warn.mockRestore();
});

const people: Array<Command> = [
  { value: "ada", label: "Ada Lovelace" },
  { value: "grace", label: "Grace Hopper" },
];
const commands: Array<Command | CommandGroup> = [
  {
    label: "Project",
    commands: [
      { value: "new", label: "New project", keywords: ["create", "add"], shortcut: "⌘N" },
      { value: "duplicate", label: "Duplicate project" },
      { value: "archive", label: "Archive project", disabled: true },
      { value: "assign", label: "Assign to…", page: people },
    ],
  },
  {
    label: "Account",
    commands: [
      { value: "settings", label: "Open settings" },
      { value: "sign-out", label: "Sign out everywhere" },
    ],
  },
];

type Props = Partial<CommandPaletteProps> & Record<string, unknown>;

// A page with a button that opens the palette and a text field of its own, the way you'd use it.
function page(props: Props = {}, slots: Record<string, (scope: { command: Command }) => VNodeChild> = {}) {
  const state = reactive<{ open: boolean; text: string; props: Props }>({ open: false, text: "", props });
  const onRun = vi.fn((_value: string) => {});
  const result = render({
    render: () => [
      h("button", { type: "button", onClick: () => (state.open = true) }, "Find a command"),
      h("input", { "aria-label": "Note" }),
      h(
        CommandPalette,
        {
          id: "commands",
          commands,
          ...state.props,
          open: state.open,
          "onUpdate:open": (open: boolean) => (state.open = open),
          text: state.text,
          "onUpdate:text": (text: string) => (state.text = text),
          onRun,
        },
        slots,
      ),
    ],
  });
  return { ...result, state, onRun };
}

const opener = () => screen.getByRole("button", { name: "Find a command" });
const palette = () => screen.getByRole("dialog");
const field = () => screen.getByRole("combobox");
const labels = () =>
  screen.queryAllByRole("option").map((option) => option.querySelector('[data-slot="option-label"]')?.textContent);
const highlighted = () => document.querySelector('[data-active="true"] [data-slot="option-label"]')?.textContent;
const spoken = () => document.querySelector(`[id="${field().getAttribute("aria-activedescendant")}"] [data-slot="option-label"]`)?.textContent;
const announced = () => [...palette().querySelectorAll('[role="status"] > div')].map((message) => message.textContent);

const later = (ms: number) => vi.advanceTimersByTimeAsync(ms);

async function openPalette(props: Props = {}, slots: Parameters<typeof page>[1] = {}) {
  const user = userEvent.setup({ advanceTimers: async (ms) => { if (vi.isFakeTimers()) { await vi.advanceTimersByTimeAsync(ms); } } });
  const result = page(props, slots);
  if (vi.isFakeTimers()) {
    // Vue skips an event as old as the listener it bubbles to, and a fake clock stands still.
    await later(1);
  }
  await user.click(opener());
  return { ...result, user };
}

describe("CommandPalette", () => {
  describe("the pattern", () => {
    it("is a modal dialog that holds a text field with the combobox role, and its listbox (command-palette/dialog-and-combobox, command-palette/role-and-name)", async () => {
      await openPalette();

      const dialog = screen.getByRole("dialog", { name: "Commands" });
      const text = within(dialog).getByRole("combobox", { name: "Search commands" });
      const list = within(dialog).getByRole("listbox", { name: "Commands" });
      expect(dialog.tagName).toBe("DIALOG");
      expect(text).toHaveAttribute("aria-autocomplete", "list");
      expect(text).toHaveAttribute("aria-expanded", "true");
      expect(text).toHaveAttribute("aria-controls", list.id);
      expect(within(list).getByRole("option", { name: "New project" })).toBeInTheDocument();
    });

    it("has a visible heading that names it (command-palette/visible-title)", async () => {
      await openPalette({ title: "Actions" });

      expect(screen.getByRole("heading", { level: 2, name: "Actions" })).toBeVisible();
      expect(screen.getByRole("dialog", { name: "Actions" })).toBeInTheDocument();
    });

    it("names its text field apart from the placeholder (command-palette/field-name)", async () => {
      await openPalette({ label: "Find a command", placeholder: "Type a command" });

      expect(screen.getByRole("combobox", { name: "Find a command" })).toHaveAttribute("placeholder", "Type a command");
    });

    it("moves focus to the text field as it opens (command-palette/initial-focus)", async () => {
      await openPalette();

      expect(field()).toHaveFocus();
    });

    it("isn't found while it's closed (command-palette/hidden-when-closed)", () => {
      page();

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(screen.queryByRole("option")).not.toBeInTheDocument();
    });

    it("names each group by its visible heading (command-palette/groups)", async () => {
      await openPalette();

      const group = screen.getByRole("group", { name: "Project" });
      expect(within(group).getAllByRole("option")).toHaveLength(4);
      expect(within(group).getByText("Project")).toBeVisible();
    });

    it("lists commands outside any group too", async () => {
      await openPalette({ commands: [people[0]!, { label: "More", commands: [people[1]!] }] });

      expect(labels()).toEqual(["Ada Lovelace", "Grace Hopper"]);
      expect(screen.getAllByRole("group")).toHaveLength(1);
    });

    it("describes a command by its shortcut, and leaves it out of the name (command-palette/shortcut-described)", async () => {
      await openPalette();

      const option = screen.getByRole("option", { name: "New project" });
      expect(option).toHaveAccessibleDescription("⌘N");
    });

    it("hides icons from assistive technologies (command-palette/icons-hidden)", async () => {
      await openPalette({}, { icon: ({ command }) => h("svg", { "aria-label": command.value }) });

      expect(screen.getByRole("option", { name: "New project" }).querySelector("svg")?.parentElement).toHaveAttribute("aria-hidden", "true");
    });

    it("draws a command the way the command slot says", async () => {
      await openPalette({}, { command: ({ command }) => h("strong", command.label) });

      expect(screen.getByRole("option", { name: "New project" }).querySelector("strong")).toBeInTheDocument();
    });
  });

  describe("the highlight", () => {
    it("highlights nothing on opening, then the best match as people type (command-palette/highlight-first)", async () => {
      const { user, onRun } = await openPalette();
      expect(highlighted()).toBeUndefined();

      await user.keyboard("{Enter}");
      expect(onRun).not.toHaveBeenCalled();
      expect(palette()).toBeVisible();

      await user.keyboard("dupl");
      expect(highlighted()).toBe("Duplicate project");
      await user.clear(field());
      expect(highlighted()).toBeUndefined();
    });

    it("highlights nothing for text the page put there", async () => {
      const { state } = await openPalette();
      state.text = "dupl";
      await nextTick();

      expect(labels()).toEqual(["Duplicate project"]);
      expect(highlighted()).toBeUndefined();
    });

    it("lets go of the command people moved to when the page changes the text", async () => {
      const { user, state } = await openPalette();
      await user.keyboard("pro{ArrowDown}");
      expect(highlighted()).toBe("Duplicate project");

      state.text = "project";
      await nextTick();
      expect(highlighted()).toBe("New project");
    });

    it("gives the highlighted command alone aria-selected (command-palette/highlight-selected)", async () => {
      const { user } = await openPalette();
      await user.keyboard("{ArrowDown}");

      expect(screen.getAllByRole("option", { selected: true })).toEqual([screen.getByRole("option", { name: "New project" })]);
      await user.keyboard("{ArrowDown}");
      expect(screen.getAllByRole("option", { selected: true })).toEqual([screen.getByRole("option", { name: "Duplicate project" })]);
    });

    it("moves with the arrow and page keys, past disabled commands, and stops at both ends (command-palette/keyboard)", async () => {
      const many = Array.from({ length: 25 }, (_, index) => ({ value: `${index}`, label: `Command ${index}`, disabled: index === 24 }));
      const { user } = await openPalette({ commands: many });

      const steps: Array<[string, string]> = [
        ["{ArrowDown}", "Command 0"],
        ["{ArrowUp}", "Command 0"],
        ["{ArrowDown}", "Command 1"],
        ["{PageDown}", "Command 11"],
        ["{PageUp}", "Command 1"],
        ["{PageUp}", "Command 0"],
        ["{PageDown}{PageDown}{PageDown}", "Command 23"],
        ["{ArrowDown}", "Command 23"],
      ];
      for (const [keys, label] of steps) {
        await user.keyboard(keys);
        expect(highlighted()).toBe(label);
        expect(spoken()).toBe(label);
      }
    });

    it("starts from the last command with ArrowUp", async () => {
      const { user } = await openPalette();
      await user.keyboard("{ArrowUp}");

      expect(highlighted()).toBe("Sign out everywhere");
    });

    it("keeps focus in the text field, and stays where it is under a pointer (command-palette/focus-in-text)", async () => {
      const { user } = await openPalette();
      await user.keyboard("{ArrowDown}");
      await user.hover(screen.getByRole("option", { name: "Open settings" }));
      expect(highlighted()).toBe("New project");

      await user.click(screen.getByRole("option", { name: "Archive project" }));
      await user.click(screen.getByText("Account"));
      expect(field()).toHaveFocus();
      expect(highlighted()).toBe("New project");
    });

    it("leaves letters, Space, Home, End and the side arrows to the text (command-palette/typing-edits)", async () => {
      const { user } = await openPalette();
      await user.keyboard("new p{ArrowDown}");
      await user.keyboard("{Home}{End}{ArrowLeft}{ArrowRight}");
      expect(highlighted()).toBe("New project");
      await user.keyboard("{Home}a{End}z");
      expect(field()).toHaveValue("anew pz");

      // With a modifier, an arrow selects or moves in the text.
      await user.clear(field());
      await user.keyboard("{Shift>}{ArrowDown}{/Shift}");
      expect(highlighted()).toBeUndefined();
    });

    it("scrolls the highlighted command into view (command-palette/highlight-in-view)", async () => {
      const { user } = await openPalette();
      await user.keyboard("{ArrowDown}{ArrowDown}");

      const scroll = vi.mocked(Element.prototype.scrollIntoView);
      expect(scroll).toHaveBeenLastCalledWith({ block: "nearest" });
      expect(scroll.mock.contexts.at(-1)).toBe(screen.getByRole("option", { name: "Duplicate project" }));
    });

    it("stays on the command people moved to, or goes away with it (command-palette/keep-choice)", async () => {
      const { user, state, onRun } = await openPalette();
      await user.keyboard("{ArrowDown}{ArrowDown}");

      state.props = { commands: [{ label: "Recent", commands: [people[0]!] }, ...commands] };
      await nextTick();
      expect(highlighted()).toBe("Duplicate project");

      state.props = { commands: people };
      await nextTick();
      expect(highlighted()).toBeUndefined();
      await user.keyboard("{Enter}");
      expect(onRun).not.toHaveBeenCalled();
      expect(palette()).toBeVisible();
    });

    it("tells apart the same command in two groups", async () => {
      const { user } = await openPalette({
        commands: [{ label: "Recent", commands: [{ value: "duplicate", label: "Duplicate project" }] }, ...commands],
      });
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");

      const options = screen.getAllByRole("option", { name: "Duplicate project" });
      expect(options).toHaveLength(2);
      expect(options[0]!.id).not.toBe(options[1]!.id);
      expect(options.map((option) => option.dataset.active)).toEqual([undefined, "true"]);
    });
  });

  describe("search", () => {
    it("puts the whole name first, then its start, the start of a word, anywhere, keywords and a typo (command-palette/ranked)", async () => {
      const { user } = await openPalette({
        commands: [
          { value: "typo", label: "Prot" },
          { value: "keyword", label: "Save as PDF", keywords: ["port"] },
          { value: "inside", label: "Export" },
          { value: "word", label: "Change port" },
          { value: "start", label: "Port forwarding" },
          { value: "whole", label: "Port" },
        ],
      });
      await user.keyboard("port");

      expect(labels()).toEqual(["Port", "Port forwarding", "Change port", "Export", "Save as PDF", "Prot"]);
    });

    it("finds words in any order", () => {
      expect(rank({ value: "new", label: "New project" }, "proj new")).toBe(2);
    });

    it("puts the group with the best command that can run first", async () => {
      const { user } = await openPalette({
        commands: [
          { label: "A", commands: [{ value: "a", label: "Port", disabled: true }, { value: "b", label: "Export" }] },
          { label: "B", commands: [{ value: "c", label: "Port forwarding" }] },
        ],
      });
      await user.keyboard("port");

      expect(labels()).toEqual(["Port forwarding", "Port", "Export"]);
      expect(highlighted()).toBe("Port forwarding");
    });

    it("finds a command by its keywords, and never shows them (command-palette/keywords)", async () => {
      const { user } = await openPalette();
      await user.keyboard("create");

      expect(labels()).toEqual(["New project"]);
      expect(palette()).not.toHaveTextContent("create");
    });

    it("forgives case, accents and one typo in a longer word (command-palette/forgiving-search)", () => {
      const open = { value: "open", label: "Open Zürich settings" };
      for (const text of ["OPEN", "zurich", "oepn", "opxn", "oppen", "setings", "  open   zurich "]) {
        expect(rank(open, text), text).toBeTypeOf("number");
      }
      for (const text of ["opxm", "oen", "…", "zzz"]) {
        expect(rank(open, text), text).toBeUndefined();
      }
    });

    it("puts a group with nothing that can run last", async () => {
      const { user } = await openPalette({
        commands: [
          { label: "A", commands: [{ value: "a", label: "Port", disabled: true }] },
          { label: "B", commands: [{ value: "b", label: "Prot" }] },
        ],
      });
      await user.keyboard("port");

      expect(labels()).toEqual(["Prot", "Port"]);
    });

    it("finds a word of the name with one of its keywords, ahead of a typo", () => {
      const command = { value: "new", label: "New project", keywords: ["create"] };
      expect(rank(command, "create proj")).toBe(4);
      expect(rank(command, "craete proj")).toBe(5);
    });

    it("goes back to the top of the list for a new search", async () => {
      const { user } = await openPalette({ filter: false });
      screen.getByRole("listbox").scrollTop = 80;
      await user.keyboard("a");

      expect(screen.getByRole("listbox").scrollTop).toBe(0);
    });

    it("shows a command that's in two groups once while people type, in the first (command-palette/shown-once)", async () => {
      const { user } = await openPalette({
        commands: [{ label: "Recent", commands: [{ value: "duplicate", label: "Duplicate project" }] }, ...commands],
      });
      await user.keyboard("dupl");

      expect(labels()).toEqual(["Duplicate project"]);
      expect(screen.getByRole("group", { name: "Recent" })).toBeInTheDocument();
    });
  });

  describe("an app's own results", () => {
    it("shows the commands it's given, in their order (command-palette/filter-off)", async () => {
      const { user } = await openPalette({ filter: false, commands: people });
      await user.keyboard("sign");

      expect(labels()).toEqual(["Ada Lovelace", "Grace Hopper"]);
    });

    it("highlights nothing, and runs nothing, until the results are for the text (command-palette/highlight-current)", async () => {
      const { user, state, onRun } = await openPalette({ filter: false, resultsFor: "", commands });
      await user.keyboard("dupl");
      expect(highlighted()).toBeUndefined();
      await user.keyboard("{Enter}");
      expect(onRun).not.toHaveBeenCalled();

      state.props = { filter: false, resultsFor: "dupl", commands: [{ value: "duplicate", label: "Duplicate project" }] };
      await nextTick();
      expect(highlighted()).toBe("Duplicate project");
      // One more letter, and they're for older text again.
      await user.keyboard("i");
      expect(highlighted()).toBeUndefined();
    });

    it("never highlights by itself without resultsFor, and the arrow keys still do", async () => {
      const { user } = await openPalette({ filter: false, commands: people });
      await user.keyboard("a");
      expect(highlighted()).toBeUndefined();
      await user.keyboard("{ArrowDown}");
      expect(highlighted()).toBe("Ada Lovelace");
    });
  });

  describe("what's heard", () => {
    it("waits for a pause in typing, and lets go when people delete or move the caret (command-palette/hear-typing)", async () => {
      vi.useFakeTimers();
      const { user } = await openPalette();
      await user.keyboard("dupl");
      expect(field()).not.toHaveAttribute("aria-activedescendant");
      await later(499);
      expect(field()).not.toHaveAttribute("aria-activedescendant");
      await later(1);
      expect(spoken()).toBe("Duplicate project");

      await user.keyboard("{ArrowLeft}");
      expect(field()).not.toHaveAttribute("aria-activedescendant");
      await user.keyboard("{ArrowDown}");
      expect(spoken()).toBe("Duplicate project");
      await user.keyboard("{End}{Backspace}");
      await later(1000);
      expect(highlighted()).toBe("Duplicate project");
      expect(field()).not.toHaveAttribute("aria-activedescendant");
    });

    it("announces the number of matches once typing pauses, never on every key (command-palette/result-count)", async () => {
      vi.useFakeTimers();
      const { user } = await openPalette();
      await user.keyboard("pro");
      await later(1399);
      expect(announced()).toEqual([]);
      await later(1);
      expect(announced()).toEqual(["3 commands"]);

      await user.keyboard("j{Backspace}{Backspace}{Backspace}{Backspace}dupx{Backspace}");
      await later(1400);
      // The option wasn't read out after a deletion, so its name goes with the count.
      expect(announced()).toEqual(["3 commands", "1 command. Duplicate project"]);
    });

    it("counts a command that's in two groups once", async () => {
      vi.useFakeTimers();
      const { user } = await openPalette({
        commands: [{ label: "Recent", commands: [people[0]!] }, { label: "Everyone", commands: people }],
      });
      await user.keyboard("a{Backspace}");
      await later(1400);

      expect(screen.getAllByRole("option")).toHaveLength(3);
      expect(announced()).toEqual(["2 commands"]);
    });

    it("says that nothing matches, in text that isn't an option (command-palette/no-results)", async () => {
      vi.useFakeTimers();
      const { user } = await openPalette();
      await user.keyboard("zzz");

      expect(screen.queryByRole("option")).not.toBeInTheDocument();
      expect(within(screen.getByRole("listbox")).queryByText("No commands found")).not.toBeInTheDocument();
      expect(palette().querySelector('[data-slot="empty"]')).toHaveTextContent("No commands found");
      await later(1400);
      expect(announced()).toEqual(["No commands found"]);
    });

    it("says that commands are loading, while people can still type (command-palette/loading)", async () => {
      vi.useFakeTimers();
      const { user, state } = await openPalette({ loading: true, commands: [] });
      expect(palette().querySelector('[data-slot="empty"]')).toHaveTextContent("Loading commands");
      await later(1400);
      expect(announced()).toEqual(["Loading commands"]);
      await user.keyboard("dupl");
      expect(field()).toHaveValue("dupl");
      await later(1400);

      // They come after people stopped typing, so they're said at once.
      state.props = { commands };
      await later(0);
      expect(highlighted()).toBe("Duplicate project");
      expect(announced().at(-1)).toBe("1 command");
    });

    it("says nothing about results for older text", async () => {
      vi.useFakeTimers();
      const { user, state } = await openPalette({ filter: false, resultsFor: "", commands: people });
      const shown = () => palette().querySelector('[data-slot="empty"]')?.textContent;
      await user.keyboard("dupl");
      await later(1400);
      expect(announced()).toEqual([]);
      expect(shown()).toBeUndefined();

      // An older answer that found nothing says nothing about the newer text, so it's still loading.
      state.props = { filter: false, resultsFor: "dup", commands: [] };
      await later(0);
      expect(shown()).toBe("Loading commands");

      state.props = { filter: false, resultsFor: "dupl", commands: [] };
      await later(0);
      expect(shown()).toBe("No commands found");
      expect(announced()).toEqual(["No commands found"]);
    });
  });

  describe("pages", () => {
    const openPeople = async (props: Props = {}) => {
      const result = await openPalette(props);
      await result.user.keyboard("assign{Enter}");
      return result;
    };

    it("opens a command's page of commands, with an empty text field (command-palette/pages)", async () => {
      const { user, onRun } = await openPeople();
      expect(screen.getByRole("dialog", { name: "Assign to…" })).toBeVisible();
      expect(field()).toHaveValue("");
      expect(field()).toHaveFocus();
      expect(labels()).toEqual(["Ada Lovelace", "Grace Hopper"]);
      expect(highlighted()).toBeUndefined();

      await user.keyboard("gr{Enter}");
      await waitFor(() => expect(onRun).toHaveBeenCalledExactlyOnceWith("grace"));
    });

    it("keeps a page as it was, and filters it, whatever the app's results do (command-palette/pages-keep)", async () => {
      vi.useFakeTimers();
      const { user, state, onRun } = await openPalette({ filter: false, resultsFor: "", commands });
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{Enter}");
      await later(0);
      const before = announced();

      state.props = { filter: false, resultsFor: "sign", loading: true, commands: [{ value: "sign-out", label: "Sign out everywhere" }] };
      await later(2000);
      expect(labels()).toEqual(["Ada Lovelace", "Grace Hopper"]);
      expect(palette().querySelector('[data-slot="empty"]')).not.toBeInTheDocument();
      expect(announced()).toEqual(before);

      await user.keyboard("sign");
      expect(labels()).toEqual([]);
      await user.keyboard("{Enter}");
      expect(onRun).not.toHaveBeenCalled();
      await user.clear(field());
      await user.keyboard("gr");
      expect(highlighted()).toBe("Grace Hopper");
    });

    it("keeps a page when its own list changes in place", async () => {
      const own = reactive([...people]);
      await openPeople({ commands: [{ value: "assign", label: "Assign to…", page: own }] });
      own.length = 0;
      await nextTick();

      expect(labels()).toEqual(["Ada Lovelace", "Grace Hopper"]);
    });

    it("names the page in the title, and announces it with its count at once (command-palette/page-announced)", async () => {
      vi.useFakeTimers();
      const { user } = await openPeople();
      await later(0);
      expect(screen.getByRole("heading", { name: "Assign to…" })).toBeVisible();
      expect(announced()).toEqual(["Assign to…. 2 commands"]);
      await later(3000);
      expect(announced()).toHaveLength(1);

      await user.keyboard("{Backspace}");
      await later(0);
      expect(announced().at(-1)).toBe("Commands. 6 commands");
    });

    it("goes back with the Back button, or Backspace in empty text, to the command people came from (command-palette/go-back)", async () => {
      const { user } = await openPeople();
      expect(screen.getByRole("button", { name: "Back" })).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Back" }));
      expect(screen.getByRole("dialog", { name: "Commands" })).toBeVisible();
      expect(screen.queryByRole("button", { name: "Back" })).not.toBeInTheDocument();
      expect(field()).toHaveFocus();
      expect(highlighted()).toBe("Assign to…");
      expect(spoken()).toBe("Assign to…");

      await user.keyboard("{Enter}a{Backspace}");
      expect(screen.getByRole("dialog", { name: "Assign to…" })).toBeVisible();
      await user.keyboard("{Backspace}");
      expect(screen.getByRole("dialog", { name: "Commands" })).toBeVisible();
      await user.keyboard("{Backspace}");
      expect(palette()).toBeVisible();
    });

    it("stops at the empty text while Backspace is held down", async () => {
      const { user } = await openPeople();
      await user.keyboard("a{Backspace>3}");

      expect(field()).toHaveValue("");
      expect(screen.getByRole("dialog", { name: "Assign to…" })).toBeVisible();
    });

    it("opens a page from a page, and goes back one at a time", async () => {
      const { user } = await openPeople({
        commands: [{ value: "assign", label: "Assign to…", page: [{ value: "team", label: "Team", page: people }] }],
      });
      await user.keyboard("team{Enter}");
      expect(screen.getByRole("dialog", { name: "Team" })).toBeVisible();
      await user.keyboard("{Escape}");
      expect(screen.getByRole("dialog", { name: "Assign to…" })).toBeVisible();
    });

    it("clears the text on Escape, then goes back, then closes, wherever focus is (command-palette/escape)", async () => {
      const { user, onRun } = await openPeople();
      await user.keyboard("a");

      for (const name of ["Search commands", "Back"]) {
        const target = name === "Back" ? screen.getByRole("button", { name }) : field();
        target.focus();
        if (name === "Back") {
          await user.type(field(), "a");
          target.focus();
        }
        await user.keyboard("{Escape}");
        expect(field()).toHaveValue("");
        expect(field()).toHaveFocus();
        expect(screen.getByRole("dialog", { name: "Assign to…" })).toBeVisible();
      }
      screen.getByRole("button", { name: "Back" }).focus();
      await user.keyboard("{Escape}");
      expect(screen.getByRole("dialog", { name: "Commands" })).toBeVisible();
      expect(field()).toHaveFocus();

      screen.getByRole("button", { name: "Close" }).focus();
      await user.keyboard("{Escape}");
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(opener()).toHaveFocus();
      expect(onRun).not.toHaveBeenCalled();
    });

    it("takes one step for an Escape that's held down", async () => {
      const { user } = await openPeople();
      await user.keyboard("a{Escape>5}");

      expect(field()).toHaveValue("");
      expect(screen.getByRole("dialog", { name: "Assign to…" })).toBeVisible();
    });
  });

  describe("running a command", () => {
    it("closes, gives focus back, then fires run (command-palette/closes-then-runs)", async () => {
      const { user, onRun } = await openPalette();
      const seen: Array<unknown> = [];
      onRun.mockImplementation(() => {
        seen.push(document.activeElement, screen.queryByRole("dialog"));
      });
      await user.keyboard("dupl{Enter}");

      await waitFor(() => expect(onRun).toHaveBeenCalled());
      expect(seen).toEqual([opener(), null]);
    });

    it("runs once for each Enter or click, and again the next time (command-palette/runs-once)", async () => {
      const { user, onRun } = await openPalette();
      await user.keyboard("dupl{Enter>4}{/Enter}");
      await waitFor(() => expect(onRun).toHaveBeenCalledTimes(1));

      await user.click(opener());
      expect(field()).toHaveValue("");
      await user.click(screen.getByRole("option", { name: "Duplicate project" }));
      await waitFor(() => expect(onRun).toHaveBeenCalledTimes(2));
      expect(onRun.mock.calls).toEqual([["duplicate"], ["duplicate"]]);
    });

    it("runs nothing for an Enter that's held down from before", async () => {
      const { user } = await openPalette();
      await user.keyboard("assign{Enter>4}{/Enter}");
      expect(screen.getByRole("dialog", { name: "Assign to…" })).toBeVisible();

      await user.keyboard("a");
      await fireEvent.keyDown(field(), { key: "Enter", repeat: true });
      expect(palette()).toBeVisible();
    });

    it("keeps a key that's still held down as it closes from the page behind it (command-palette/held-keys)", async () => {
      const { user, onRun } = await openPalette();
      const onKeydown = vi.fn();
      const press = async (init: KeyboardEventInit) => {
        const event = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init });
        document.activeElement!.dispatchEvent(event);
        await nextTick();
        return event.defaultPrevented;
      };

      for (const [key, text] of [["Enter", "dupl"], ["Escape", ""]] as const) {
        if (text) {
          await user.keyboard(text);
        }
        await press({ key });
        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
        expect(opener()).toHaveFocus();
        opener().addEventListener("keydown", onKeydown);
        // Browsers click a button for each Enter that isn't canceled.
        expect(await press({ key, repeat: true })).toBe(true);
        expect(await press({ key, repeat: true })).toBe(true);
        expect(onKeydown).not.toHaveBeenCalled();

        // From the next press, the keys are the page's again.
        expect(await press({ key })).toBe(false);
        expect(await press({ key, repeat: true })).toBe(false);
        expect(onKeydown).toHaveBeenCalledTimes(2);
        opener().removeEventListener("keydown", onKeydown);
        onKeydown.mockClear();
        await user.click(opener());
      }
      expect(onRun).toHaveBeenCalledExactlyOnceWith("duplicate");
    });

    it("leaves a key held down on the page alone when the page takes a closed palette away", async () => {
      const { user, unmount } = await openPalette();
      await user.keyboard("{Escape}");
      await user.keyboard("a");
      unmount();
      const repeat = new KeyboardEvent("keydown", { key: "ArrowDown", repeat: true, bubbles: true, cancelable: true });
      document.body.dispatchEvent(repeat);

      expect(repeat.defaultPrevented).toBe(false);
    });

    it("keeps a held key from the page that takes the palette away as it closes too", async () => {
      const state = reactive({ open: true });
      render({
        render: () =>
          state.open
            ? h(CommandPalette, { id: "commands", commands, open: true, "onUpdate:open": (open: boolean) => (state.open = open) })
            : h("button", "Delete"),
      });
      const user = userEvent.setup();
      await user.click(field());
      await user.keyboard("dupl{Enter>}");

      const repeat = new KeyboardEvent("keydown", { key: "Enter", repeat: true, bubbles: true, cancelable: true });
      screen.getByRole("button", { name: "Delete" }).dispatchEvent(repeat);
      expect(repeat.defaultPrevented).toBe(true);
      await user.keyboard("{/Enter}");
    });

    it("fires run with the value, and never for a command with a page (command-palette/run-event)", async () => {
      vi.useFakeTimers();
      const { user, onRun } = await openPalette();
      await user.click(screen.getByRole("option", { name: "Assign to…" }));
      await later(50);
      expect(onRun).not.toHaveBeenCalled();

      await user.click(screen.getByRole("option", { name: "Ada Lovelace" }));
      await later(50);
      expect(onRun).toHaveBeenCalledExactlyOnceWith("ada");
    });

    it("runs nothing when it's closed any other way, even after a run the page turned down", async () => {
      vi.useFakeTimers();
      const onRun = vi.fn();
      // `open` stays true whatever it asks, until the page changes its mind.
      const onUpdate = vi.fn();
      const { rerender } = render(CommandPalette, {
        props: { id: "commands", commands, open: true, onRun, "onUpdate:open": onUpdate },
      });
      const user = userEvent.setup({ advanceTimers: async (ms) => { await vi.advanceTimersByTimeAsync(ms); } });
      await later(1);
      await user.click(field());
      await user.keyboard("dupl{Enter}");
      expect(onUpdate).toHaveBeenCalledExactlyOnceWith(false);
      expect(palette()).toBeVisible();
      await user.click(screen.getByRole("button", { name: "Close" }));
      await rerender({ open: false });
      await later(50);

      expect(onRun).not.toHaveBeenCalled();
    });

    it("still runs when the page takes the palette away as it closes", async () => {
      const state = reactive({ open: true });
      const onRun = vi.fn();
      render({
        render: () =>
          state.open
            ? h(CommandPalette, { id: "commands", commands, open: true, "onUpdate:open": (open: boolean) => (state.open = open), onRun })
            : h("p", "Closed"),
      });
      const user = userEvent.setup();
      await user.click(field());
      await user.keyboard("dupl{Enter}");

      await waitFor(() => expect(onRun).toHaveBeenCalledExactlyOnceWith("duplicate"));
    });

    it("skips a disabled command, and never runs it (command-palette/disabled)", async () => {
      vi.useFakeTimers();
      const { user, onRun } = await openPalette();
      const option = screen.getByRole("option", { name: "Archive project" });
      expect(option).toHaveAttribute("aria-disabled", "true");
      await user.click(option);
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
      expect(highlighted()).toBe("Assign to…");

      await user.keyboard("archive");
      expect(labels()).toEqual(["Archive project"]);
      expect(highlighted()).toBeUndefined();
      await user.keyboard("{Enter}");
      await later(50);
      expect(onRun).not.toHaveBeenCalled();
    });

    it("runs nothing for an Enter that ends a composition (command-palette/composition)", async () => {
      const { user } = await openPalette();
      await user.keyboard("dupl");

      await fireEvent.keyDown(field(), { key: "Enter", isComposing: true });
      // Safari's, which comes once the composition has ended.
      await fireEvent.keyDown(field(), { key: "Enter", keyCode: 229 });
      await fireEvent.keyDown(field(), { key: "Escape", isComposing: true });
      expect(palette()).toBeVisible();
      expect(field()).toHaveValue("dupl");
    });

    it("submits nothing and adds nothing to a form around it (command-palette/form-safe)", async () => {
      const onSubmit = vi.fn((event: Event) => event.preventDefault());
      const onRun = vi.fn();
      const { container } = render({
        render: () => h("form", { onSubmit }, [h("input", { name: "note" }), h(CommandPalette, { id: "commands", commands, open: true, onRun })]),
      });
      const user = userEvent.setup();
      const form = container.querySelector("form")!;
      expect(field()).not.toHaveAttribute("name");
      expect([...form.elements]).not.toContain(field());

      await user.click(field());
      await user.keyboard("zzz{Enter}{Escape}dupl");
      expect(highlighted()).toBe("Duplicate project");
      expect([...new FormData(form).keys()]).toEqual(["note"]);
      await user.keyboard("{Enter}");
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it("has a close button (command-palette/close-button)", async () => {
      const { user, state } = await openPalette();
      await user.click(screen.getByRole("button", { name: "Close" }));

      expect(state.open).toBe(false);
      expect(opener()).toHaveFocus();
    });
  });

  describe("the shortcut", () => {
    it("opens it from the page, a button and a text field, and closes it when it's open (command-palette/open-from-anywhere)", async () => {
      const user = userEvent.setup();
      page();
      const note = screen.getByRole("textbox", { name: "Note" });

      for (const from of [document.body, opener(), note]) {
        if (from === document.body) {
          (document.activeElement as HTMLElement | null)?.blur();
        } else {
          from.focus();
        }
        await user.keyboard("{Control>}k{/Control}");
        expect(screen.getAllByRole("dialog")).toHaveLength(1);
        expect(field()).toHaveFocus();
        await user.keyboard("{Control>}k{/Control}");
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        // jsdom doesn't move focus off a control that's gone out of sight, as browsers do.
        if (from !== document.body) {
          expect(from).toHaveFocus();
        }
      }
    });

    it("is ⌘ on Apple devices, and the same physical key on another alphabet", async () => {
      vi.stubGlobal("navigator", { platform: "MacIntel" });
      const { state } = page();
      await fireEvent.keyDown(document.body, { key: "k", code: "KeyK", ctrlKey: true });
      expect(state.open).toBe(false);

      await fireEvent.keyDown(document.body, { key: "л", code: "KeyK", metaKey: true });
      expect(state.open).toBe(true);
    });

    it("goes by the letter on another Latin layout", async () => {
      const { state } = page();
      // On Dvorak, the key at K's place types T, and Ctrl+T is a new tab.
      await fireEvent.keyDown(document.body, { key: "t", code: "KeyK", ctrlKey: true });
      expect(state.open).toBe(false);
      await fireEvent.keyDown(document.body, { key: "k", code: "KeyV", ctrlKey: true });
      expect(state.open).toBe(true);
    });

    it("takes the key from the browser when it uses it, and opens once while it's held", async () => {
      const { state } = page();
      const press = (init = {}) => {
        const event = new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true, cancelable: true, ...init });
        document.body.dispatchEvent(event);
        return event.defaultPrevented;
      };

      expect(press({ shiftKey: true })).toBe(false);
      expect(press()).toBe(true);
      for (let repeats = 0; repeats < 3; repeats++) {
        // Drawn in between, as it is while people hold the keys down.
        await nextTick();
        expect(press({ repeat: true })).toBe(true);
        expect(state.open).toBe(true);
      }
    });

    it("leaves a keydown with no key alone, like the one browsers fire as they fill in a form", () => {
      const { state } = page();
      document.body.dispatchEvent(new Event("keydown", { bubbles: true }));

      expect(state.open).toBe(false);
    });

    it("does nothing when a control used the key, or another modal dialog is open (command-palette/shortcut-yields)", async () => {
      const user = userEvent.setup();
      const { state } = page();
      const note = screen.getByRole("textbox", { name: "Note" });
      note.addEventListener("keydown", (event) => event.preventDefault());
      note.focus();
      await user.keyboard("{Control>}k{/Control}");
      expect(state.open).toBe(false);

      const { rerender } = render(Dialog, { props: { id: "answer", title: "Delete project?", open: false } });
      await rerender({ open: true });
      const event = new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true, cancelable: true });
      document.body.dispatchEvent(event);
      expect(state.open).toBe(false);
      expect(event.defaultPrevented).toBe(false);
    });

    it("ignores a shortcut with no modifier, and says so (command-palette/shortcut-with-modifier)", async () => {
      for (const openShortcut of ["k", "shift+k", "cmd+k"]) {
        const { state, unmount } = page({ openShortcut });
        expect(warn).toHaveBeenLastCalledWith(expect.stringContaining(`"${openShortcut}"`));
        await fireEvent.keyDown(document.body, { key: "k" });
        await fireEvent.keyDown(document.body, { key: "K", shiftKey: true });
        expect(state.open).toBe(false);
        unmount();
      }
    });

    it("can be changed or turned off (command-palette/shortcut-off)", async () => {
      const { state } = page({ openShortcut: "" });
      await fireEvent.keyDown(document.body, { key: "k", ctrlKey: true });
      expect(state.open).toBe(false);

      state.props = { openShortcut: "mod+shift+p" };
      await nextTick();
      await fireEvent.keyDown(document.body, { key: "k", ctrlKey: true });
      expect(state.open).toBe(false);
      await fireEvent.keyDown(document.body, { key: "P", ctrlKey: true, shiftKey: true });
      expect(state.open).toBe(true);
    });

    it("takes the plus key too", async () => {
      const { state } = page({ openShortcut: "mod++" });
      await fireEvent.keyDown(document.body, { key: "+", ctrlKey: true });

      expect(state.open).toBe(true);
      expect(warn).not.toHaveBeenCalled();
    });

    it("stops listening once it's gone", async () => {
      const { state, unmount } = page();
      unmount();
      await fireEvent.keyDown(document.body, { key: "k", ctrlKey: true });

      expect(state.open).toBe(false);
    });
  });

  describe("the API", () => {
    it("takes commands as data (command-palette/command-data)", async () => {
      const { user } = await openPalette({
        commands: [{ value: "a", label: "Alpha", keywords: ["first"], shortcut: "⌘A", disabled: true, page: [] }],
      });

      const option = screen.getByRole("option", { name: "Alpha" });
      expect(option).toHaveAccessibleDescription("⌘A");
      expect(option).toHaveAttribute("aria-disabled", "true");
      await user.keyboard("first");
      expect(labels()).toEqual(["Alpha"]);
    });

    it("opens and holds the text by itself, or as the page binds them (command-palette/controllable)", async () => {
      const user = userEvent.setup();
      const { emitted, unmount } = render(CommandPalette, { props: { id: "commands", commands } });
      await user.keyboard("{Control>}k{/Control}");
      await user.keyboard("dupl");
      expect(field()).toHaveValue("dupl");
      expect(emitted("update:open")).toEqual([[true]]);
      expect(emitted("update:text")?.at(-1)).toEqual(["dupl"]);
      unmount();

      const { state } = await openPalette();
      state.text = "sign";
      await nextTick();
      expect(field()).toHaveValue("sign");
      state.open = false;
      await nextTick();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(state.text).toBe("");
    });

    it("keeps text the page set before it opened", async () => {
      const { state } = page();
      state.text = "sign";
      state.open = true;
      await nextTick();

      expect(field()).toHaveValue("sign");
      expect(labels()).toEqual(["Sign out everywhere", "Assign to…"]);
    });

    it("takes every string it shows or announces from a prop (command-palette/translatable)", async () => {
      vi.useFakeTimers();
      const { user, state } = await openPalette({
        title: "Befehle",
        label: "Befehle suchen",
        placeholder: "Befehl eingeben",
        closeLabel: "Schließen",
        backLabel: "Zurück",
        emptyLabel: "Keine Befehle gefunden",
        loadingLabel: "Befehle werden geladen",
        resultLabel: "{count} Befehl",
        resultsLabel: "{count} Befehle",
        commands: [{ value: "assign", label: "Zuweisen", page: people }],
      });
      expect(screen.getByRole("dialog", { name: "Befehle" })).toBeVisible();
      expect(screen.getByRole("combobox", { name: "Befehle suchen" })).toHaveAttribute("placeholder", "Befehl eingeben");
      expect(screen.getByRole("button", { name: "Schließen" })).toBeVisible();

      await user.click(screen.getByRole("option", { name: "Zuweisen" }));
      await later(0);
      expect(screen.getByRole("button", { name: "Zurück" })).toBeVisible();
      await user.keyboard("a{Backspace}ada");
      await later(1400);
      await user.keyboard("zzz");
      await later(1400);
      await user.keyboard("{Escape}{Escape}");
      await later(0);
      state.props = { ...state.props, loading: true };
      await later(0);
      expect(announced()).toEqual([
        "Zuweisen. 2 Befehle",
        "1 Befehl",
        "Keine Befehle gefunden",
        "Befehle. 1 Befehl",
        "Befehle werden geladen",
      ]);
    });

    it("puts classes, styles and attributes on the dialog (command-palette/root-attributes)", async () => {
      const onKeyup = vi.fn();
      const { user } = await openPalette({ class: "wide", style: { color: "red" }, "data-testid": "commands", onKeyup });
      await user.keyboard("a");

      expect(palette()).toHaveClass("command-palette", "wide");
      expect(palette()).toHaveStyle({ color: "rgb(255, 0, 0)" });
      expect(palette()).toHaveAttribute("data-testid", "commands");
      expect(onKeyup).toHaveBeenCalled();
    });

    it("mirrors its size and the highlight, and marks its parts (command-palette/data-attributes)", async () => {
      const { user } = await openPalette({ size: "lg" }, { icon: () => h("svg") });
      expect(palette()).toHaveAttribute("data-size", "lg");
      await user.keyboard("{ArrowDown}");
      expect(screen.getByRole("option", { selected: true })).toHaveAttribute("data-active", "true");

      const parts = new Set([...palette().querySelector('[data-slot="body"]')!.querySelectorAll("[data-slot]")].map((part) => part.getAttribute("data-slot")));
      expect([...parts]).toEqual(["palette", "search", "control", "list", "group", "group-label", "option", "icon", "option-label", "shortcut"]);
    });

    it("renders the same markup every time, on the server too, and keeps a command's ID as the list narrows (command-palette/deterministic-dom)", async () => {
      const props = { id: "commands", commands };
      const server = await renderToString(createSSRApp(CommandPalette, props));
      expect(await renderToString(createSSRApp(CommandPalette, props))).toBe(server);
      expect(server).not.toMatch(/<dialog[^>]* open/);
      expect(server).not.toMatch(/ id="(?!commands)/);

      const { user } = await openPalette();
      const before = screen.getByRole("option", { name: "Sign out everywhere" }).id;
      await user.keyboard("sign");
      expect(screen.getByRole("option", { name: "Sign out everywhere" }).id).toBe(before);
      const ids = [...document.querySelectorAll("[id]")].map((el) => el.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it("fits the room an on-screen keyboard leaves, and ignores zooming in", async () => {
      const view = Object.assign(new EventTarget(), { height: 800, scale: 1 });
      vi.stubGlobal("visualViewport", view);
      await openPalette();
      const room = () => palette().style.getPropertyValue("--command-palette--room");
      expect(room()).toBe("800px");

      Object.assign(view, { height: 400, scale: 2 });
      view.dispatchEvent(new Event("resize"));
      await nextTick();
      expect(room()).toBe("800px");
      Object.assign(view, { height: 420, scale: 1 });
      view.dispatchEvent(new Event("resize"));
      await nextTick();
      expect(room()).toBe("420px");
    });

    it("warns in development about values and shortcuts that clash, and not about a command in two groups (command-palette/dev-warnings)", () => {
      const recent = { label: "Recent", commands: [{ value: "duplicate", label: "Duplicate project" }] };
      const first = page({ commands: [recent, ...commands] });
      expect(warn).not.toHaveBeenCalled();

      render(CommandPalette, { props: { id: "other", commands: [] } });
      expect(warn).toHaveBeenLastCalledWith(expect.stringContaining("another palette"));
      first.unmount();

      page({ openShortcut: "", commands: [people[0]!, people[0]!] });
      expect(warn).toHaveBeenLastCalledWith(expect.stringContaining('"ada" twice in one group'));
      page({ openShortcut: "", commands: [people[0]!, { label: "More", commands: [{ value: "ada", label: "Ada" }] }] });
      expect(warn).toHaveBeenLastCalledWith(expect.stringContaining('two names for "ada"'));
      page({ openShortcut: "k" });
      expect(warn).toHaveBeenLastCalledWith(expect.stringContaining("give it a modifier"));
    });
  });
});
