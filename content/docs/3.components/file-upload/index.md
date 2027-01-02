---
title: File Upload
description: How to build a file upload that takes files by choosing, dropping or pasting, says which ones don't fit and why, and works before its script.
seo:
  title: "Accessible File Upload - Guidelines"
navigation:
  title: Overview
  category: Forms
---

A file upload is a field for files. People choose them, drop them or paste them, see how each one is going, and fix the ones that fail.

Many of them only work for a mouse. Think of a dashed box with no button in it, an "Invalid file" that doesn't say which of the ten it means, or a Remove button that throws keyboard users back to the top of the page.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/file-upload/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a file upload looks, from its area, its button and its five sizes to a file's row, its errors and the tokens that change them.
:::

:::card{to="/docs/components/file-upload/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a file upload behaves for every person, from choosing, dropping and pasting to clear errors, progress and what works before a script.
:::

:::card{to="/docs/components/file-upload/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the File Upload, from a plain list of files to its form, its limits, its events and sending the files yourself.
:::

:::card{to="/docs/components/file-upload/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, fill in, build and check a file upload, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the File Upload from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can add files of your own as you read, and no example uploads them.

Inkline's File Upload has the standard's names for its props, its slot and `fileOf`, and spells the four ARIA ones `ariaLabel`, `ariaLabelledby`, `ariaDescribedby` and `ariaInvalid`. In Angular, its `cancel` event is `ufCancel`. It adds a `color` and a `variant` for the area, and the examples leave both at their defaults. Nobody has tried it with a screen reader yet.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a File Upload with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, and it writes out the markup from the [DOM contract](/docs/components/file-upload/ax#deterministic).

With Astro picked, the examples show the browser's own file field, since Inkline's Astro preview runs no client code. Nothing checks or lists the files you add, and the ones already in a list have no buttons.

That's also what people get [before the script runs](/docs/components/file-upload/ux#before-the-script-runs). The playground shows React there. With Astro picked, pressing Save or Send sends Inkline's preview the files' names, and never the files.

::inkline-example{example="file-upload/FileUploadPlayground" title="File Upload playground" controls :height="420"}
::

| Aspect | File Upload |
| ------ | ----------- |
| Element | A `<button>` that opens the picker, a native `<input type="file">` that holds the files, and a `<ul>` that lists them |
| Role | `button`, `list` and `listitem`, from the browser. An uploading file has a `progressbar` |
| Name | The button's words, then its `<label>`: "Choose files Photos". Each file's buttons have its name in theirs |
| Value | `files`, a list of `{ id, name, size, … }`. `fileOf(id)` returns the browser's `File` |
| Keyboard | `Tab` goes to the Choose button, then to each file's buttons. `Enter` and `Space` press them. A paste works while focus is inside |
| Pointer | A press on the area opens the picker, and a drop works anywhere on the component |
| States | Files over it, uploading, done, failed, invalid, required, read-only and disabled |
| Before the script | The browser's own `<input type="file">`, with the same name and types |
| Announced | What was added, refused, removed, failed and finished. Never a percent |
| Requests | None. Your form sends the files, or your app does |
| WCAG 2.2 | 1.1.1, 1.3.1, 1.4.1, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.3, 2.4.7, 2.5.3, 2.5.7, 2.5.8, 3.3.1, 3.3.2, 3.3.3, 4.1.2 and 4.1.3, among others |

For one plain file in a short form, `<input type="file">` is enough. [File Upload or something else?](/docs/components/file-upload/ux#file-upload-or-something-else) says when to pick each one.

Whichever you pick, check each file again on your server. Nothing in a browser can stop someone from sending another one.

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A file upload meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the File Upload, so they're the ones to check when you build or review one. **Usage** rules are met by the apps that use it, like checking each file again on the server, and you check them when you review a screen.

**Both** rules need the two to work together, like an error in the right place: the File Upload shows its own, and you put the server's in the Field.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and a bit more than a third of the rules rest on it and name the success criteria behind them. A few come from **HTML** and **WAI-ARIA**. The ARIA Authoring Practices Guide has no pattern for a file upload.

The rest are our own **Open Components** rules, like keeping the files that fit when others don't. Where a rule goes further than its criterion, its basis says **beyond**.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/file-upload/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/file-upload/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/file-upload/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/file-upload/ax#ax-checklist)

## Reference implementation

Here's our Vue 3 reference implementation. It does its part of every rule in the checklist, apart from `file-upload/heard-well`, since we haven't checked it with a screen reader yet. You can copy it into your design system and change how it looks. Keep how it behaves.

It's one component, a helper and a stylesheet. `files.ts` keeps each `File`, checks what people add and writes the errors. It has no Vue in it, so it works in any framework.

The buttons and the bar are our own, so copy the reference implementations of the [Button](/docs/components/button#reference-implementation) and the [Progress](/docs/components/progress#reference-implementation) beside it, with what each of them asks for. The Button's `announce.ts` has the live region, and its `tokens.css` has the colors.

The tests are in `FileUpload.test.ts`, and each one that checks a rule names it. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [FileUpload.vue]
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useAttrs, useTemplateRef, watch, watchEffect } from "vue";
import Button from "../button/Button.vue";
import type { ButtonProps } from "../button/Button.vue";
import { announce, announceOnMount, prepareAnnouncer } from "../button/announce";
import Progress from "../progress/Progress.vue";
import { checkFiles, fileOf, fill, keepFile, sizeText } from "./files";
import type { LimitWords } from "./files";
import "./file-upload.css";

/** One file in the list. It's plain data: `fileOf(id)` has the browser's `File` for one people added. */
export interface FileUploadItem {
  /** Unique in the list. The File Upload makes one for a file people add, and a file on your server has your own. */
  id: string;
  name: string;
  /** In bytes. */
  size?: number;
  /** Where the file is, which makes its name a link. */
  href?: string;
  /** The URL of a small picture of it. */
  image?: string;
  /** How its upload is going, which your app sets. Without one, the file waits for its form. */
  status?: "uploading" | "done" | "error";
  /** How much is sent, from 0 to 100. Leave it out while nobody knows. */
  progress?: number;
  /** What went wrong, with the `error` status, like "The connection was lost". */
  error?: string;
}

/** The File Upload's words, in the language of `locale`. A name in braces is where a value goes. */
export interface FileUploadLabels extends LimitWords {
  /** The button. */
  choose: string;
  /** The words beside the button, about dropping files. */
  drop: string;
  /** The list's name. */
  list: string;
  remove: string;
  cancel: string;
  retry: string;
  /** The name of a file's bar. */
  uploading: string;
  /** What a file says once it's sent. */
  done: string;
  /** What's announced, from here to `failedMany`. */
  added: string;
  addedMany: string;
  removed: string;
  uploaded: string;
  uploadedMany: string;
  failed: string;
  failedMany: string;
  /** What an empty, required one says as it stops its form. */
  required: string;
}

export interface FileUploadProps {
  /** The native input's `id`, which a `<label for>` points at. The other parts' IDs start with it. */
  id: string;
  /** The form sends the files people added under this name. Leave it out when your app sends them. */
  name?: string;
  /** The `id` of the form it belongs to, when it isn't inside it. */
  form?: string;
  /** The types it takes, as in HTML: `.pdf,image/*`. */
  accept?: string;
  /** Takes any number of files. Without it, a new file takes the old one's place. */
  multiple?: boolean;
  /** The largest file it takes, in bytes. */
  maxSize?: number;
  /** How many files the list can hold, with `multiple`. */
  maxFiles?: number;
  /** Opens a phone's camera in place of its picker: the front one with `user`, the back one with `environment`. */
  capture?: "user" | "environment";
  /** Writes the sizes, the counts and the lists of names. */
  locale?: string;
  /** Its form needs a file. One that's already on the server counts. */
  required?: boolean;
  disabled?: boolean;
  /** People can see the files and not change them. Its form still sends the new ones. */
  readonly?: boolean;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  labels?: Partial<FileUploadLabels>;
}

// Attributes go on the root, but for the ones that name and describe the control.
defineOptions({ inheritAttrs: false });

const {
  id,
  name,
  form,
  accept,
  multiple = false,
  maxSize,
  maxFiles,
  capture,
  locale = "en-US",
  required = false,
  disabled = false,
  readonly = false,
  size = "md",
  labels,
} = defineProps<FileUploadProps>();

/** The files, in order: the ones people added, and the ones already on your server. */
const files = defineModel<Array<FileUploadItem>>("files", { default: () => [] });

const emit = defineEmits<{
  /** People removed a file, or a new one took its place. Delete it from your server once they save. */
  remove: [id: string];
  /** The same, for a file that was uploading: stop sending it. */
  cancel: [id: string];
  /** People pressed "Try again" on a file that failed. */
  retry: [id: string];
}>();

defineSlots<{
  /** The icon in the area. */
  icon?: () => unknown;
}>();

const attrs = useAttrs();
// Attrs aren't reactive, so these run on every render.
const ON_CONTROL = new Set(["aria-label", "aria-labelledby", "aria-describedby", "aria-invalid"]);
const rootAttrs = () => Object.fromEntries(Object.entries(attrs).filter(([key]) => !ON_CONTROL.has(key)));
const attr = (key: string) => attrs[key] as string | undefined;
const idList = (...ids: Array<string | undefined>) => ids.filter(Boolean).join(" ") || undefined;

const root = useTemplateRef<HTMLElement>("root");
const control = useTemplateRef<HTMLInputElement>("control");

const words = computed<FileUploadLabels>(() => ({
  choose: multiple ? "Choose files" : "Choose file",
  drop: multiple ? "or drop them here" : "or drop it here",
  list: "Files",
  remove: "Remove {name}",
  cancel: "Cancel {name}",
  retry: "Try again: {name}",
  uploading: "Uploading {name}",
  done: "Uploaded",
  added: "{name} added",
  addedMany: "{count} files added",
  removed: "{name} removed",
  uploaded: "{name} uploaded",
  uploadedMany: "{count} files uploaded",
  failed: "{name} failed: {error}",
  failedMany: "{count} files failed: {names}",
  image: "image",
  video: "video",
  audio: "audio",
  wrongType: "Not added, since only {limit} files are allowed: {names}",
  tooBig: "Not added, since the limit is {limit}: {names}",
  tooMany: "Not added, since you can add up to {limit}: {names}",
  folder: "Not added, since folders aren't allowed: {names}",
  required: "Choose a file",
  ...labels,
}));

/** "a.txt added" for one file, and "3 files added" for more. */
function summary(names: Array<string>, one: string, many: string, error = "") {
  const [first = ""] = names;
  return names.length === 1
    ? // An error the app left out leaves no colon behind.
      fill(one, { name: first, error }).replace(/[\s:：]+$/, "")
    : fill(many, {
        count: new Intl.NumberFormat(locale).format(names.length),
        names: new Intl.ListFormat(locale).format(names),
      });
}
const failure = ({ name: file, error }: FileUploadItem) => summary([file], words.value.failed, "", error);

const isUploading = (item: FileUploadItem) => item.status === "uploading";

/** The buttons in a row are a step smaller than the one in the area. */
const ROW_SIZES = { xs: "xs", sm: "xs", md: "sm", lg: "sm", xl: "md" } satisfies Record<string, ButtonProps["size"]>;

// The server can't open a picker or list what people choose, so it sends the browser's own file field.
// The script puts a button in front of it.
const scripted = ref(false);
const dragging = ref(false);
/** What the last try broke, with a line for each limit. */
const refused = ref<Array<string>>([]);
/** Whether a form was stopped, since it's empty and required. */
const wasMissing = ref(false);
/** The label's `id`, for the button's name. A `<label for>` names the native input, and people never reach that one. */
const labelId = ref<string>();

const isLocked = computed(() => disabled || readonly);
const isRequired = computed(() => required && !readonly && files.value.length === 0);
const isMissing = computed(() => wasMissing.value && isRequired.value);
/** Nothing to fix in a field people can't change. */
const errors = computed(() => {
  if (isLocked.value) {
    return [];
  }
  return isMissing.value ? [...refused.value, words.value.required] : refused.value;
});

/** Also true inside a disabled `<fieldset>`. */
const isOff = () => readonly || !control.value || control.value.matches(":disabled");
const part = (slot: string, within: Element | null = root.value) =>
  within?.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
const rows = () => [...(root.value?.querySelectorAll<HTMLElement>("[data-file]") ?? [])];

/** Puts the files people added in the native input, so a plain form sends just those, in the list's order. */
function fillControl(list: Array<FileUploadItem>) {
  const input = control.value;
  if (!input) {
    return;
  }
  const wanted = list.flatMap((item) => fileOf(item.id) ?? []);
  const held = [...(input.files ?? [])];
  if (held.length !== wanted.length || held.some((file, index) => file !== wanted[index])) {
    const data = new DataTransfer();
    for (const file of wanted) {
      data.items.add(file);
    }
    input.files = data.files;
  }
}

/** The list as it is now. An app that binds `files` hands a change back only on its next render. */
let current = files.value;
watch(files, (next) => (current = next), { flush: "sync" });

/** Changes the list, in the form too, since `Enter` can submit right after. */
function change(next: Array<FileUploadItem>) {
  current = next;
  fillControl(next);
  files.value = next;
  // An app can turn a change down, and then nothing here has changed.
  nextTick(() => {
    current = files.value;
    fillControl(current);
  });
}

/** Tells the app that a file has left the list. */
function tellGone(item: FileUploadItem) {
  if (isUploading(item)) {
    emit("cancel", item.id);
  } else {
    emit("remove", item.id);
  }
}

/** Takes what people chose, dropped or pasted. The files that fit go in, whatever else came with them. */
function take(picked: Array<File>, folders: Array<string> = [], say = announce) {
  const held = multiple ? current : [];
  const max = multiple ? (maxFiles ?? Infinity) : 1;
  const limits = { accept, maxSize, maxFiles: max, room: max - held.length };
  const { fitting, errors: wrong } = checkFiles(picked, folders, limits, words.value, locale);
  const items = fitting.map((file) => ({ id: keepFile(file), name: file.name, size: file.size }));
  const replaced = multiple || !items.length ? [] : current;

  refused.value = wrong;
  wasMissing.value = false;
  if (items.length) {
    items.forEach((item) => statuses.set(item.id, undefined));
    change([...held, ...items]);
  } else {
    // The picker has put its own choice in the input.
    fillControl(current);
  }
  const { added, addedMany } = words.value;
  const news = items.length ? [summary(fitting.map((file) => file.name), added, addedMany), ...wrong] : wrong;
  if (news.length) {
    say(news.join(". "));
  }
  replaced.forEach(tellGone);
}

function onChange() {
  const picked = [...(control.value?.files ?? [])];
  // Some browsers empty the input when people close the picker, and that isn't a choice.
  if (picked.length && !isOff()) {
    take(picked);
  } else {
    fillControl(current);
  }
}

/** Opens the picker from anywhere in the area. Browsers allow it only in the task of a press or a key. */
function openPicker() {
  if (!isOff()) {
    // Safari doesn't focus a button on a press, and a paste needs focus in here.
    part("choose")?.focus({ preventScroll: true });
    control.value?.click();
  }
}

/** The label still points at the native input, so a press on it would open a read-only one. */
function onControlClick(event: Event) {
  if (readonly) {
    event.preventDefault();
  }
}

async function removeFile(item: FileUploadItem) {
  const index = current.findIndex((one) => one.id === item.id);
  // What was refused stays until the next try: people often make room for the file it names.
  wasMissing.value = false;
  change(current.filter((one) => one.id !== item.id));
  announce(fill(words.value.removed, { name: item.name }));
  tellGone(item);
  await nextTick();
  // The button that had focus went with its row, and focus would fall to the top of the page.
  const row = rows()[index] ?? rows().at(-1);
  (row ? part("remove", row) : part("choose"))?.focus();
}

/** The file people are trying again, until its "Try again" button goes away. */
let retried: string | undefined;
function retryFile(item: FileUploadItem) {
  retried = item.id;
  emit("retry", item.id);
}
function keepRetryFocus() {
  const item = files.value.find((one) => one.id === retried);
  if (!retried || item?.status === "error") {
    return;
  }
  const row = rows().find((el) => el.dataset.file === retried);
  retried = undefined;
  // Unless people have moved on.
  if (row && document.activeElement === document.body) {
    part("remove", row)?.focus();
  }
}

// What's announced. The page hears what's over and what needs people, and never a percentage.
/** How long failures and finished files gather, so twenty that end together are one message. */
const GATHER = 1000;
/** The status each file in the list last had. */
let statuses = new Map<string, FileUploadItem["status"]>();
const statusesOf = (list: Array<FileUploadItem>) => new Map(list.map((item) => [item.id, item.status]));
/** The files with news that nobody has heard yet. */
const unheard = new Set<string>();
let timer: ReturnType<typeof setTimeout> | undefined;

function hearStatuses() {
  for (const { id: file, status } of files.value) {
    // A file that comes back failed or finished is old news.
    if (statuses.has(file) && statuses.get(file) !== status) {
      if (status === "error" || status === "done") {
        unheard.add(file);
      } else {
        unheard.delete(file);
      }
    }
  }
  statuses = statusesOf(files.value);
  if (unheard.size) {
    timer ??= setTimeout(sayStatuses, GATHER);
  }
}

function sayStatuses() {
  timer = undefined;
  const news = files.value.filter((item) => unheard.has(item.id));
  const failed = news.filter((item) => item.status === "error");
  const [first] = failed;
  if (first && failed.length === 1) {
    announce(failure(first));
  } else if (first) {
    announce(summary(failed.map((item) => item.name), "", words.value.failedMany));
  }
  failed.forEach((item) => unheard.delete(item.id));
  // The finished ones wait for the rest, and are one message at the end.
  if (files.value.some(isUploading)) {
    return;
  }
  const finished = news.filter((item) => item.status === "done");
  if (finished.length) {
    announce(summary(finished.map((item) => item.name), words.value.uploaded, words.value.uploadedMany));
  }
  unheard.clear();
}

watch(
  () => files.value.map((item) => `${item.id} ${item.status}`).join("\n"),
  () => {
    fillControl(files.value);
    hearStatuses();
    keepRetryFocus();
  },
  { flush: "post" },
);

// Drops and pastes.
const hasFiles = (data: DataTransfer | null): data is DataTransfer => !!data?.types.includes("Files");

/** The files in a drop or a paste, and the names of the folders, which come as files that can't be read. */
function takeFrom(data: DataTransfer) {
  const folders: Array<string> = [];
  const picked: Array<File> = [];
  for (const item of data.items) {
    const entry = item.kind === "file" ? item.webkitGetAsEntry?.() : undefined;
    const file = item.getAsFile();
    if (entry?.isDirectory) {
      folders.push(entry.name);
    } else if (file) {
      picked.push(file);
    }
  }
  take(picked, folders);
}

function onDragover(event: DragEvent) {
  if (hasFiles(event.dataTransfer)) {
    // Without this, the browser opens the file in the tab.
    event.preventDefault();
    dragging.value = !isOff();
    event.dataTransfer.dropEffect = dragging.value ? "copy" : "none";
  }
}
function onDragleave(event: DragEvent) {
  // It also fires as the pointer goes from one part to the next.
  if (!root.value?.contains(event.relatedTarget as Node | null)) {
    dragging.value = false;
  }
}
function onDrop(event: DragEvent) {
  dragging.value = false;
  if (hasFiles(event.dataTransfer)) {
    event.preventDefault();
    if (!isOff()) {
      takeFrom(event.dataTransfer);
    }
  }
}
function onPaste(event: ClipboardEvent) {
  if (hasFiles(event.clipboardData) && !isOff()) {
    event.preventDefault();
    takeFrom(event.clipboardData);
  }
}

/** A file dropped beside it would open in the tab, and take what people typed with it. */
function onStrayDrag(event: DragEvent) {
  const takesDrops = (event.target as Element | null)?.closest?.('input[type="file"], textarea, [contenteditable]');
  if (!event.defaultPrevented && !takesDrops && hasFiles(event.dataTransfer)) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "none";
  }
}

/** A form was stopped, since this one is empty. The browser can't point at a hidden input, so the button takes focus. */
function onInvalid(event: Event) {
  event.preventDefault();
  wasMissing.value = true;
  const first = [...(control.value?.form?.elements ?? [])].find((el) => el.matches(":invalid:not(fieldset)"));
  if (!first || first === control.value) {
    part("choose")?.focus();
  }
}

const copyOf = (list: Array<FileUploadItem>) => list.map((item) => ({ ...item }));
const firstFiles = copyOf(files.value);

/** A form's reset brings the first list back. The browser empties the input itself, once this event is over. */
function onReset(event: Event) {
  setTimeout(() => {
    // The page can still stop a reset, and then nothing has changed.
    if (event.defaultPrevented || !control.value || event.target !== control.value.form) {
      return;
    }
    refused.value = [];
    wasMissing.value = false;
    if (JSON.stringify(files.value) === JSON.stringify(firstFiles)) {
      fillControl(files.value);
    } else {
      change(copyOf(firstFiles));
    }
  });
}

function findLabel() {
  const label = control.value?.labels?.[0];
  if (label) {
    label.id ||= `${id}-label`;
  }
  labelId.value = label?.id;
}
watch(() => id, findLabel, { flush: "post" });

onMounted(() => {
  scripted.value = true;
  statuses = statusesOf(files.value);
  prepareAnnouncer();
  findLabel();
  document.addEventListener("reset", onReset);
  window.addEventListener("dragover", onStrayDrag);
  window.addEventListener("drop", onStrayDrag);

  const early = [...(control.value?.files ?? [])];
  if (early.length) {
    // Files people chose before the script go by the same rules.
    take(early, [], announceOnMount);
  } else {
    // A form step people come back to starts with an empty input.
    fillControl(files.value);
  }

  if (import.meta.env.DEV) {
    const warn = (text: string) => console.warn(`[FileUpload] ${text}`, root.value);
    if (!attr("aria-label") && !attr("aria-labelledby") && !labelId.value) {
      warn("has no name: give it a <label for>, or put it in a Field.");
    }
    watchEffect(() => {
      if (maxFiles !== undefined && !multiple) {
        warn(`has a maxFiles of ${maxFiles} and takes one file: set multiple too.`);
      }
    });
    watchEffect(() => {
      const ids = files.value.map((item) => item.id);
      const twice = ids.find((file, index) => ids.indexOf(file) !== index);
      if (twice !== undefined) {
        warn(`has two files with the id "${twice}": give each file on your server an id of its own.`);
      }
    });
  }
});
onBeforeUnmount(() => {
  clearTimeout(timer);
  document.removeEventListener("reset", onReset);
  window.removeEventListener("dragover", onStrayDrag);
  window.removeEventListener("drop", onStrayDrag);
});
</script>

<template>
  <div
    ref="root"
    class="file-upload"
    v-bind="rootAttrs()"
    :data-size="size"
    :data-readonly="readonly ? '' : undefined"
    :data-dragging="dragging ? '' : undefined"
    @dragover="onDragover"
    @dragleave="onDragleave"
    @drop="onDrop"
    @paste="onPaste"
  >
    <!-- The button does what a press here does, so there's no second control for the keyboard. -->
    <div v-if="scripted && !readonly" data-slot="area" @click="openPicker">
      <span data-slot="icon" aria-hidden="true">
        <slot name="icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" /></svg>
        </slot>
      </span>
      <Button
        :id="`${id}-choose`"
        data-slot="choose"
        variant="outline"
        :size="size"
        :disabled="disabled"
        :label="words.choose"
        :aria-label="attr('aria-label') && `${words.choose} ${attr('aria-label')}`"
        :aria-labelledby="attr('aria-label') ? undefined : idList(`${id}-choose`, attr('aria-labelledby') || labelId)"
        :aria-describedby="idList(attr('aria-describedby'), `${id}-message`)"
      />
      <span data-slot="hint">{{ words.drop }}</span>
    </div>
    <!-- It holds the files a form sends. It's beside the area, so it's never replaced and never loses them.
         Its `cancel` bubbles, and a dialog around it would take that for its own. -->
    <input
      :id="id"
      ref="control"
      data-slot="control"
      type="file"
      :name="name"
      :form="form"
      :accept="accept"
      :multiple="multiple"
      :capture="capture"
      :required="isRequired"
      :disabled="disabled || (readonly && !scripted)"
      :hidden="scripted"
      :aria-label="attr('aria-label')"
      :aria-labelledby="attr('aria-labelledby')"
      :aria-describedby="attr('aria-describedby')"
      :aria-invalid="isMissing || String(attrs['aria-invalid']) === 'true' ? 'true' : undefined"
      @click="onControlClick"
      @change="onChange"
      @cancel.stop
      @invalid="onInvalid"
    />
    <!-- It isn't a live region: what's wrong is announced along with what was added, in one message. -->
    <div :id="`${id}-message`" data-slot="message">
      <p v-for="error in errors" :key="error">{{ error }}</p>
    </div>
    <!-- Safari drops the role of a list with no markers, so it's written out. -->
    <ul v-if="files.length" data-slot="list" role="list" :aria-label="words.list">
      <li v-for="item in files" :key="item.id" data-slot="item" :data-file="item.id" :data-status="item.status">
        <!-- A picture that can be dragged would drop back in as a new file. -->
        <img v-if="item.image" data-slot="preview" :src="item.image" alt="" draggable="false" />
        <a v-if="item.href" data-slot="name" dir="auto" :href="item.href">{{ item.name }}</a>
        <span v-else data-slot="name" dir="auto">{{ item.name }}</span>
        <span v-if="item.size !== undefined" data-slot="size">{{ sizeText(item.size, locale) }}</span>
        <Progress
          v-if="item.status === 'uploading'"
          data-slot="progress"
          size="sm"
          :value="item.progress"
          :label="fill(words.uploading, { name: item.name })"
        />
        <span v-if="item.status === 'done'" data-slot="status">{{ words.done }}</span>
        <span v-if="item.status === 'error'" data-slot="error">{{ item.error || failure(item) }}</span>
        <template v-if="scripted && !readonly">
          <Button
            v-if="item.status === 'error'"
            data-slot="retry"
            variant="outline"
            :size="ROW_SIZES[size]"
            :disabled="disabled"
            :label="fill(words.retry, { name: item.name })"
            @click="retryFile(item)"
          />
          <Button
            data-slot="remove"
            variant="ghost"
            :size="ROW_SIZES[size]"
            icon-only
            :disabled="disabled"
            :label="fill(isUploading(item) ? words.cancel : words.remove, { name: item.name })"
            @click="removeFile(item)"
          >
            <template #leading>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </template>
          </Button>
        </template>
      </li>
    </ul>
  </div>
</template>
```

```ts [files.ts]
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
```

```css [file-upload.css]
/* What the File Upload draws. The root sets every variable, so one class on it restyles the area, the
   message and the rows. The buttons are Buttons and the bar is a Progress, which have their own.

   The same layer order as Tailwind CSS. These styles go in `components`, so they win over the
   resets in `base`, and give way to utilities and to any style outside a layer, like a class of
   yours that sets the variables. */
@layer theme, base, components, utilities;

@layer components {
  .file-upload {
    /* Set per size. */
    --file-upload--font-size: 0.875rem;
    --file-upload--radius: 0.5rem;
    --file-upload--area--height: 5.5rem;
    --file-upload--area--padding: 0.75rem;
    --file-upload--icon--size: 1.25rem;
    --file-upload--item--padding: 0.5rem;
    --file-upload--preview--size: 2.5rem;
    --file-upload--message--font-size: 0.8125rem;
    /* The text color at 55%, which has 3:1 against the page, so people can see where to drop. */
    --file-upload--area--border-color: color-mix(in srgb, var(--color--neutral-text) 55%, transparent);
    --file-upload--area--background: transparent;
    --file-upload--area--dragging--border-color: var(--color--focus);
    --file-upload--area--dragging--background: color-mix(in srgb, var(--color--focus) 8%, transparent);
    /* The text color at 70%, which has 4.5:1 against the page. */
    --file-upload--icon--color: color-mix(in srgb, var(--color--neutral-text) 70%, transparent);
    --file-upload--hint--color: color-mix(in srgb, var(--color--neutral-text) 70%, transparent);
    --file-upload--message--color: var(--color--error-text);
    --file-upload--item--border-color: color-mix(in srgb, var(--color--neutral-text) 20%, transparent);

    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.5rem;
    box-sizing: border-box;
    inline-size: 100%;
    min-inline-size: 0;
    color: var(--color--neutral-text);
    font-size: var(--file-upload--font-size);
    line-height: 1.25;
  }

  /* Sizes. Each area holds its button with the hint under it, for when the two don't fit side by side. */
  .file-upload[data-size="xs"] {
    --file-upload--font-size: 0.75rem;
    --file-upload--radius: 0.375rem;
    --file-upload--area--height: 4.25rem;
    --file-upload--area--padding: 0.5rem;
    --file-upload--icon--size: 1rem;
    --file-upload--item--padding: 0.375rem;
    --file-upload--preview--size: 2rem;
    --file-upload--message--font-size: 0.75rem;
  }
  .file-upload[data-size="sm"] {
    --file-upload--radius: 0.375rem;
    --file-upload--area--height: 5rem;
    --file-upload--area--padding: 0.625rem;
  }
  .file-upload[data-size="lg"] {
    --file-upload--font-size: 1rem;
    --file-upload--area--height: 6.25rem;
    --file-upload--area--padding: 0.875rem;
    --file-upload--icon--size: 1.5rem;
    --file-upload--item--padding: 0.625rem;
    --file-upload--preview--size: 3rem;
    --file-upload--message--font-size: 0.875rem;
  }
  .file-upload[data-size="xl"] {
    --file-upload--font-size: 1rem;
    --file-upload--radius: 0.75rem;
    --file-upload--area--height: 7rem;
    --file-upload--area--padding: 1rem;
    --file-upload--icon--size: 1.5rem;
    --file-upload--item--padding: 0.75rem;
    --file-upload--preview--size: 3.5rem;
    --file-upload--message--font-size: 0.875rem;
  }

  /* The area, and the browser's own field before the script. They share a box, so nothing on the page
     moves as one takes the other's place. */
  .file-upload > [data-slot="area"],
  .file-upload > [data-slot="control"]:not([hidden]) {
    box-sizing: border-box;
    inline-size: 100%;
    min-inline-size: 0;
    /* A minimum rather than a height, so it grows with larger text. */
    min-block-size: var(--file-upload--area--height);
    margin: 0;
    padding: var(--file-upload--area--padding);
    border: 2px dashed var(--file-upload--area--border-color);
    border-radius: var(--file-upload--radius);
    background-color: var(--file-upload--area--background);
  }
  .file-upload > [data-slot="area"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    align-content: center;
    justify-content: center;
    gap: 0.25rem 0.75rem;
    cursor: pointer;
  }
  .file-upload > [data-slot="control"]:not([hidden]) {
    color: inherit;
    font: inherit;
    /* Centers the browser's button and its text, which sit on one line. */
    line-height: calc(var(--file-upload--area--height) - 2 * var(--file-upload--area--padding) - 4px);
  }
  .file-upload > [data-slot="control"][hidden] {
    display: none;
  }
  .file-upload > [data-slot="area"] > [data-slot="icon"] {
    display: inline-flex;
    flex: none;
    inline-size: var(--file-upload--icon--size);
    block-size: var(--file-upload--icon--size);
    color: var(--file-upload--icon--color);
  }
  .file-upload > [data-slot="area"] > [data-slot="icon"] > * {
    inline-size: 100%;
    block-size: 100%;
  }
  /* The Button's outline is fainter than 3:1, and here it's what says where to press. */
  .file-upload[data-size] > [data-slot="area"] > [data-slot="choose"] {
    border-color: var(--file-upload--area--border-color);
  }
  .file-upload > [data-slot="area"] > [data-slot="hint"] {
    color: var(--file-upload--hint--color);
  }
  /* A finger can't drag a file in, and the words about it would only get in the way. */
  @media (pointer: coarse) {
    .file-upload > [data-slot="area"] > [data-slot="hint"] {
      display: none;
    }
  }

  /* The message. It's there while it's empty, for the button's description to point at, and takes no room. */
  .file-upload > [data-slot="message"]:not(:has(> p)) {
    position: absolute;
  }
  .file-upload > [data-slot="message"] > p {
    margin: 0;
    color: var(--file-upload--message--color);
    font-size: var(--file-upload--message--font-size);
    line-height: 1.5;
    overflow-wrap: anywhere;
  }

  /* The rows. The picture and the button stand beside what's said about the file. */
  .file-upload > [data-slot="list"] {
    display: grid;
    gap: 0.375rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .file-upload > [data-slot="list"] > [data-slot="item"] {
    display: grid;
    grid-template-columns: auto auto minmax(0, 1fr) auto;
    align-items: start;
    margin: 0;
    padding: var(--file-upload--item--padding);
    border: 1px solid var(--file-upload--item--border-color);
    border-radius: var(--file-upload--radius);
  }
  .file-upload [data-slot="item"] > [data-slot="preview"] {
    /* Beside every row the others take. */
    grid-area: 1 / 1 / span 5;
    inline-size: var(--file-upload--preview--size);
    block-size: var(--file-upload--preview--size);
    /* The parts bring their own space, so a row with no picture leaves none for it. */
    margin-inline-end: 0.5rem;
    border-radius: calc(var(--file-upload--radius) / 2);
    object-fit: cover;
  }
  .file-upload [data-slot="item"] > :is([data-slot="name"], [data-slot="progress"], [data-slot="error"], [data-slot="retry"]) {
    grid-column: 2 / 4;
  }
  .file-upload [data-slot="item"] > [data-slot="name"] {
    justify-self: start;
    /* It wraps and is never cut, since its end says what kind of file it is. */
    overflow-wrap: anywhere;
    color: inherit;
    font-weight: 500;
  }
  .file-upload [data-slot="item"] > a[data-slot="name"] {
    border-radius: 0.125rem;
    text-decoration-line: underline;
    text-underline-offset: 0.25em;
  }
  .file-upload [data-slot="item"] > a[data-slot="name"]:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }
  .file-upload [data-slot="item"] > [data-slot="size"] {
    grid-column: 2;
    margin-inline-end: 0.5rem;
    color: var(--file-upload--hint--color);
    font-size: var(--file-upload--message--font-size);
    line-height: 1.5;
  }
  .file-upload [data-slot="item"] > [data-slot="status"] {
    grid-column: 3;
    font-size: var(--file-upload--message--font-size);
    line-height: 1.5;
  }
  .file-upload [data-slot="item"] > [data-slot="progress"] {
    margin-block: 0.375rem 0.25rem;
  }
  .file-upload [data-slot="item"] > [data-slot="error"] {
    color: var(--file-upload--message--color);
    font-size: var(--file-upload--message--font-size);
    line-height: 1.5;
    overflow-wrap: anywhere;
  }
  .file-upload [data-slot="item"] > [data-slot="retry"] {
    justify-self: start;
    max-inline-size: 100%;
    margin-block-start: 0.375rem;
    overflow-wrap: anywhere;
  }
  .file-upload [data-slot="item"] > [data-slot="remove"] {
    grid-area: 1 / 4 / span 5;
    margin-inline-start: 0.5rem;
  }

  /* States. Each reads the attribute that exposes it. */
  @media (hover: hover) {
    .file-upload:not(:has(> [data-slot="control"]:disabled)) > [data-slot="area"]:hover {
      --file-upload--area--border-color: color-mix(in srgb, var(--color--neutral-text) 80%, transparent);
    }
  }
  .file-upload:has(> [data-slot="control"][aria-invalid="true"]) {
    --file-upload--area--border-color: var(--color--error-text);
  }
  /* The line turns solid along with its color, so nobody has to tell two colors apart. */
  .file-upload[data-dragging] > [data-slot="area"] {
    border-style: solid;
    border-color: var(--file-upload--area--dragging--border-color);
    background-color: var(--file-upload--area--dragging--background);
  }
  /* The Buttons in it fade by themselves. */
  .file-upload:has(> [data-slot="control"]:disabled) > [data-slot="area"] {
    border-color: color-mix(in srgb, var(--file-upload--area--border-color) 50%, transparent);
    cursor: not-allowed;
  }
  .file-upload:has(> [data-slot="control"]:disabled) > [data-slot="area"] > [data-slot="icon"],
  .file-upload > [data-slot="control"]:disabled {
    opacity: 0.5;
  }
  /* A drop does nothing here, so nothing says it would. */
  .file-upload:has(> [data-slot="control"]:disabled) > [data-slot="area"] > [data-slot="hint"] {
    display: none;
  }
  /* Before the script, a read-only one has the list alone too. */
  .file-upload[data-readonly] > [data-slot="control"] {
    display: none;
  }

  /* A finger's hit area is 44px tall, so a row is too, and two buttons never share one. */
  @media (any-pointer: coarse) {
    .file-upload > [data-slot="list"] > [data-slot="item"] {
      min-block-size: 2.75rem;
    }
  }

  /* With more contrast, the lines and the icon are drawn in the text color at full strength. */
  @media (prefers-contrast: more) {
    .file-upload {
      --file-upload--area--border-color: var(--color--neutral-text);
      --file-upload--icon--color: var(--color--neutral-text);
      --file-upload--hint--color: var(--color--neutral-text);
      --file-upload--item--border-color: var(--color--neutral-text);
    }
  }

  /* Forced colors mode swaps in the system's colors, so the states that rest on one name theirs. */
  @media (forced-colors: active) {
    .file-upload[data-dragging] > [data-slot="area"] {
      border-color: Highlight;
    }
    .file-upload [data-slot="item"] > a[data-slot="name"]:focus-visible {
      outline-color: Highlight;
    }
    .file-upload:has(> [data-slot="control"]:disabled) > [data-slot="area"] {
      border-color: GrayText;
    }
    .file-upload:has(> [data-slot="control"]:disabled) > [data-slot="area"] > [data-slot="icon"] {
      color: GrayText;
      opacity: 1;
    }
  }
}
```

```ts [FileUpload.test.ts]
import { readFileSync } from "node:fs";
import { fireEvent, render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, reactive, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Dialog from "../dialog/Dialog.vue";
import Field from "../field/Field.vue";
import FileUpload from "./FileUpload.vue";
import type { FileUploadItem } from "./FileUpload.vue";
import { acceptText, accepts, fileOf, keepFile, sizeText } from "./files";

// jsdom has no DataTransfer, and takes no files a test makes. So these stand in for both: files that go
// in, a list of them that comes out, and a native input that holds what it's given, as a browser's does.
class Transfer {
  readonly files: Array<File> = [];
  readonly types: Array<string> = [];
  dropEffect = "none";
  readonly items = Object.assign([] as Array<object>, {
    // A folder comes as a file, as in a browser.
    add: (file: File, isDirectory = false) => {
      this.files.push(file);
      this.types.splice(0, 1, "Files");
      this.items.push({
        kind: "file",
        getAsFile: () => file,
        webkitGetAsEntry: () => ({ isDirectory, name: file.name }),
      });
    },
  });
}
const held = new WeakMap<HTMLInputElement, Array<File>>();
beforeAll(() => {
  vi.stubGlobal("DataTransfer", Transfer);
  Object.defineProperty(HTMLInputElement.prototype, "files", {
    configurable: true,
    get(this: HTMLInputElement) {
      return this.type === "file" ? (held.get(this) ?? []) : null;
    },
    set(this: HTMLInputElement, files: Array<File>) {
      held.set(this, files);
    },
  });
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.open = false;
  };
});

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.restoreAllMocks();
});

type Props = Record<string, unknown>;
const NAME = "Photos";
const LABELLED = { "aria-label": NAME };
const KEPT: Array<FileUploadItem> = [
  { id: "s1", name: "contract.pdf", size: 120_000, href: "/files/s1" },
  { id: "s2", name: "plan.png", size: 4_200_000, image: "/files/s2.png" },
];

const file = (name: string, size = 10, type = "text/plain") => new File(["x".repeat(size)], name, { type });
const many = (count: number) => Array.from({ length: count }, (_, index) => file(`f${index + 1}.txt`));
function transfer(files: Array<File>, folders: Array<string> = []) {
  const data = new Transfer();
  files.forEach((one) => data.items.add(one));
  folders.forEach((name) => data.items.add(new File([], name), true));
  return data;
}

/** A File Upload with its label, in a form. */
const form = (props: Props = {}) =>
  h("form", { onSubmit: (event: Event) => event.preventDefault() }, [
    h("label", { for: "up" }, NAME),
    h(FileUpload, { id: "up", name: "docs", ...props }),
    h("button", { type: "submit" }, "Send"),
  ]);

/** Renders one whose app holds the list, hears its events and can change its props. */
async function setup(given: Props = {}, first: Array<FileUploadItem> = []) {
  const files = ref(first);
  const props = reactive(given);
  const changes = vi.fn();
  const said: Array<string> = [];
  const hear = (event: string) => (id: string) => said.push(`${event}:${fileOf(id)?.name ?? id}`);
  const shown = ref(true);
  const app = () =>
    shown.value
      ? form({
          onRemove: hear("remove"),
          onCancel: hear("cancel"),
          onRetry: hear("retry"),
          ...props,
          files: files.value,
          "onUpdate:files": (next: Array<FileUploadItem>) => {
            changes(next);
            files.value = next;
          },
        })
      : h("form");
  const page = render({ render: app });
  await nextTick();
  /** What an app does as an upload moves on. */
  const update = async (name: string, change: Partial<FileUploadItem>) => {
    files.value = files.value.map((item) => (item.name === name ? { ...item, ...change } : item));
    await nextTick();
  };
  return { files, props, changes, said, shown, update, user: userEvent.setup(), ...page };
}

const root = () => document.querySelector<HTMLElement>(".file-upload")!;
const input = () => document.querySelector<HTMLInputElement>("#up")!;
const area = () => document.querySelector<HTMLElement>('[data-slot="area"]')!;
const chooseButton = () => screen.getByRole("button", { name: /^Choose files?/ });
const message = () => document.getElementById("up-message")!;
const errors = () => [...message().children].map((line) => line.textContent);
const names = () => [...document.querySelectorAll('[data-slot="name"]')].map((el) => el.textContent);
const row = (name: string) => [...document.querySelectorAll<HTMLElement>("[data-file]")].find((el) => el.textContent!.includes(name))!;
const formOf = () => document.querySelector("form")!;
/** The files the form sends, as a browser does it: from each native input with a name that isn't disabled. */
const sent = () =>
  [...new FormData(formOf()).keys()].includes("docs") ? [...input().files!].map((one) => one.name) : [];
/** Everything the page has announced that's still in its live region. */
const heard = () => [...(document.querySelector('[role="status"]')?.children ?? [])].map((node) => node.textContent);

const hold = (...files: Array<File>) => Object.assign(input(), { files });
/** What a browser does once people have picked files: it replaces the input's own, then fires `change`. */
async function choose(...files: Array<File>) {
  hold(...files);
  await fireEvent.change(input());
}
/** What the picker does: a press on the input opens it. This counts the times, and picks nothing. */
function countPickers() {
  const open = vi.fn();
  input().addEventListener("click", (event) => {
    if (!event.defaultPrevented) {
      open();
    }
  });
  return open;
}
function dragEvent(type: string, data: Transfer) {
  const event = new Event(type, { bubbles: true, cancelable: true });
  return Object.assign(event, { dataTransfer: data, clipboardData: data, relatedTarget: null });
}
async function drop(target: Element, files: Array<File>, folders: Array<string> = []) {
  const data = transfer(files, folders);
  target.dispatchEvent(dragEvent("dragover", data));
  const event = dragEvent("drop", data);
  target.dispatchEvent(event);
  await nextTick();
  return event;
}
async function paste(target: Element, files: Array<File>) {
  const event = dragEvent("paste", transfer(files));
  target.dispatchEvent(event);
  await nextTick();
  return event;
}
/** The browser empties the input, unless the page prevents that. The first list comes back a task later. */
async function reset() {
  let prevented = false;
  window.addEventListener("reset", (event) => (prevented = event.defaultPrevented), { once: true });
  formOf().reset();
  if (!prevented) {
    hold();
  }
  await new Promise((resolve) => {
    setTimeout(resolve, 5);
  });
}
const remove = (name: string) => screen.getByRole("button", { name: `Remove ${name}` });

describe("FileUpload", () => {
  describe("adding files", () => {
    it("file-upload/one-by-default: takes one file unless multiple is set", async () => {
      await setup();
      expect(input().multiple).toBe(false);
      expect(chooseButton()).toHaveTextContent("Choose file");
      await drop(area(), [file("a.txt"), file("b.txt")]);
      expect(names()).toEqual(["a.txt"]);
      expect(errors()).toEqual(["Not added, since you can add up to 1: b.txt"]);
    });

    it("file-upload/choose-button: a press, Enter and Space each open the picker once", async () => {
      const { user } = await setup();
      const open = countPickers();
      await user.tab();
      expect(chooseButton()).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(open).toHaveBeenCalledTimes(1);
      await user.keyboard(" ");
      expect(open).toHaveBeenCalledTimes(2);
      await user.click(chooseButton());
      expect(open).toHaveBeenCalledTimes(3);
    });

    it.each([
      ["choosing", (files: Array<File>) => choose(...files)],
      ["dropping", (files: Array<File>) => drop(area(), files)],
      ["pasting", (files: Array<File>) => paste(chooseButton(), files)],
    ])("file-upload/same-list: %s gives the same list, and the form sends it", async (_, add) => {
      const { files, changes } = await setup({ multiple: true });
      await add([file("a.txt")]);
      await add([file("b.txt", 20), file("c.txt")]);
      expect(names()).toEqual(["a.txt", "b.txt", "c.txt"]);
      expect(sent()).toEqual(["a.txt", "b.txt", "c.txt"]);
      expect(files.value[1]).toEqual({ id: expect.any(String), name: "b.txt", size: 20 });
      expect(changes).toHaveBeenCalledTimes(2);
    });

    it("file-upload/whole-area: takes a drop on the list too, and a press beside the button opens the picker", async () => {
      const { user } = await setup({ multiple: true }, KEPT);
      const open = countPickers();
      await user.click(screen.getByText("or drop them here"));
      expect(open).toHaveBeenCalledTimes(1);
      // So a paste right after lands in here.
      expect(chooseButton()).toHaveFocus();
      await drop(row("plan.png"), [file("a.txt")]);
      expect(names()).toEqual(["contract.pdf", "plan.png", "a.txt"]);
    });

    it("file-upload/stray-drop: a file dropped beside it opens nothing, and other places that take files keep theirs", async () => {
      const page = await setup();
      const outside = document.createElement("p");
      const other = Object.assign(document.createElement("input"), { type: "file" });
      document.body.append(outside, other);
      expect((await drop(outside, [file("a.txt")])).defaultPrevented).toBe(true);
      expect((await drop(other, [file("a.txt")])).defaultPrevented).toBe(false);
      // Dragged text is none of its business.
      const text = dragEvent("drop", new Transfer());
      outside.dispatchEvent(text);
      expect(text.defaultPrevented).toBe(false);
      expect(names()).toEqual([]);

      page.unmount();
      expect((await drop(outside, [file("a.txt")])).defaultPrevented).toBe(false);
    });

    it("file-upload/stray-drop: leaves a drop alone when the app's own drop area has taken it", async () => {
      await setup();
      const own = document.createElement("div");
      own.addEventListener("dragover", (event) => event.preventDefault());
      document.body.append(own);
      const over = (target: Element, dropEffect: string) => {
        const data = Object.assign(transfer([file("a.txt")]), { dropEffect });
        target.dispatchEvent(dragEvent("dragover", data));
        return data.dropEffect;
      };
      expect(over(own, "copy")).toBe("copy");
      // Beside every drop area the pointer says no, and over the field it says yes.
      expect(over(document.body, "copy")).toBe("none");
      expect(over(area(), "none")).toBe("copy");
    });

    it("file-upload/drag-look: says files are over it until they leave, with more than a color", async () => {
      await setup();
      area().dispatchEvent(dragEvent("dragover", transfer([file("a.txt")])));
      await nextTick();
      expect(root()).toHaveAttribute("data-dragging");
      area().dispatchEvent(Object.assign(dragEvent("dragleave", transfer([])), { relatedTarget: chooseButton() }));
      await nextTick();
      expect(root()).toHaveAttribute("data-dragging");
      area().dispatchEvent(dragEvent("dragleave", transfer([])));
      await nextTick();
      expect(root()).not.toHaveAttribute("data-dragging");

      const css = readFileSync("app/reference/file-upload/file-upload.css", "utf8");
      expect(css).toMatch(/\[data-dragging\] > \[data-slot="area"\] \{\s+border-style: solid;/);
    });

    it("file-upload/paste-inside: leaves pasted text, and a paste outside it, alone", async () => {
      await setup({ multiple: true });
      const text = dragEvent("paste", new Transfer());
      chooseButton().dispatchEvent(text);
      expect(text.defaultPrevented).toBe(false);
      expect((await paste(document.body, [file("a.txt")])).defaultPrevented).toBe(false);
      expect(names()).toEqual([]);
      expect((await paste(chooseButton(), [file("a.txt")])).defaultPrevented).toBe(true);
      expect(names()).toEqual(["a.txt"]);
    });

    it("file-upload/refuses-folder: refuses a dropped folder by name, and takes the files beside it", async () => {
      await setup({ multiple: true });
      await drop(area(), [file("a.txt")], ["album"]);
      expect(names()).toEqual(["a.txt"]);
      expect(errors()).toEqual(["Not added, since folders aren't allowed: album"]);
    });

    it("file-upload/replaces-one: a new file takes the old one's place, and the app hears which one went", async () => {
      const { said, update } = await setup({}, KEPT.slice(0, 1));
      await choose(file("a.txt"));
      expect([names(), sent(), said]).toEqual([["a.txt"], ["a.txt"], ["remove:s1"]]);
      await update("a.txt", { status: "uploading" });
      await choose(file("b.txt"));
      expect([names(), sent(), said]).toEqual([["b.txt"], ["b.txt"], ["remove:s1", "cancel:a.txt"]]);
    });

    it("file-upload/replaces-one: a file that's refused replaces nothing", async () => {
      const { said } = await setup({ accept: ".txt" });
      await choose(file("a.txt"));
      await choose(file("b.exe", 1, "application/x"));
      expect([names(), sent(), said]).toEqual([["a.txt"], ["a.txt"], []]);
    });

    it("file-upload/adds-many: with multiple, new files join the list in the order they came", async () => {
      await setup({ multiple: true });
      await choose(file("b.txt"), file("a.txt"));
      await choose(file("a.txt"));
      expect(names()).toEqual(["b.txt", "a.txt", "a.txt"]);
      expect(sent()).toEqual(["b.txt", "a.txt", "a.txt"]);
    });

    it("file-upload/closed-picker: closing the picker changes nothing, and leaves a dialog around it open", async () => {
      const close = vi.fn();
      const files = ref<Array<FileUploadItem>>([]);
      render({
        render: () =>
          h(Dialog, { id: "attach", title: "Attach", open: true, onClose: close }, () =>
            h("form", [
              h(FileUpload, {
                id: "up",
                name: "docs",
                ...LABELLED,
                multiple: true,
                files: files.value,
                "onUpdate:files": (next: Array<FileUploadItem>) => (files.value = next),
              }),
            ]),
          ),
      });
      await nextTick();
      await choose(file("a.txt"));
      input().dispatchEvent(new Event("cancel", { bubbles: true, cancelable: true }));
      // Some browsers empty the input as well.
      await choose();
      expect(close).not.toHaveBeenCalled();
      expect([names(), sent()]).toEqual([["a.txt"], ["a.txt"]]);
    });
  });

  describe("the list", () => {
    it("file-upload/shows-files: shows each name, and the size when it's known", async () => {
      await setup({}, [...KEPT, { id: "s3", name: "notes.md" }]);
      expect(row("contract.pdf")).toHaveTextContent("120 kB");
      expect(row("plan.png")).toHaveTextContent("4.2 MB");
      expect(row("notes.md").querySelector('[data-slot="size"]')).toBeNull();
      expect(screen.getByRole("link", { name: "contract.pdf" })).toHaveAttribute("href", "/files/s1");
    });

    it("file-upload/remove-each: each file has its own button, which takes out that file alone", async () => {
      const { user, said } = await setup({ multiple: true });
      await choose(...many(3));
      await user.click(remove("f2.txt"));
      expect([names(), sent(), said]).toEqual([["f1.txt", "f3.txt"], ["f1.txt", "f3.txt"], ["remove:f2.txt"]]);
    });

    it("file-upload/focus-after-remove: focus goes to the next file, then the one before, then Choose", async () => {
      const { user } = await setup({ multiple: true });
      await choose(...many(4));
      remove("f2.txt").focus();
      await user.keyboard("{Enter}");
      expect(remove("f3.txt")).toHaveFocus();
      remove("f4.txt").focus();
      await user.keyboard("{Enter}");
      expect(remove("f3.txt")).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(remove("f1.txt")).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(chooseButton()).toHaveFocus();
    });

    it("file-upload/list-semantics: the files are a named list, with one item each", async () => {
      await setup({}, KEPT);
      const list = screen.getByRole("list", { name: "Files" });
      expect(within(list).getAllByRole("listitem")).toHaveLength(2);
      // Safari needs it written out.
      expect(list).toHaveAttribute("role", "list");
    });

    it("file-upload/row-names: each button in a row has its file's name in its own", async () => {
      await setup({}, [KEPT[0]!, { id: "s3", name: "b.txt", status: "error", error: "Too slow" }, { id: "s4", name: "c.txt", status: "uploading" }]);
      expect(within(screen.getByRole("list")).getAllByRole("button").map((el) => el.textContent.trim())).toEqual([
        "Remove contract.pdf",
        "Try again: b.txt",
        "Remove b.txt",
        "Cancel c.txt",
      ]);
    });

    it("file-upload/picture-alt: a picture has an empty alt, and can't be dragged back in as a file", async () => {
      await setup({}, KEPT);
      const picture = document.querySelector("img")!;
      expect(picture).toHaveAttribute("alt", "");
      expect(picture).toHaveAttribute("src", "/files/s2.png");
      expect(picture).toHaveAttribute("draggable", "false");
    });
  });

  describe("limits", () => {
    it.each([
      ["choosing", (files: Array<File>) => choose(...files)],
      ["dropping", (files: Array<File>) => drop(area(), files)],
      ["pasting", (files: Array<File>) => paste(chooseButton(), files)],
    ])("file-upload/checks-each: %s checks each file's type, size and count", async (_, add) => {
      await setup({ multiple: true, accept: ".txt,image/*", maxSize: 5000, maxFiles: 2 });
      await add([file("a.txt"), file("run.exe", 1, "application/x"), file("big.txt", 5001), file("b.png", 5000, "image/png"), file("c.txt")]);
      expect(names()).toEqual(["a.txt", "b.png"]);
      expect(errors()).toHaveLength(3);
    });

    it("file-upload/error-text: an error names each file and the limit it broke", async () => {
      await setup({ multiple: true, accept: ".txt,image/*", maxSize: 5000, maxFiles: 1 });
      await choose(file("run.exe", 1, "application/x"), file("x.zip", 1, "application/zip"), file("big.txt", 5001), file("a.txt"), file("b.txt"));
      expect(errors()).toEqual([
        "Not added, since only TXT and image files are allowed: run.exe and x.zip",
        "Not added, since the limit is 5 kB: big.txt (5.01 kB)",
        "Not added, since you can add up to 1: b.txt",
      ]);
    });

    it("file-upload/keeps-good-files: the files that fit go in, and the form sends them", async () => {
      await setup({ multiple: true, maxSize: 100 });
      await choose(file("big.txt", 101), file("a.txt"), file("bigger.txt", 200), file("b.txt"));
      expect([names(), sent()]).toEqual([["a.txt", "b.txt"], ["a.txt", "b.txt"]]);
    });

    it("file-upload/error-place: a refused file's error is under the area, and a failed upload's in its row", async () => {
      const { update } = await setup({ multiple: true, accept: ".txt" });
      await choose(file("a.txt"), file("run.exe", 1, "application/x"));
      await update("a.txt", { status: "error", error: "The connection was lost" });
      expect(message()).toHaveTextContent("run.exe");
      expect(message()).not.toHaveTextContent("The connection was lost");
      expect(area().nextElementSibling).toBe(input());
      expect(input().nextElementSibling).toBe(message());
      expect(row("a.txt")).toHaveTextContent("The connection was lost");
      // The next try is a new one.
      await choose(file("b.txt"));
      expect(errors()).toEqual([]);
    });

    it("file-upload/error-place: a refused file's error stays as people remove a file, until the next try", async () => {
      await setup({ multiple: true, maxFiles: 1 });
      await choose(file("a.txt"), file("b.txt"));
      const refused = ["Not added, since you can add up to 1: b.txt"];
      expect(errors()).toEqual(refused);
      // They're making room for b.txt, and the error is what says its name.
      await fireEvent.click(remove("a.txt"));
      expect(errors()).toEqual(refused);
      await choose(file("b.txt"));
      expect(errors()).toEqual([]);
    });

    it("file-upload/error-place: shows no error in a field people can't change", async () => {
      const { props } = await setup({ accept: ".txt" });
      await choose(file("run.exe", 1, "application/x"));
      expect(errors()).toHaveLength(1);
      props.disabled = true;
      await nextTick();
      expect(errors()).toEqual([]);
    });

    it("file-upload/state-look: a failed file and a finished one say so in words, with no error given too", async () => {
      await setup({}, [
        { id: "s1", name: "a.txt", status: "done" },
        { id: "s2", name: "b.txt", status: "error", error: "The connection was lost" },
        { id: "s3", name: "c.txt", status: "error" },
      ]);
      expect(row("a.txt")).toHaveTextContent("Uploaded");
      expect(row("b.txt")).toHaveTextContent("The connection was lost");
      expect(row("c.txt").querySelector('[data-slot="error"]')).toHaveTextContent(/^c\.txt failed$/);
    });

    it("file-upload/required: an empty one stops the form, says so and takes focus", async () => {
      const { user } = await setup({ required: true, multiple: true });
      await user.click(screen.getByRole("button", { name: "Send" }));
      expect(formOf().checkValidity()).toBe(false);
      await nextTick();
      expect(errors()).toEqual(["Choose a file"]);
      expect(chooseButton()).toHaveFocus();
      await choose(file("a.txt"));
      expect(errors()).toEqual([]);
      expect(formOf().checkValidity()).toBe(true);
      // Removing it isn't a new try.
      await user.click(remove("a.txt"));
      expect(errors()).toEqual([]);
    });

    it("file-upload/required: a file on the server counts, and the first empty field keeps focus", async () => {
      const page = await setup({ required: true }, KEPT.slice(0, 1));
      expect(formOf().checkValidity()).toBe(true);
      page.unmount();

      render({ render: () => h("form", [h("input", { required: true, "aria-label": "Name" }), h(FileUpload, { id: "up", required: true, ...LABELLED })]) });
      await nextTick();
      screen.getByLabelText("Name").focus();
      formOf().checkValidity();
      await nextTick();
      expect(errors()).toEqual(["Choose a file"]);
      expect(screen.getByLabelText("Name")).toHaveFocus();
    });

    it("file-upload/late-limits: a limit that changes counts from the next file on", async () => {
      const { props } = await setup({ multiple: true, maxSize: 5000 });
      await choose(file("a.txt", 200));
      props.maxSize = 100;
      await nextTick();
      expect(names()).toEqual(["a.txt"]);
      await choose(file("b.txt", 200), file("c.txt"));
      expect(names()).toEqual(["a.txt", "c.txt"]);
    });

    it("reads accept as a browser does, and lets a type nobody can tell through to the server", () => {
      expect(accepts(file("PHOTO.JPG", 1, ""), ".jpg")).toBe(true);
      expect(accepts(file("a.png", 1, "image/png"), " IMAGE/* , .pdf")).toBe(true);
      expect(accepts(file("a.png", 1, "image/png"), "image/jpeg")).toBe(false);
      expect(accepts(file("a.heic", 1, ""), "image/*")).toBe(true);
      expect(accepts(file("a.heic", 1, ""), "image/*,.pdf")).toBe(false);
      expect(accepts(file("a.bin", 1, "application/x"), "")).toBe(true);
      expect(accepts(file("a.bin", 1, "application/x"), "*/*")).toBe(true);
    });

    it("says accept in words, once for each type", () => {
      const words = { image: "Bilder", video: "Videos", audio: "Audio" } as Parameters<typeof acceptText>[1];
      expect(acceptText(".pdf,application/pdf, image/*", words, "de")).toBe("PDF und Bilder");
      expect(acceptText("image/svg+xml,text/plain,.tar.gz", words, "en")).toBe("SVG, TXT, and TAR.GZ");
      expect(acceptText("application/vnd.ms-excel", words, "en")).toBe("application/vnd.ms-excel");
    });

    it("never writes a refused size the same as its limit", () => {
      expect(sizeText(0, "en")).toBe("0 bytes");
      expect(sizeText(1, "en")).toBe("1 byte");
      expect(sizeText(999_960, "en")).toBe("1 MB");
      expect(sizeText(4_200_000, "de")).toBe("4,2 MB");
      expect(sizeText(5_000_000_000_000, "en")).toBe("5,000 GB");
      for (const limit of [999, 1000, 999_999, 1_000_000, 5_242_880, 5_260_000]) {
        expect(sizeText(limit + 1, "en", "ceil")).not.toBe(sizeText(limit, "en", "floor"));
      }
    });
  });

  describe("uploads", () => {
    /** Starts every file the way an app does, as soon as it's in the list. */
    async function uploadAll(page: Awaited<ReturnType<typeof setup>>, files: Array<File>) {
      await choose(...files);
      page.files.value = page.files.value.map((item) => ({ ...item, status: "uploading" as const, progress: 0 }));
      await nextTick();
    }

    it("file-upload/progress-each: each uploading file has its own bar", async () => {
      const { update } = await setup({}, [{ id: "a", name: "a.txt", status: "uploading", progress: 40 }, { id: "b", name: "b.txt", status: "uploading" }, KEPT[0]!]);
      const [first, second, ...rest] = screen.getAllByRole("progressbar");
      expect(rest).toEqual([]);
      expect(first).toHaveAttribute("aria-valuenow", "40");
      expect(second).not.toHaveAttribute("aria-valuenow");
      await update("a.txt", { progress: 80 });
      expect(first).toHaveAttribute("aria-valuenow", "80");
    });

    it("file-upload/progress-named: each bar's name has its file's name in it", async () => {
      await setup({}, [{ id: "a", name: "a.txt", status: "uploading" }]);
      expect(screen.getByRole("progressbar", { name: "Uploading a.txt" })).toBeInTheDocument();
    });

    it("file-upload/announces-outcomes: one file is added, uploaded and removed", async () => {
      vi.useFakeTimers();
      const page = await setup({ multiple: true });
      vi.advanceTimersByTime(200);
      await uploadAll(page, [file("a.txt")]);
      await page.update("a.txt", { status: "done" });
      vi.advanceTimersByTime(1000);
      await fireEvent.click(remove("a.txt"));
      expect(heard()).toEqual(["a.txt added", "a.txt uploaded", "a.txt removed"]);
    });

    it("file-upload/announces-outcomes: what was added and what was refused are one message", async () => {
      await setup({ multiple: true, accept: ".txt" });
      await choose(file("a.txt"), file("b.txt"), file("run.exe", 1, "application/x"));
      expect(heard()).toEqual(["2 files added. Not added, since only TXT files are allowed: run.exe"]);
    });

    it("file-upload/announces-little: twenty uploads with one failure are three messages, and none has a percentage", async () => {
      vi.useFakeTimers();
      const page = await setup({ multiple: true });
      await uploadAll(page, many(20));
      for (const progress of [10, 50, 90]) {
        page.files.value = page.files.value.map((item) => ({ ...item, progress }));
        await nextTick();
        vi.advanceTimersByTime(400);
      }
      for (const { name } of page.files.value) {
        await page.update(name, name === "f7.txt" ? { status: "error", error: "The connection was lost" } : { status: "done" });
        vi.advanceTimersByTime(30);
      }
      vi.advanceTimersByTime(1000);
      expect(heard()).toEqual(["20 files added", "f7.txt failed: The connection was lost", "19 files uploaded"]);
    });

    it("file-upload/announces-little: failures that come together are one message, and the end waits for the last file", async () => {
      vi.useFakeTimers();
      const page = await setup({ multiple: true });
      await uploadAll(page, many(4));
      await page.update("f1.txt", { status: "done" });
      await page.update("f2.txt", { status: "error" });
      await page.update("f3.txt", { status: "error" });
      vi.advanceTimersByTime(1000);
      expect(heard()).toEqual(["4 files added", "2 files failed: f2.txt and f3.txt"]);
      await fireEvent.click(screen.getByRole("button", { name: "Cancel f4.txt" }));
      vi.advanceTimersByTime(1000);
      expect(heard().slice(2)).toEqual(["f4.txt removed", "f1.txt uploaded"]);
    });

    it("file-upload/announces-little: says nothing about an upload once its field has left the page", async () => {
      vi.useFakeTimers();
      const page = await setup({ multiple: true });
      await uploadAll(page, [file("a.txt")]);
      await page.update("a.txt", { status: "done" });
      page.shown.value = false;
      await nextTick();
      vi.advanceTimersByTime(1000);
      expect(heard()).toEqual(["a.txt added"]);
    });

    it("file-upload/announces-little: a failed file that comes back isn't news", async () => {
      vi.useFakeTimers();
      const { files } = await setup({}, [{ id: "a", name: "a.txt", status: "error", error: "No" }]);
      const before = files.value;
      files.value = [];
      await nextTick();
      files.value = before;
      await nextTick();
      vi.advanceTimersByTime(2000);
      expect(heard()).toEqual([]);
    });

    it("file-upload/cancel: while a file uploads, its button says it cancels, and does", async () => {
      const page = await setup({ multiple: true });
      await uploadAll(page, [file("a.txt")]);
      const button = screen.getByRole("button", { name: "Cancel a.txt" });
      button.focus();
      // The same button, so focus stays as the upload ends.
      await page.update("a.txt", { status: "done" });
      expect(remove("a.txt")).toBe(button);
      await page.update("a.txt", { status: "uploading" });
      await page.user.keyboard("{Enter}");
      expect([names(), sent(), page.said]).toEqual([[], [], ["cancel:a.txt"]]);
      expect(heard()).toContain("a.txt removed");
    });

    it("file-upload/retry: a failed file has Try again, and focus stays on that file", async () => {
      const page = await setup({ multiple: true });
      await uploadAll(page, many(3));
      await page.update("f2.txt", { status: "error", error: "The connection was lost" });
      screen.getByRole("button", { name: "Try again: f2.txt" }).focus();
      await page.user.keyboard("{Enter}");
      expect(page.said).toEqual(["retry:f2.txt"]);
      await page.update("f2.txt", { status: "uploading", error: undefined });
      expect(screen.getByRole("button", { name: "Cancel f2.txt" })).toHaveFocus();
    });

    it("file-upload/retry: an upload that starts by itself takes no focus, and neither does a retry people moved on from", async () => {
      const page = await setup({ multiple: true });
      await uploadAll(page, [file("a.txt")]);
      expect(document.body).toHaveFocus();
      await page.update("a.txt", { status: "error" });
      await page.user.click(screen.getByRole("button", { name: "Try again: a.txt" }));
      chooseButton().focus();
      await page.update("a.txt", { status: "uploading" });
      expect(chooseButton()).toHaveFocus();
    });

    it("file-upload/event-ids: remove, cancel and retry each carry the file's id", async () => {
      const calls = { onRemove: vi.fn(), onCancel: vi.fn(), onRetry: vi.fn() };
      const { user } = await setup({ ...calls }, [
        { id: "a", name: "a.txt" },
        { id: "b", name: "b.txt", status: "uploading" },
        { id: "c", name: "c.txt", status: "error" },
      ]);
      await user.click(screen.getByRole("button", { name: "Try again: c.txt" }));
      await user.click(screen.getByRole("button", { name: "Cancel b.txt" }));
      await user.click(remove("a.txt"));
      expect(calls.onRetry).toHaveBeenCalledExactlyOnceWith("c");
      expect(calls.onCancel).toHaveBeenCalledExactlyOnceWith("b");
      expect(calls.onRemove).toHaveBeenCalledExactlyOnceWith("a");
    });

    it("file-upload/no-requests: makes no network request", async () => {
      const request = vi.fn(() => Promise.reject(new Error("No requests")));
      vi.stubGlobal("fetch", request);
      const open = vi.spyOn(XMLHttpRequest.prototype, "open");
      const beacon = vi.fn();
      Object.defineProperty(navigator, "sendBeacon", { value: beacon, configurable: true });
      const page = await setup({ multiple: true });
      await uploadAll(page, many(3));
      await page.update("f1.txt", { status: "error" });
      await page.user.click(screen.getByRole("button", { name: "Try again: f1.txt" }));
      await page.user.click(screen.getByRole("button", { name: "Cancel f2.txt" }));
      for (const way of [request, open, beacon]) {
        expect(way).not.toHaveBeenCalled();
      }
      for (const source of ["FileUpload.vue", "files.ts"]) {
        expect(readFileSync(`app/reference/file-upload/${source}`, "utf8")).not.toMatch(/fetch\(|XMLHttpRequest|sendBeacon|WebSocket/);
      }
    });
  });

  describe("before the script", () => {
    async function served(render_: () => ReturnType<typeof h>) {
      const container = document.createElement("div");
      document.body.append(container);
      container.innerHTML = await renderToString(createSSRApp({ render: render_ }));
      return container;
    }
    /** What a page's script does as it starts. */
    async function hydrate(container: HTMLElement, render_: () => ReturnType<typeof h>) {
      const app = createSSRApp({ render: render_ });
      const logged = vi.spyOn(console, "error").mockImplementation(() => {});
      app.mount(container);
      await nextTick();
      expect(logged).not.toHaveBeenCalled();
      expect(warn.mock.calls.filter(([text]: Array<unknown>) => String(text).includes("Hydration"))).toEqual([]);
      return app;
    }

    it("file-upload/before-script: is a native file field, and its form sends the files", async () => {
      await served(() => form({ multiple: true, accept: ".txt", capture: "user", required: true }));
      expect(input()).toBeVisible();
      expect(input()).toHaveAttribute("type", "file");
      expect(input()).toHaveAttribute("name", "docs");
      expect(input()).toHaveAttribute("accept", ".txt");
      expect(input()).toHaveAttribute("capture", "user");
      expect(input()).toHaveAttribute("multiple");
      expect(input()).toBeRequired();
      expect(area()).toBeNull();
      hold(file("a.txt"), file("b.txt"));
      expect(sent()).toEqual(["a.txt", "b.txt"]);
    });

    it("file-upload/before-script: lists the server's files with no buttons, and a read-only one takes no more", async () => {
      await served(() => form({ files: KEPT, readonly: true }));
      expect(names()).toEqual(["contract.pdf", "plan.png"]);
      expect(within(root()).queryByRole("button")).toBeNull();
      expect(input()).toBeDisabled();
    });

    it("file-upload/keeps-early-files: a file chosen before the script joins the list, by the same rules", async () => {
      const changes = vi.fn();
      const app = () => form({ multiple: true, maxSize: 100, "onUpdate:files": changes });
      const container = await served(app);
      const field = input();
      hold(file("early.txt"), file("big.txt", 101));
      const client = await hydrate(container, app);
      expect(input()).toBe(field);
      expect(names()).toEqual(["early.txt"]);
      expect(sent()).toEqual(["early.txt"]);
      expect(errors()).toEqual(["Not added, since the limit is 100 bytes: big.txt (101 bytes)"]);
      expect(changes).toHaveBeenCalledExactlyOnceWith([expect.objectContaining({ name: "early.txt" })]);
      client.unmount();
    });

    it("file-upload/keeps-early-files: says nothing when nobody chose one", async () => {
      const changes = vi.fn();
      const app = () => form({ files: KEPT, "onUpdate:files": changes });
      const client = await hydrate(await served(app), app);
      expect(changes).not.toHaveBeenCalled();
      expect(names()).toEqual(["contract.pdf", "plan.png"]);
      client.unmount();
    });
  });

  describe("value and form", () => {
    it("file-upload/controllable: reports each change once, and follows the app", async () => {
      const { files, changes, user } = await setup({ multiple: true });
      await choose(...many(2));
      await user.click(remove("f1.txt"));
      expect(changes).toHaveBeenCalledTimes(2);
      files.value = [];
      await nextTick();
      expect([names(), sent()]).toEqual([[], []]);
      expect(changes).toHaveBeenCalledTimes(2);
    });

    it("file-upload/controllable: works unbound", async () => {
      render({ render: () => form({ multiple: true }) });
      await nextTick();
      await choose(file("a.txt"));
      await choose(file("b.txt"));
      expect([names(), sent()]).toEqual([["a.txt", "b.txt"], ["a.txt", "b.txt"]]);
    });

    it("file-upload/controllable: two changes in one task both count, and one the app turns down doesn't", async () => {
      const page = await setup({ multiple: true });
      page.changes.mockClear();
      void drop(area(), [file("a.txt")]);
      void drop(area(), [file("b.txt")]);
      await nextTick();
      expect([names(), sent()]).toEqual([["a.txt", "b.txt"], ["a.txt", "b.txt"]]);
      page.unmount();

      render({ render: () => form({ files: [], "onUpdate:files": () => {} }) });
      await nextTick();
      await choose(file("a.txt"));
      expect([names(), sent()]).toEqual([[], []]);
    });

    it("file-upload/plain-list: the list is plain data, and fileOf has the File of a new one alone", async () => {
      const { files } = await setup({ multiple: true }, KEPT);
      const added = file("a.txt");
      await choose(added);
      const plain = files.value.map((item) => ({ ...item }));
      expect(structuredClone(plain)).toEqual(plain);
      expect(plain.every((item) => Object.values(item).every((value) => typeof value !== "object"))).toBe(true);
      expect(files.value.map((item) => fileOf(item.id)?.name)).toEqual([undefined, undefined, "a.txt"]);
      expect(fileOf(keepFile(added))).toBe(added);
    });

    it("file-upload/server-files: files on the server start in the list, and the app can tell kept, removed and new apart", async () => {
      const { files, said, user } = await setup({ multiple: true }, KEPT);
      expect(sent()).toEqual([]);
      await user.click(remove("contract.pdf"));
      await choose(file("new.txt"));
      expect(files.value.filter((item) => !fileOf(item.id)).map((item) => item.id)).toEqual(["s2"]);
      expect(said).toEqual(["remove:s1"]);
      expect(sent()).toEqual(["new.txt"]);
    });

    it("file-upload/submits-files: a form sent in the same task has the files", async () => {
      await setup({ multiple: true });
      hold(file("a.txt"));
      input().dispatchEvent(new Event("change", { bubbles: true }));
      expect(sent()).toEqual(["a.txt"]);
      hold(file("b.txt"));
      input().dispatchEvent(new Event("change", { bubbles: true }));
      expect(sent()).toEqual(["a.txt", "b.txt"]);
    });

    it("file-upload/readonly-submits: read-only, the list stays, nothing can change it and the form sends it", async () => {
      const { props, user } = await setup({ multiple: true, required: true });
      await choose(file("a.txt"));
      const open = countPickers();
      props.readonly = true;
      await nextTick();
      expect([names(), sent()]).toEqual([["a.txt"], ["a.txt"]]);
      expect(root()).toHaveAttribute("data-readonly");
      expect(within(root()).queryByRole("button")).toBeNull();
      // The label still points at the native input.
      await user.click(screen.getByText(NAME));
      expect(open).not.toHaveBeenCalled();
      expect((await drop(root(), [file("b.txt")])).defaultPrevented).toBe(true);
      await paste(root(), [file("b.txt")]);
      await choose(file("b.txt"));
      expect([names(), sent()]).toEqual([["a.txt"], ["a.txt"]]);

      props.readonly = false;
      await nextTick();
      await choose(file("b.txt"));
      expect([names(), sent()]).toEqual([["a.txt", "b.txt"], ["a.txt", "b.txt"]]);
    });

    it("file-upload/readonly-submits: an empty read-only one never stops its form", async () => {
      await setup({ readonly: true, required: true });
      expect(formOf().checkValidity()).toBe(true);
    });

    it("file-upload/readonly-submits: disabled, it takes nothing and the form sends nothing", async () => {
      const { props, user } = await setup({ multiple: true });
      await choose(file("a.txt"));
      const open = countPickers();
      props.disabled = true;
      await nextTick();
      expect(sent()).toEqual([]);
      for (const button of within(root()).getAllByRole("button")) {
        expect(button).toBeDisabled();
      }
      await user.click(screen.getByText("or drop them here"));
      expect(open).not.toHaveBeenCalled();
      await drop(area(), [file("b.txt")]);
      expect(names()).toEqual(["a.txt"]);
    });

    it("file-upload/files-come-back: a form step people come back to sends its list", async () => {
      const { files, shown } = await setup({ multiple: true });
      await choose(file("a.txt"));
      shown.value = false;
      await nextTick();
      expect(input()).toBeNull();
      shown.value = true;
      await nextTick();
      expect([names(), sent(), fileOf(files.value[0]!.id)?.name]).toEqual([["a.txt"], ["a.txt"], "a.txt"]);

      // A reset now brings back the list this step started with, after a removal too.
      await choose(file("b.txt"));
      await fireEvent.click(remove("a.txt"));
      expect(sent()).toEqual(["b.txt"]);
      await reset();
      expect([names(), sent(), fileOf(files.value[0]!.id)?.name]).toEqual([["a.txt"], ["a.txt"], "a.txt"]);
    });

    it("file-upload/files-come-back: an undo brings the file back, and the form sends it again", async () => {
      const { files, user } = await setup({ multiple: true });
      await choose(file("a.txt"));
      const before = files.value;
      await user.click(remove("a.txt"));
      expect([names(), sent()]).toEqual([[], []]);
      files.value = before;
      await nextTick();
      expect([names(), sent(), fileOf(files.value[0]!.id)?.name]).toEqual([["a.txt"], ["a.txt"], "a.txt"]);
    });

    it("file-upload/form-reset: brings back the first list, and clears what was refused", async () => {
      const { files, user } = await setup({ multiple: true, accept: ".txt" }, KEPT);
      await user.click(remove("plan.png"));
      await choose(file("a.txt"), file("run.exe", 1, "application/x"));
      await reset();
      expect(files.value).toEqual(KEPT);
      expect([sent(), errors()]).toEqual([[], []]);
    });

    it("file-upload/form-reset: a reset the page prevents, and another form's, change nothing", async () => {
      const { changes } = await setup({ multiple: true });
      await choose(file("a.txt"));
      changes.mockClear();
      const other = document.createElement("form");
      document.body.append(other);
      other.reset();
      formOf().addEventListener("reset", (event) => event.preventDefault());
      await reset();
      expect([names(), sent()]).toEqual([["a.txt"], ["a.txt"]]);
      expect(changes).not.toHaveBeenCalled();
    });

    it("file-upload/language: its words come from labels, and its numbers and sizes from locale", async () => {
      await setup({
        multiple: true,
        locale: "de-DE",
        accept: "image/*",
        maxSize: 1500,
        labels: {
          choose: "Dateien auswählen",
          remove: "{name} entfernen",
          image: "Bilder",
          wrongType: "Nicht hinzugefügt, erlaubt sind nur {limit}: {names}",
          tooBig: "Nicht hinzugefügt, höchstens {limit}: {names}",
        },
      });
      expect(screen.getByRole("button", { name: "Dateien auswählen Photos" })).toBeInTheDocument();
      await choose(file("a.png", 1200, "image/png"), file("b.pdf", 1, "application/pdf"), file("c.png", 1600, "image/png"));
      expect(row("a.png")).toHaveTextContent("1,2 kB");
      expect(screen.getByRole("button", { name: "a.png entfernen" })).toBeInTheDocument();
      expect(errors()).toEqual(["Nicht hinzugefügt, erlaubt sind nur Bilder: b.pdf", "Nicht hinzugefügt, höchstens 1,5 kB: c.png (1,6 kB)"]);
    });

    it("a file's name goes into a sentence as it is, with braces and dollar signs in it", async () => {
      await setup();
      await choose(file("$& {name} $1.txt"));
      expect(remove("$& {name} $1.txt")).toBeInTheDocument();
    });
  });

  describe("semantics", () => {
    it("file-upload/works-in-field: a Field names it, describes it and marks it", async () => {
      render({
        render: () =>
          h(Field, { id: "up", label: NAME, hint: "PDF, up to 5 MB.", error: "The server didn't get it", required: true, size: "lg" }, () =>
            h(FileUpload, { id: "up", name: "docs" }),
          ),
      });
      await nextTick();
      const button = screen.getByRole("button", { name: `Choose file ${NAME}` });
      expect(button).toHaveAccessibleDescription(/^PDF, up to 5 MB\. The server didn't get it\s*$/);
      expect(button).toHaveAttribute("data-size", "lg");
      expect(input()).toBeRequired();
      expect(input()).toHaveAttribute("aria-invalid", "true");
      expect(root()).toHaveAttribute("data-size", "lg");
    });

    it("file-upload/root-attributes: classes and attributes land on the root, and id on the native input", async () => {
      await setup({ class: "mine", "data-test": "x", title: "Hi" });
      expect(root()).toHaveClass("file-upload", "mine");
      expect(root()).toHaveAttribute("data-test", "x");
      expect(root()).toHaveAttribute("title", "Hi");
      expect(root()).not.toHaveAttribute("id");
      expect(input()).toHaveAttribute("type", "file");
    });

    it("file-upload/dev-warnings: warns about a missing name, two files with one id and a maxFiles alone", async () => {
      const said = () => warn.mock.calls.map(([text]: Array<unknown>) => String(text));
      const { unmount } = await setup({ multiple: true, maxFiles: 3 }, KEPT);
      expect(said()).toEqual([]);
      unmount();
      render(FileUpload, { props: { id: "a", maxFiles: 3, files: [KEPT[0]!, KEPT[0]!] } });
      expect(said().filter((text: string) => text.startsWith("[FileUpload]"))).toEqual([
        expect.stringContaining("has no name"),
        expect.stringContaining("has a maxFiles of 3 and takes one file"),
        expect.stringContaining('has two files with the id "s1"'),
      ]);
    });

    it("file-upload/native-input: a native file input holds the files, hidden from everyone once the button is there", async () => {
      await setup();
      await choose(file("a.txt"));
      expect([...input().files!].map((one) => one.name)).toEqual(["a.txt"]);
      expect(input()).not.toBeVisible();
      expect(chooseButton().tagName).toBe("BUTTON");
    });

    it("file-upload/button-name: starts with its visible words, then the label, and never changes with the files", async () => {
      const page = await setup({ multiple: true });
      const button = screen.getByRole("button", { name: `Choose files ${NAME}` });
      await choose(file("a.txt"));
      expect(button).toHaveAccessibleName(`Choose files ${NAME}`);
      page.unmount();
      await setup({ "aria-label": "Receipts" });
      expect(screen.getByRole("button", { name: "Choose file Receipts" })).toBeInTheDocument();
    });

    it("file-upload/button-name: leaves a label's own id alone", async () => {
      render({ render: () => h("form", [h("label", { for: "up", id: "mine" }, NAME), h(FileUpload, { id: "up" })]) });
      await nextTick();
      expect(screen.getByText(NAME)).toHaveAttribute("id", "mine");
      expect(chooseButton()).toHaveAccessibleName(`Choose file ${NAME}`);
    });

    it("file-upload/described: the button has the app's own description, then the message", async () => {
      document.body.append(Object.assign(document.createElement("p"), { id: "hint", textContent: "Text files only." }));
      await setup({ "aria-describedby": "hint", accept: ".txt" });
      expect(chooseButton()).toHaveAccessibleDescription(/^Text files only\.\s*$/);
      await choose(file("run.exe", 1, "application/x"));
      expect(chooseButton()).toHaveAccessibleDescription("Text files only. Not added, since only TXT files are allowed: run.exe");
    });

    it("file-upload/invalid-state: aria-invalid is on the native input, and never on the button", async () => {
      await setup({ "aria-invalid": "true" });
      expect(input()).toHaveAttribute("aria-invalid", "true");
      expect(chooseButton()).not.toHaveAttribute("aria-invalid");
      expect(root()).not.toHaveAttribute("aria-invalid");
    });

    it("file-upload/deterministic-dom: the same props render the same markup, and the native input is never replaced", async () => {
      const first = await setup({ multiple: true }, KEPT);
      const markup = first.container.innerHTML;
      first.unmount();
      const { container, props } = await setup({ multiple: true }, KEPT);
      expect(container.innerHTML).toBe(markup);
      const field = input();
      await choose(file("a.txt"));
      props.readonly = true;
      await nextTick();
      props.readonly = false;
      await nextTick();
      expect(input()).toBe(field);
    });

    it("file-upload/data-attributes: parts have data-slot, a row its status, and the root its size", async () => {
      await setup({ size: "lg" }, [
        { id: "a", name: "a.txt", size: 1, image: "/a.png", status: "uploading" },
        { id: "b", name: "b.txt", status: "error", error: "No" },
        { id: "c", name: "c.txt", status: "done" },
        { id: "d", name: "d.txt" },
      ]);
      const slots = (el: Element) => [...el.children].map((child) => child.getAttribute("data-slot"));
      expect(root()).toHaveAttribute("data-size", "lg");
      expect(slots(root())).toEqual(["area", "control", "message", "list"]);
      expect(slots(area())).toEqual(["icon", "choose", "hint"]);
      expect(slots(row("a.txt"))).toEqual(["preview", "name", "size", "progress", "remove"]);
      expect(slots(row("b.txt"))).toEqual(["name", "error", "retry", "remove"]);
      expect(slots(row("c.txt"))).toEqual(["name", "status", "remove"]);
      expect(["a.txt", "b.txt", "c.txt", "d.txt"].map((name) => row(name).getAttribute("data-status"))).toEqual(["uploading", "error", "done", null]);
    });

    it("takes an icon of your own", async () => {
      render(FileUpload, { props: { id: "up", ...LABELLED }, slots: { icon: '<svg data-testid="mine" />' } });
      await nextTick();
      expect(document.querySelector('[data-slot="icon"]')).toContainElement(screen.getByTestId("mine"));
    });
  });
});
```
:::
::

## Sources

- [HTML Standard: the file input](https://html.spec.whatwg.org/multipage/input.html), for `accept` as a hint, `multiple`, the `cancel` event and what a browser does when people close the picker. Behind `file-upload/native-input`, `file-upload/checks-each`, `file-upload/closed-picker` and `file-upload/shared-vocabulary`
- [HTML Standard: forms](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html), for how a form sends files, what a disabled field sends and what a reset does. Behind `file-upload/before-script`, `file-upload/submits-files`, `file-upload/readonly-submits` and `file-upload/form-reset`
- [HTML Standard: drag and drop](https://html.spec.whatwg.org/multipage/dnd.html), for what a page can know about files while they're over it. Behind `file-upload/whole-area` and `file-upload/stray-drop`
- [Clipboard API and events](https://www.w3.org/TR/clipboard-apis/), for the files in a paste. Behind `file-upload/paste-inside` and `file-upload/same-list`
- [File and Directory Entries API](https://wicg.github.io/entries-api/), for telling a dropped folder from a file. Behind `file-upload/refuses-folder`
- [File API](https://www.w3.org/TR/FileAPI/), for what a `File` is, and a type that can be empty. Behind `file-upload/plain-list`, `file-upload/files-come-back` and `file-upload/checks-each`
- [HTML Media Capture](https://www.w3.org/TR/html-media-capture/) and [Pipe: the camera option on Android 14 and 15](https://blog.addpipe.com/html-file-input-accept-video-camera-option-is-missing-android-14-15/), for what `capture` and `accept` open on a phone. Behind `file-upload/camera`
- [MDN: `beforeunload`](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event), for a warning that listens only while there's something to lose. Behind `file-upload/warns-on-leaving`
- [MDN's browser compatibility data](https://github.com/mdn/browser-compat-data), for which browsers can write files back into an input, and which can choose a folder. Behind `file-upload/adds-many`
- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/), for the roles that take `aria-invalid`. A button isn't one of them. Behind `file-upload/invalid-state`
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), and its Understanding pages:
  - [1.1.1](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html), [1.3.1](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) and [1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), for what's in the markup and not in a color alone. Behind `file-upload/picture-alt`, `file-upload/described`, `file-upload/list-semantics`, `file-upload/state-look` and `file-upload/drag-look`
  - [1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) and [2.4.7](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), for contrast and focus. Behind `file-upload/contrast`, `file-upload/boundary-contrast`, `file-upload/focus-visible` and `file-upload/forced-colors`
  - [1.4.4](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), [1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) and [2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), for size. Behind `file-upload/resizable`, `file-upload/fits-screen`, `file-upload/target-size` and `file-upload/coarse-target-size`
  - [2.1.1](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) and [2.4.3](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), for a way in without dragging, and where focus goes. Behind `file-upload/choose-button`, `file-upload/focus-after-remove` and `file-upload/retry`
  - [2.5.3](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) and [4.1.2](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), for names. Behind `file-upload/button-name`, `file-upload/row-names` and `file-upload/progress-named`
  - [3.1.2](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html), [3.3.1](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html), [3.3.2](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) and [3.3.3](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html), for words. Behind `file-upload/language`, `file-upload/error-text`, `file-upload/error-place`, `file-upload/required` and `file-upload/says-limits`
  - [4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), for what's announced. It suggests announcing progress now and then, and we chose otherwise for many files at once. Behind `file-upload/announces-outcomes`, `file-upload/announces-little` and `file-upload/heard-well`
- [GOV.UK Design System: File upload](https://design-system.service.gov.uk/components/file-upload/), with its [audit](https://github.com/alphagov/govuk-frontend/issues/5309) and an [open issue on the button's name](https://github.com/alphagov/govuk-frontend/issues/7659), for a button in front of the native input, and errors that name the limit. Behind `file-upload/native-input`, `file-upload/button-name` and `file-upload/error-text`
- [a11ysupport.io: `<input type="file">`](https://a11ysupport.io/tests/tech__html__input__input-file), for how screen readers and speech input handle the native one. Its tests are 5 to 7 years old. Behind `file-upload/native-input` and `file-upload/shows-files`
- [MOJ Design Patterns: Multi file upload](https://design-patterns.service.justice.gov.uk/components/multi-file-upload/), for one file by default, a result for each file and a field that works with no script. Behind `file-upload/one-by-default`, `file-upload/keeps-good-files` and `file-upload/before-script`
- [USWDS: File input](https://designsystem.digital.gov/components/file-input/), for words about dropping that stay out of the button's name and off touch screens. Behind `file-upload/drop-words`
- [OWASP: File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html), for what a server checks. Behind `file-upload/server-checks`
- [Chromium: closing the picker](https://issues.chromium.org/issues/40257839), for an input that Chrome empties. Behind `file-upload/closed-picker`
