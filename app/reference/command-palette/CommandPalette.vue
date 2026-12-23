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
