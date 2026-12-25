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
