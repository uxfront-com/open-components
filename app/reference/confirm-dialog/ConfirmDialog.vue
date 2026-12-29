<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef, watch } from "vue";
import Alert from "../alert/Alert.vue";
import Button from "../button/Button.vue";
import Dialog from "../dialog/Dialog.vue";
import type { DialogCloseReason } from "../dialog/Dialog.vue";
import { accept, addHost, decline, hosts, questions, questionShown, withdraw } from "./confirm";
import type { ConfirmDialogOptions, Question } from "./confirm";
import { dialogClosed, keepFocus } from "./focus";

export interface ConfirmDialogProps {
  /** The dialog's ID, which its title's and description's start with. */
  id?: string;
  /** The button that changes nothing, for a question that doesn't name its own. */
  cancelLabel?: string;
  /** What screen readers hear as an action starts. */
  busyLabel?: string;
  /** Shown when an action fails, for a question that doesn't bring its own message. */
  errorMessage?: string;
  /** How wide it gets, at most. */
  size?: "sm" | "md" | "lg";
}

const {
  id = "confirm-dialog",
  cancelLabel = "Cancel",
  busyLabel = "Working",
  errorMessage = "That didn't work. Try again.",
  size = "sm",
} = defineProps<ConfirmDialogProps>();

// Attributes go on the Dialog first, so a `title` or an `open` from outside can't replace the question's.
defineOptions({ inheritAttrs: false });

// Nobody meets these. The dialog is in the page from the start, closed, and its title and its button need a name.
const CLOSED: ConfirmDialogOptions = { title: "Question", confirmLabel: "Confirm" };

const dialog = useTemplateRef<InstanceType<typeof Dialog>>("dialog");
const element = () => dialog.value?.$el as HTMLDialogElement;

const open = ref(false);
// The question that shows, or the last one that did, so its text doesn't change as it closes.
const question = shallowRef<Question>();
const content = computed(() => question.value?.options ?? CLOSED);
const error = computed(() => (question.value?.failed ? question.value.error || errorMessage : ""));

// Only the first Confirm Dialog in the page shows questions.
const next = computed(() => (hosts[0] && hosts[0] === element() ? questions[0] : undefined));

// Whether a press began while the question showed. The second click of a double-click on the control
// that asked lands on a button here, and nobody has read the question by then. `detail` counts the
// clicks, and it's 0 from a keyboard.
let pressed = false;

// One question closes before the next one opens. In between, the code that asked runs, and focus finds
// its place, so the next one gives it back to the right thing.
let changing = false;
async function showNext() {
  if (changing) {
    return;
  }
  if (open.value && question.value && question.value !== next.value) {
    changing = true;
    open.value = false;
    await dialogClosed(element());
    void keepFocus(question.value);
    changing = false;
  }
  if (next.value) {
    pressed = false;
    question.value = next.value;
    open.value = true;
    questionShown(next.value);
  }
}
watch(next, showNext);

function onMousedown(event: MouseEvent) {
  pressed ||= event.detail <= 1;
}
// The key that asked, `Enter` on a button or `Escape` in a form, goes on repeating here as long as it's held
// down. Each repeat would answer no, land back on what asked and ask again. This listens in the capture
// phase, since the Dialog answers `Escape` on the same element and leaves one that's prevented alone.
function onKeydown(event: KeyboardEvent) {
  if (event.repeat && (event.key === "Enter" || event.key === "Escape")) {
    event.preventDefault();
  }
}
function answer(event: MouseEvent, how: (question: Question) => void) {
  if (question.value && open.value && (event.detail <= 1 || pressed)) {
    how(question.value);
  }
}

// `closed` means the browser has already closed it, like after a second back gesture on Android.
function onClose(reason: DialogCloseReason) {
  if (question.value && open.value) {
    (reason === "closed" ? withdraw : decline)(question.value);
  }
}

let leave: (() => void) | undefined;
onMounted(() => {
  leave = addHost(element());
});
onBeforeUnmount(() => {
  const el = element();
  leave?.();
  if (open.value && question.value && !hosts.length) {
    const last = question.value;
    void dialogClosed(el).then(() => keepFocus(last));
  }
});
</script>

<template>
  <Dialog
    v-bind="$attrs"
    :id="id"
    ref="dialog"
    class="confirm-dialog"
    role="alertdialog"
    :size="size"
    :open="open"
    :title="content.title"
    :description="content.description"
    :data-destructive="content.destructive ? '' : undefined"
    @mousedown.capture="onMousedown"
    @keydown.capture="onKeydown"
    @close="onClose"
  >
    <template v-if="error" #default>
      <Alert data-slot="error" type="error" announce="assertive">{{ error }}</Alert>
    </template>
    <template #actions>
      <Button
        data-slot="cancel"
        data-autofocus
        variant="outline"
        :label="content.cancelLabel || cancelLabel"
        @click="answer($event, decline)"
      />
      <Button
        data-slot="confirm"
        :color="content.destructive ? 'error' : 'primary'"
        :label="content.confirmLabel"
        :loading="question?.busy"
        :loading-label="busyLabel"
        @click="answer($event, accept)"
      />
    </template>
  </Dialog>
</template>

<style scoped>
/* The Dialog, the Buttons and the Alert draw the rest, so their variables tune this one too. */
@layer theme, base, components, utilities;

@layer components {
  /* A long word in a label, like a file's name, wraps before the button gets wider than the panel. */
  .confirm-dialog :deep([data-slot="actions"] > .button) {
    max-width: 100%;
    overflow-wrap: anywhere;
  }
}
</style>
