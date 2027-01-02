---
title: Command Palette
description: How to build a command palette people open from anywhere, that runs the right command, talks to screen readers and gives focus back when it's done.
seo:
  title: "Accessible Command Palette - Guidelines"
navigation:
  title: Overview
  category: Overlays
---

Command palettes let people run any command in an app by typing a few letters of its name. They press `⌘K`, type "arch", press `Enter` and the project is archived. They're quick once you know them, and most of them are built for the people who already do.

Think of a palette that says nothing to a screen reader as the list changes, one that takes a browser's shortcut with no way to turn it off, or one that runs "Sign out everywhere" since the results for what people typed hadn't arrived yet. And when the shortcut is the only way in, people on a phone can't open any of them.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/command-palette/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a command palette looks, from its parts, its groups and its icons to the highlight, its states and its tokens.
:::

:::card{to="/docs/components/command-palette/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a command palette behaves for every person, input and setting, from its shortcut and its keys to search, screen readers and phones.
:::

:::card{to="/docs/components/command-palette/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Command Palette, with commands as typed data, one event that runs them and a way to bring your own search.
:::

:::card{to="/docs/components/command-palette/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a command palette, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Command Palette from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can open each palette and type in it as you read. It opens inside its example's frame, which stands for the screen.

Inkline's Command Palette adds a `color` and a `variant`. The examples leave both at their defaults, `neutral` and `solid`, and the playground has a control for each.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Command Palette with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/command-palette/ax#deterministic).

`⌘K` or `Ctrl+K`, the palette's default shortcut, works once focus is in an example, so click in its frame first. Everywhere else on the page, the same keys open this site's search.

::inkline-example{example="command-palette/CommandPalettePlayground" title="Command Palette playground" controls :height="512"}
::

| Aspect   | Command Palette                                                                                     |
| -------- | --------------------------------------------------------------------------------------------------- |
| Element  | A [Dialog](/docs/components/dialog) that holds an `<input>` and a list of commands                  |
| Role     | `dialog`, with a `combobox` that controls a `listbox` of options                                    |
| Name     | The Dialog's visible title, and an `aria-label` on the text field                                   |
| Shortcut | `⌘K` on Apple devices and `Ctrl+K` elsewhere, until you change it or turn it off                    |
| Keyboard | Typing finds, the arrow keys move, `Enter` runs and `Escape` takes one step back                    |
| Search   | Its own, by name, keywords and one typo, or yours with `filter` off                                 |
| States   | Open, closed and loading, with highlighted and disabled commands                                    |
| Sizes    | `sm`, `md` and `lg`, the Dialog's three widths                                                      |
| Pattern  | The APG's [Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), around its [Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) |
| WCAG 2.2 | 1.3.1, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.3, 2.4.7, 4.1.2 and 4.1.3, among others                    |

A palette is a second way to reach your commands, and never the only one. [Command Palette or something else?](/docs/components/command-palette/ux#command-palette-or-something-else) says when to pick one.

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A command palette meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Command Palette, so they're the ones to check when you build or review one. **Usage** rules are met by the app that uses it, like having a visible button that opens it, so they're the ones to check when you review an app. **Both** rules need the two to work together, like keywords: the Command Palette finds commands by them, once you give it some.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and many of the rules rest on it and name the success criteria behind them. A few come from **HTML**, **WAI-ARIA** and the **APG**. The rest are our own **Open Components** rules, like closing before a command runs once.

Where a rule goes further than WCAG asks at level AA, its basis says so. Reduced motion comes from level **AAA**. A rule that asks for more than its criterion says **beyond**, like being able to turn the shortcut off. WCAG asks for that only when a shortcut is a single character.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/command-palette/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/command-palette/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/command-palette/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/command-palette/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves.

`CommandPalette.vue` has the markup, the look and the keys. `rank.ts` decides the order of the matches, and `shortcut.ts` listens for the shortcut. It renders the Dialog, so copy that and its `modal.ts` from the [Dialog](/docs/components/dialog#reference-implementation). You'll also need `listbox.ts` from the [Select](/docs/components/select#reference-implementation), and `Button.vue`, `announce.ts` and `tokens.css` from the [Button](/docs/components/button#reference-implementation).

The tests are in `CommandPalette.test.ts`. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`. The tests stand in for what jsdom lacks, as [Unit tests](/docs/components/command-palette/ax#unit-tests) explains.

::code-collapse
:::code-group
```vue [CommandPalette.vue]
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, onUnmounted, ref, shallowRef, useTemplateRef, watch } from "vue";
import { announce } from "../button/announce";
import Button from "../button/Button.vue";
import Dialog from "../dialog/Dialog.vue";
import type { DialogCloseReason } from "../dialog/Dialog.vue";
import { topModal } from "../dialog/modal";
import { COUNT_PAUSE, useListbox } from "../select/listbox";
import type { SelectItem } from "../select/listbox";
import { search, tidy, toSections } from "./rank";
import type { Command, CommandGroup, Row, Section } from "./rank";
import { listenFor } from "./shortcut";

export type { Command, CommandGroup };

export interface CommandPaletteProps {
  /** The dialog's `id`, which every other ID starts with, so they're the same on the server and the client. */
  id: string;
  /** What people can run: commands, and groups of them. */
  commands: Array<Command | CommandGroup>;
  /** The heading that names the palette. On a second step, the command that opened it takes its place. */
  title?: string;
  /** The text field's name, which screen readers read and voice control users say. */
  label?: string;
  /** Text shown in the empty field, like "Type a command". */
  placeholder?: string;
  /** Opens and closes it from anywhere: `mod` is ⌘ on Apple devices and Ctrl elsewhere. `""` turns it off. */
  openShortcut?: string;
  /** Finds and ranks the commands as people type. Off, the first page shows `commands` as they are. */
  filter?: boolean;
  /**
   * With `filter` off, the text that `commands` are the results for. Until it's the text in
   * the field, nothing is highlighted, so Enter can't run a result of an older search.
   */
  resultsFor?: string;
  /** Says that commands are on their way. */
  loading?: boolean;
  /** How wide it gets, at most, as on the Dialog. */
  size?: "sm" | "md" | "lg";
  /** The close button's name. */
  closeLabel?: string;
  /** The name of the button that goes back a page. */
  backLabel?: string;
  /** Shown, and announced, when no command matches. */
  emptyLabel?: string;
  /** Shown, and announced, while commands load. */
  loadingLabel?: string;
  /** What screen readers hear once people stop typing, for one match. `{count}` is the number. */
  resultLabel?: string;
  /** The same, for any other number of matches. */
  resultsLabel?: string;
}

const {
  id,
  commands,
  title = "Commands",
  label = "Search commands",
  placeholder,
  openShortcut = "mod+k",
  filter = true,
  resultsFor,
  loading = false,
  size = "md",
  closeLabel = "Close",
  backLabel = "Back",
  emptyLabel = "No commands found",
  loadingLabel = "Loading commands",
  resultLabel = "{count} command",
  resultsLabel = "{count} commands",
} = defineProps<CommandPaletteProps>();

/** Whether it's open. Bind it to open the palette from a button. */
const open = defineModel<boolean>("open", { default: false });
/** What people typed. Bind it to search for commands yourself, with `filter` off. */
const text = defineModel<string>("text", { default: "" });

const emit = defineEmits<{
  /** People ran a command. It fires with its `value`, once the palette has closed and given focus back. */
  run: [value: string];
}>();

defineSlots<{
  /** A command's icon, before its name. It's hidden from assistive technologies, since the name says it all. */
  icon?: (props: { command: Command }) => unknown;
  /** How a command reads in the list, in place of its label. No buttons, links or fields: an option can't hold any. */
  command?: (props: { command: Command; active: boolean }) => unknown;
}>();

const dialog = useTemplateRef<InstanceType<typeof Dialog>>("dialog");
const control = useTemplateRef<HTMLInputElement>("control");
const list = useTemplateRef<HTMLElement>("list");
const element = () => dialog.value?.$el as HTMLDialogElement | undefined;

// The pages people opened, one inside the other. Each is a copy of the command's own, so
// new commands, like a server's results that come late, never change the page people are on.
interface Page {
  command: Row;
  sections: Array<Section>;
}
const pages = shallowRef<Array<Page>>([]);
const page = computed(() => pages.value.at(-1));
const heading = computed(() => page.value?.command.label ?? title);

const query = computed(() => tidy(text.value));
// A page has all of its commands from the start, so the palette always filters it.
const filtering = computed(() => filter || !!page.value);
const everything = computed(() => page.value?.sections ?? toSections(commands));
const sections = computed(() => (query.value && filtering.value ? search(everything.value, query.value) : everything.value));
const rows = computed(() => sections.value.flatMap((section) => section.rows));
// The commands on screen are the results for other text, with better ones on their way.
const stale = computed(
  () => !filtering.value && !!query.value && resultsFor !== undefined && tidy(resultsFor) !== query.value,
);

// The command people moved to, by its group and value rather than by its place, so the
// highlight follows it as the list changes, and never lands on another. It lasts as long
// as the text it was picked for.
interface Moved {
  group: string | undefined;
  value: string;
  query: string;
}
const moved = shallowRef<Moved>();
// Whether people typed since the page opened. Text your page puts in the field doesn't
// count, so an Enter pressed too early runs nothing.
const typed = ref(false);

// The highlight is worked out from the text when it's needed, rather than set as people
// type, so an Enter right after the last letter runs what matches all of it.
const active = computed(() => {
  const { value: row } = moved;
  if (row && row.query === query.value) {
    return rows.value.findIndex((other) => other.group === row.group && other.value === row.value && !other.disabled);
  }
  const current = filtering.value || (resultsFor !== undefined && !stale.value);
  return typed.value && query.value && current ? rows.value.findIndex((row) => !row.disabled) : -1;
});

const toItems = (from: Array<Section>) =>
  from.flatMap<SelectItem>(({ label, rows }) => (label === undefined ? rows : { label, options: rows }));
// An option keeps its ID as the list narrows, so a screen reader hears each new highlight.
const { optionId, groupId, step, jump } = useListbox({
  items: () => toItems(sections.value),
  all: () => toItems(everything.value),
  baseId: () => id,
  active,
});

// Screen readers follow aria-activedescendant. While people type, it waits for a pause, so
// the option doesn't talk over the letter they just typed. When they delete, or move through
// the text, it goes away, since NVDA says nothing about the text while an option has it.
const HEAR_PAUSE = 500;
const heard = ref(false);
let hearTimer: ReturnType<typeof setTimeout> | undefined;
function hear(when: "now" | "after a pause" | "never") {
  clearTimeout(hearTimer);
  heard.value = when === "now";
  if (when === "after a pause") {
    hearTimer = setTimeout(() => (heard.value = true), HEAR_PAUSE);
  }
}
const activeRow = computed(() => rows.value[active.value]);
const activeId = computed(() => (heard.value && activeRow.value ? optionId(activeRow.value) : undefined));

// Shown under the list, where it isn't an option that people could try to run.
const message = computed(() => {
  if (!page.value && (loading || (stale.value && !rows.value.length))) {
    return loadingLabel;
  }
  return rows.value.length ? "" : emptyLabel;
});
// What screen readers hear about the list. Nothing, while it holds the results for older text.
const status = computed(() => {
  if (!page.value && loading) {
    return loadingLabel;
  }
  if (stale.value) {
    return "";
  }
  // A command in two groups counts once.
  const count = new Set(rows.value.map((row) => row.value)).size;
  return count ? (count === 1 ? resultLabel : resultsLabel).replace("{count}", String(count)) : emptyLabel;
});

let statusTimer: ReturnType<typeof setTimeout> | undefined;
function sayStatus(name = "") {
  // The first match goes along when its option hasn't been read out.
  const match = activeRow.value && !heard.value ? activeRow.value.label : "";
  const said = [name, status.value, status.value && match].filter(Boolean).join(". ");
  if (said) {
    announce(said);
  }
}
function sayStatusAfterTyping() {
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => {
    statusTimer = undefined;
    sayStatus();
  }, COUNT_PAUSE);
}
// A new page is said at once, since focus stays where it is, so nothing else would say it.
function sayPage() {
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => {
    statusTimer = undefined;
    sayStatus(heading.value);
  });
}
// Results that arrive once people have stopped typing are said as they do.
watch(status, () => {
  if (open.value && statusTimer === undefined) {
    sayStatus();
  }
});

// Clears what people typed, and with it the highlight.
function startOver() {
  text.value = "";
  typed.value = false;
  moved.value = undefined;
  hear("never");
}

function openPage(command: Row, items: Array<Command | CommandGroup>) {
  pages.value = [...pages.value, { command, sections: toSections(items) }];
  startOver();
  sayPage();
}

function goBack() {
  const from = page.value?.command;
  if (!from) {
    return;
  }
  pages.value = pages.value.slice(0, -1);
  startOver();
  // Back to the command that opened the page, so people carry on where they were.
  moved.value = { group: from.group, value: from.value, query: "" };
  hear("now");
  sayPage();
  // The Back button may go away with the page, and focus would go with it.
  control.value?.focus();
}

// The command to run once the palette has closed.
let chosen: string | undefined;

function choose(row: Row | undefined) {
  if (!row || row.disabled) {
    return;
  }
  if (row.page) {
    openPage(row, row.page);
    return;
  }
  chosen = row.value;
  open.value = false;
}

// Every other way to close it leaves the command people were about to run.
function close() {
  chosen = undefined;
  open.value = false;
}

// The Dialog asks, whatever has focus in it, so Escape takes the same steps from the close
// button as from the text: it clears the text, then goes back a page, then closes.
function onClose(reason: DialogCloseReason) {
  if (reason === "escape" && text.value) {
    startOver();
    sayStatusAfterTyping();
    control.value?.focus();
  } else if (reason === "escape" && page.value) {
    goBack();
  } else {
    close();
  }
}

// Whether a key was pressed since it opened, so one may still be down as it closes.
let pressed = false;

// The palette closes on the first press and gives focus back, while the key may still be
// down. Its repeats would press the button behind it, submit the form there or close the
// Dialog under it, so the page never gets them. Another key can't repeat before it's
// pressed, so the next press ends this. Waiting for the key to be let go wouldn't do, since
// a Mac says nothing when that happens under ⌘. It outlives the palette, for a page that
// takes it away as it closes.
function ignoreHeldKey() {
  if (!pressed) {
    return;
  }
  pressed = false;
  const onAnyKey = (event: KeyboardEvent) => {
    if (event.repeat) {
      event.preventDefault();
      event.stopImmediatePropagation();
    } else {
      window.removeEventListener("keydown", onAnyKey, true);
    }
  };
  window.addEventListener("keydown", onAnyKey, true);
}

// An Escape that ends a composition is the input method's, and one that's held down is
// still the first press, so neither reaches the Dialog.
function onKeydownCapture(event: KeyboardEvent) {
  pressed = true;
  if (event.key === "Escape" && (event.repeat || composing(event))) {
    event.stopPropagation();
    if (event.repeat) {
      event.preventDefault();
    }
  }
}

// The native `close` fires once the dialog has closed and given focus back. Running the
// command last lets it win: one that opens a dialog, or moves focus, does it after.
function runChosen() {
  const value = chosen;
  chosen = undefined;
  if (value !== undefined) {
    emit("run", value);
  }
}

// It starts afresh each time. It's cleared once it's closed, and never as it opens, which
// could wipe the first letters of someone who types fast.
watch(
  open,
  (isOpen) => {
    clearTimeout(statusTimer);
    statusTimer = undefined;
    if (isOpen) {
      fit();
      if (loading) {
        sayStatusAfterTyping();
      }
    } else {
      ignoreHeldKey();
      pages.value = [];
      startOver();
    }
  },
  { flush: "post" },
);

// Deleting, pasting and undoing change the text without typing a letter.
const EDITS = /^(?:delete|history|insertFrom)/;

function onInput(event: Event) {
  text.value = (event.target as HTMLInputElement).value;
  typed.value = true;
  moved.value = undefined;
  hear(EDITS.test((event as InputEvent).inputType) ? "never" : "after a pause");
  sayStatusAfterTyping();
}

// Safari ends a composition with an Enter whose keyCode is 229 and isComposing false.
const composing = (event: KeyboardEvent) => event.isComposing || event.keyCode === 229;

function moveTo(index: number) {
  const row = rows.value[index];
  if (row) {
    moved.value = { group: row.group, value: row.value, query: query.value };
    hear("now");
  }
}

const CARET_KEYS = new Set(["ArrowLeft", "ArrowRight", "Home", "End"]);

// DOM focus stays in the text field, and aria-activedescendant says which command is
// highlighted. Letters, Space, Home, End and the side arrows edit the text.
function onKeydown(event: KeyboardEvent) {
  if (composing(event)) {
    return;
  }
  const { key } = event;
  if (key === "Enter") {
    // Never a form's, and never twice for one press.
    event.preventDefault();
    if (!event.repeat) {
      choose(activeRow.value);
    }
    return;
  }
  if (key === "Backspace" && !text.value && page.value) {
    event.preventDefault();
    // Holding it down to clear the text stops there.
    if (!event.repeat) {
      goBack();
    }
    return;
  }
  if (CARET_KEYS.has(key)) {
    hear("never");
    return;
  }
  // With a modifier, these move or select in the text.
  if (event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) {
    return;
  }
  const down = key === "ArrowDown" || key === "PageDown";
  if (!down && key !== "ArrowUp" && key !== "PageUp") {
    return;
  }
  event.preventDefault();
  if (active.value === -1 && !down) {
    // Up from the text goes to the last command, as in the Combobox.
    moveTo(step(rows.value.length, -1));
  } else if (key.startsWith("Arrow")) {
    moveTo(step(active.value, down ? 1 : -1));
  } else {
    moveTo(jump(down ? 1 : -1));
  }
}

// The highlighted command stays in view, and a new search starts at the top.
watch(
  [active, query, page],
  () => {
    const option = list.value?.querySelector('[data-active="true"]');
    if (option) {
      option.scrollIntoView({ block: "nearest" });
    } else if (list.value) {
      list.value.scrollTop = 0;
    }
  },
  { flush: "post" },
);

// An on-screen keyboard shrinks only the visual viewport, which no CSS unit sees, so the
// room it leaves is measured. Zooming in with two fingers shrinks it too, by its scale,
// and mustn't shrink the palette.
const room = ref<string>();
function fit() {
  const view = window.visualViewport;
  if (view && open.value) {
    room.value = `${Math.round(view.height * view.scale)}px`;
  }
}

// The shortcut closes the palette when it's open. While another modal dialog is, people are
// in the middle of an answer, so the key is left alone.
function onShortcut() {
  const modal = topModal();
  if (modal && modal !== element()) {
    return false;
  }
  if (open.value) {
    close();
  } else {
    open.value = true;
  }
  return true;
}
let stopListening = () => {};

// What names each command goes by, and how often it's in its group.
function checkCommands(items: Array<Command | CommandGroup>, names = new Map<string, string>()) {
  for (const { rows } of toSections(items)) {
    const inGroup = new Set<string>();
    for (const row of rows) {
      const name = names.get(row.value);
      if (inGroup.has(row.value)) {
        console.warn(`[CommandPalette] has "${row.value}" twice in one group: give each command a value of its own.`);
      } else if (name !== undefined && name !== row.label) {
        console.warn(`[CommandPalette] has two names for "${row.value}", "${name}" and "${row.label}": keep one.`);
      }
      inGroup.add(row.value);
      names.set(row.value, row.label);
      if (row.page) {
        checkCommands(row.page);
      }
    }
  }
}

onMounted(() => {
  element()?.addEventListener("close", runChosen);
  watch(
    () => openShortcut,
    (shortcut) => {
      stopListening();
      stopListening = listenFor(shortcut, onShortcut);
    },
    { immediate: true },
  );
  window.visualViewport?.addEventListener("resize", fit);
  fit();
  if (import.meta.env.DEV) {
    watch(() => commands, (items) => checkCommands(items), { immediate: true });
  }
});

onBeforeUnmount(() => {
  stopListening();
  ignoreHeldKey();
  window.visualViewport?.removeEventListener("resize", fit);
  clearTimeout(hearTimer);
  clearTimeout(statusTimer);
});
// A page that takes the palette away as it closes never hears its `close`. The Dialog has
// given focus back by now, so the command still runs, and still last.
onUnmounted(runChosen);
</script>

<template>
  <!-- The Dialog does the modal: the top layer, the inert page, focus in and back out, the
       title and the close button. Attributes, classes and listeners land on its <dialog>. -->
  <Dialog
    :id="id"
    ref="dialog"
    class="command-palette"
    :open="open"
    :title="heading"
    :size="size"
    :close-label="closeLabel"
    :style="room && { '--command-palette--room': room }"
    @close="onClose"
    @keydown.capture="onKeydownCapture"
  >
    <div data-slot="palette">
      <div data-slot="search">
        <Button v-if="page" data-slot="back" :label="backLabel" variant="ghost" size="sm" icon-only @click="goBack">
          <template #leading>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </template>
        </Button>
        <!-- It has no `name`, and an empty `form` keeps it out of any form around the palette. -->
        <input
          ref="control"
          type="text"
          form=""
          data-slot="control"
          data-autofocus
          role="combobox"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          enterkeyhint="go"
          aria-autocomplete="list"
          aria-expanded="true"
          :aria-controls="`${id}-list`"
          :aria-activedescendant="activeId"
          :aria-label="label"
          :placeholder="placeholder"
          :value="text"
          @input="onInput"
          @keydown="onKeydown"
          @click="hear('never')"
        />
      </div>
      <!-- A press on it doesn't take focus from the text. It scrolls, so browsers would put it
           in the tab order without a tabindex. -->
      <div :id="`${id}-list`" ref="list" data-slot="list" role="listbox" :aria-label="heading" tabindex="-1" @mousedown.prevent>
        <div
          v-for="(section, s) in sections"
          :key="s"
          :role="section.label === undefined ? 'none' : 'group'"
          :data-slot="section.label === undefined ? undefined : 'group'"
          :aria-labelledby="section.label === undefined ? undefined : groupId(s)"
        >
          <div v-if="section.label !== undefined" :id="groupId(s)" role="presentation" data-slot="group-label">{{ section.label }}</div>
          <!-- A pointer only tints the command under it, so a mouse left on the list can't
               change what Enter runs. -->
          <div
            v-for="row in section.rows"
            :id="optionId(row)"
            :key="optionId(row)"
            data-slot="option"
            role="option"
            :aria-selected="row === activeRow ? 'true' : 'false'"
            :aria-disabled="row.disabled ? 'true' : undefined"
            :aria-describedby="row.shortcut ? `${optionId(row)}-shortcut` : undefined"
            :data-active="row === activeRow ? 'true' : undefined"
            @click="choose(row)"
          >
            <span v-if="$slots.icon" data-slot="icon" aria-hidden="true"><slot name="icon" :command="row" /></span>
            <span data-slot="option-label">
              <slot name="command" :command="row" :active="row === activeRow">{{ row.label }}</slot>
            </span>
            <kbd v-if="row.shortcut" :id="`${optionId(row)}-shortcut`" data-slot="shortcut" aria-hidden="true">{{ row.shortcut }}</kbd>
          </div>
        </div>
      </div>
      <!-- Announced once typing pauses, so it's hidden from screen readers here. -->
      <div v-if="message" data-slot="empty" aria-hidden="true">{{ message }}</div>
    </div>
  </Dialog>
</template>

<style scoped>
/* The same layer order as Tailwind CSS, so a class of yours that sets these variables wins.
   The Dialog draws the panel, the title and the close button, and its variables still work
   here. `.dialog.command-palette` outranks its own styles, whichever load first. */
@layer theme, base, components, utilities;

@layer components {
  .dialog.command-palette {
    --dialog--padding: 0.75rem;
    --dialog--gap: 0.5rem;

    /* How far it opens from the top. It never moves, so neither does the text field as the
       list grows and shrinks under it. */
    --command-palette--offset: min(10vh, 6rem);
    --command-palette--gap: 0.5rem;

    --command-palette--control--height: 2.5rem;
    --command-palette--control--padding-inline: 0.75rem;
    --command-palette--control--radius: 0.5rem;
    --command-palette--control--font-size: 0.875rem;
    /* The text color at 55%, which has 3:1 against the panel, like the Input's border. */
    --command-palette--control--border-color: color-mix(in srgb, currentColor 55%, transparent);
    --command-palette--control--placeholder-color: color-mix(in srgb, currentColor 70%, transparent);

    --command-palette--list--max-height: 24rem;

    --command-palette--option--min-height: 2.25rem;
    --command-palette--option--padding-block: 0.375rem;
    --command-palette--option--padding-inline: 0.75rem;
    --command-palette--option--gap: 0.75rem;
    --command-palette--option--radius: 0.375rem;
    --command-palette--option--hover--background: color-mix(in srgb, currentColor 6%, transparent);
    --command-palette--option--active--background: color-mix(in srgb, currentColor 10%, transparent);
    /* The highlight stands in for focus, which never leaves the text, so it's drawn like it.
       A tint alone is too faint to find. */
    --command-palette--option--active--outline-color: var(--color--focus);
    --command-palette--option--active--outline-width: 2px;
    --command-palette--option--disabled--opacity: 0.5;

    --command-palette--icon--size: 1rem;
    /* The text color at 85%, which has 4.5:1 on the highlight too. At 70%, it can fall below. */
    --command-palette--shortcut--color: color-mix(in srgb, currentColor 85%, transparent);
    --command-palette--shortcut--font-size: 0.75rem;
    --command-palette--group-label--color: color-mix(in srgb, currentColor 85%, transparent);
    --command-palette--group-label--font-size: 0.75rem;
    --command-palette--empty--color: color-mix(in srgb, currentColor 85%, transparent);

    margin-block: var(--command-palette--offset) auto;
    /* What an on-screen keyboard leaves of the screen, less the space above and 1rem below. */
    max-height: calc(var(--command-palette--room, 100dvh) - var(--command-palette--offset) - 1rem);
  }

  /* Only the list scrolls, so the title and the text field stay on screen. */
  .command-palette > :deep([data-slot="body"]) {
    display: flex;
    flex-direction: column;
    overflow: visible;
  }
  /* Both buttons take the panel's text color, so they're as easy to see as the text on it,
     whatever its background. */
  .command-palette :deep(:is([data-slot="close"], [data-slot="back"])) {
    color: inherit;
  }

  [data-slot="palette"] {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: var(--command-palette--gap);
    min-height: 0;
  }

  [data-slot="search"] {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 0.25rem;
  }
  [data-slot="control"] {
    box-sizing: border-box;
    flex: 1 1 auto;
    min-width: 0;
    min-height: var(--command-palette--control--height);
    margin: 0;
    padding-block: 0;
    padding-inline: var(--command-palette--control--padding-inline);
    border: 1px solid var(--command-palette--control--border-color);
    border-radius: var(--command-palette--control--radius);
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: var(--command-palette--control--font-size);
    letter-spacing: inherit;
  }
  [data-slot="control"]::placeholder {
    color: var(--command-palette--control--placeholder-color);
    opacity: 1;
  }
  [data-slot="control"]:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 0;
  }

  [data-slot="list"] {
    flex: 0 1 auto;
    min-height: 0;
    max-height: var(--command-palette--list--max-height);
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  [data-slot="group"]:not(:first-child) {
    margin-block-start: var(--command-palette--gap);
  }
  [data-slot="group-label"] {
    padding-block: 0.25rem;
    padding-inline: var(--command-palette--option--padding-inline);
    color: var(--command-palette--group-label--color);
    font-size: var(--command-palette--group-label--font-size);
    font-weight: 500;
  }

  [data-slot="option"] {
    display: flex;
    align-items: center;
    gap: var(--command-palette--option--gap);
    box-sizing: border-box;
    /* A min-height rather than a height, so it grows with larger text and a long name. */
    min-height: var(--command-palette--option--min-height);
    padding-block: var(--command-palette--option--padding-block);
    padding-inline: var(--command-palette--option--padding-inline);
    border-radius: var(--command-palette--option--radius);
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }
  @media (hover: hover) {
    [data-slot="option"]:hover:not([aria-disabled="true"]) {
      background-color: var(--command-palette--option--hover--background);
    }
  }
  [data-slot="option"][data-active="true"] {
    background-color: var(--command-palette--option--active--background);
    outline: var(--command-palette--option--active--outline-width) solid var(--command-palette--option--active--outline-color);
    /* Inside the option, since the list would cut it off at its edges. */
    outline-offset: calc(-1 * var(--command-palette--option--active--outline-width));
  }
  [data-slot="option"][aria-disabled="true"] {
    opacity: var(--command-palette--option--disabled--opacity);
    cursor: not-allowed;
  }
  [data-slot="icon"] {
    display: inline-flex;
    flex-shrink: 0;
    width: var(--command-palette--icon--size);
    height: var(--command-palette--icon--size);
  }
  [data-slot="icon"] > :slotted(*) {
    width: 100%;
    height: 100%;
  }
  [data-slot="option-label"] {
    flex: 1 1 auto;
    min-width: 0;
  }
  [data-slot="shortcut"] {
    flex-shrink: 0;
    color: var(--command-palette--shortcut--color);
    font-family: inherit;
    font-size: var(--command-palette--shortcut--font-size);
  }
  [data-slot="empty"] {
    flex-shrink: 0;
    padding-block: 0.5rem;
    padding-inline: var(--command-palette--option--padding-inline);
    color: var(--command-palette--empty--color);
  }

  /* The Back button's arrow points to where people came from. */
  [data-slot="back"]:dir(rtl) svg {
    scale: -1 1;
  }

  /* On touch screens, everything is at least 44px tall, and the text is 16px, since iOS
     zooms in on a field with smaller text. */
  @media (any-pointer: coarse) {
    .dialog.command-palette {
      --command-palette--control--height: 2.75rem;
      --command-palette--control--font-size: max(1rem, 16px);
      --command-palette--option--min-height: 2.75rem;
    }
  }

  /* With more contrast, the field's border is drawn in the text color at full strength. */
  @media (prefers-contrast: more) {
    .dialog.command-palette {
      --command-palette--control--border-color: currentColor;
    }
  }

  /* Forced colors mode drops backgrounds, so the outline and system colors mark each state. */
  @media (forced-colors: active) {
    .dialog.command-palette {
      --command-palette--option--active--outline-color: Highlight;
    }
    [data-slot="control"]:focus-visible {
      outline-color: Highlight;
    }
    [data-slot="option"][aria-disabled="true"] {
      color: GrayText;
      opacity: 1;
    }
  }
}
</style>
```

```ts [rank.ts]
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
```

```ts [shortcut.ts]
// The keyboard shortcut that opens the palette from anywhere on the page.

interface Shortcut {
  key: string;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
}

// ⌘ on Apple devices, and Ctrl everywhere else, which is what `mod` stands for.
const onApple = () => /Mac|iP/.test(navigator.platform);

const MODIFIERS = new Set(["mod", "ctrl", "meta", "alt", "shift"]);

/**
 * Reads a shortcut like `mod+k` or `mod+shift+p`. It's `undefined` for one with no Ctrl, ⌘
 * or Alt, since a single letter gets in the way of typing, of speech input, whose words
 * arrive as letters, and of a screen reader's own keys.
 */
function parse(shortcut: string): Shortcut | undefined {
  // A last + is the key itself, as in `mod++`.
  const parts = shortcut.toLowerCase().split(/\+(?!$)/);
  const key = parts.pop();
  const has = (name: string) => parts.includes(name);
  if (!key || !parts.every((part) => MODIFIERS.has(part)) || !parts.some((part) => part !== "shift")) {
    return undefined;
  }
  const apple = onApple();
  return {
    key,
    ctrl: has("ctrl") || (has("mod") && !apple),
    meta: has("meta") || (has("mod") && apple),
    alt: has("alt"),
    shift: has("shift"),
  };
}

function matches(event: KeyboardEvent, shortcut: Shortcut) {
  const key = event.key.toLowerCase();
  // On a Cyrillic or a Greek keyboard, or with ⌥ on a Mac, the key types something else, so
  // the physical key counts. On another Latin layout, like Dvorak, the letter does.
  const physical = !/^[a-z0-9]$/.test(key) && [`key${shortcut.key}`, `digit${shortcut.key}`].includes(event.code.toLowerCase());
  return (
    (key === shortcut.key || physical) &&
    event.ctrlKey === shortcut.ctrl &&
    event.metaKey === shortcut.meta &&
    event.altKey === shortcut.alt &&
    event.shiftKey === shortcut.shift
  );
}

// The shortcuts being listened for, to warn about two that are the same.
const listening: Array<string> = [];

/**
 * Listens for a shortcut on the whole page, and returns what stops it. `press` says whether
 * it used the key. When it didn't, the key does what it does anywhere else.
 */
export function listenFor(shortcut: string, press: () => boolean): () => void {
  if (!shortcut) {
    return () => {};
  }
  const wanted = parse(shortcut);
  if (!wanted) {
    if (import.meta.env.DEV) {
      console.warn(`[CommandPalette] ignores the shortcut "${shortcut}": give it a modifier, like mod+k.`);
    }
    return () => {};
  }
  if (import.meta.env.DEV && listening.includes(shortcut)) {
    console.warn(`[CommandPalette] another palette on this page opens with "${shortcut}" too: keep one, or change one's openShortcut.`);
  }
  listening.push(shortcut);

  // Holding the keys down doesn't open and close it over and over, and does what the first press did.
  let used = false;
  const onKeydown = (event: KeyboardEvent) => {
    // Browsers fill in a form with a keydown that has no key. A control that has used this
    // one, like an editor that adds a link, canceled it on its way here.
    if (!event.key || event.defaultPrevented || event.isComposing || !matches(event, wanted)) {
      return;
    }
    if (!event.repeat) {
      used = press();
    }
    if (used) {
      event.preventDefault();
    }
  };
  window.addEventListener("keydown", onKeydown);
  return () => {
    window.removeEventListener("keydown", onKeydown);
    listening.splice(listening.indexOf(shortcut), 1);
  };
}
```

```ts [CommandPalette.test.ts]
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
```
:::
::

## Sources

We read all of these on December 23, 2026.

- [WAI-ARIA Authoring Practices: Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/), for a text field that controls a list, focus staying in the text and `Enter` running an action
- [WAI-ARIA Authoring Practices: Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), for where focus goes as the palette opens and closes
- [WAI-ARIA Authoring Practices: Developing a Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/), for shortcuts that clash with a browser's, and for disabled options
- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/), for what a `listbox`, a `group` and an `option` can hold
- [HTML Standard: Form control infrastructure](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html), for how a text field joins a form, and [Interactive elements](https://html.spec.whatwg.org/multipage/interactive-elements.html), for the `<dialog>`
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 2.1.4: Character Key Shortcuts](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html), for turning a shortcut off or changing it
- [Understanding SC 4.1.3: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), for the count, nothing found and loading
- [Understanding SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), for 400% zoom
- [React Aria: Creating an accessible autocomplete experience](https://react-aria.adobe.com/blog/building-a-combobox), for what NVDA and VoiceOver do with `aria-activedescendant`, and its [Autocomplete](https://react-aria.adobe.com/Autocomplete), for the 500ms before a match is read out
- [GOV.UK: What we learned from getting our autocomplete tested for accessibility](https://accessibility.blog.gov.uk/2018/05/15/what-we-learned-from-getting-our-autocomplete-tested-for-accessibility/), for how people who use Dragon move through a list, and [its code](https://github.com/alphagov/accessible-autocomplete), for the 1.4 seconds before a count
- [Scott O'Hara: Considering dynamic search results and content](https://scottohara.me/blog/2022/02/05/dynamic-results.html), for not saying a count on every change
- [a11ysupport.io: ARIA 1.2 combobox with list autocomplete](https://a11ysupport.io/tests/apg__aria-1-2-combobox-with-list-autocomplete-example) and [`aria-keyshortcuts`](https://a11ysupport.io/tech/aria/aria-keyshortcuts_attribute), for what screen readers support
- [W3C's WAI Interest Group, on `aria-activedescendant` in Safari](https://lists.w3.org/Archives/Public/w3c-wai-ig/2024JulSep/0109.html), for iOS
- [A manual screen reader audit of ChatGPT](https://dev.to/wiscer/chatgpt-manual-screen-reader-audit-1d1f), for what a silent list of commands is like with NVDA
- [GitHub's command palette](https://docs.github.com/en/get-started/accessibility/github-command-palette) and [its paused retirement](https://github.blog/changelog/2025-07-15-upcoming-deprecation-of-github-command-palette-feature-preview/), for the shortcut and its clashes
- [Superhuman: How to build a remarkable command palette](https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/), for aliases, typos and the shortcut that also closes it
- [VS Code's guidelines for its Command Palette](https://code.visualstudio.com/api/ux-guidelines/command-palette), for clear names and commands that show only where they apply
- [Nuxt UI's CommandPalette](https://ui.nuxt.com/docs/components/command-palette), for a command that opens a list of its own, and [cmdk](https://github.com/pacocoursey/cmdk), for a small ranking an app can turn off
- [Baymard Institute, on misspellings in search](https://baymard.com/blog/offer-autocomplete-suggestions-for-misspellings), for forgiving typos
- [Chrome's shortcuts](https://support.google.com/chrome/answer/157179?hl=en), [Firefox's shortcuts](https://support.mozilla.org/en-US/kb/keyboard-shortcuts-perform-firefox-tasks-quickly), [Apple's shortcuts](https://support.apple.com/en-us/102650) and [NVDA's commands](https://api.nvaccess.org/documentation/keyCommands.html), for what `⌘K` and `Ctrl+K` already do
- [Chrome: Prepare for viewport resize behavior changes](https://developer.chrome.com/blog/viewport-resize-behavior) and [WebKit's bug 230225](https://bugs.webkit.org/show_bug.cgi?id=230225), for the on-screen keyboard
