/** Where a message stands. */
export type ChatMessageStatus = "waiting" | "streaming" | "done" | "stopped" | "failed";

/** The words the message adds, in your language. */
export interface ChatMessageLabels {
  /** Before the first words arrive, "Waiting for a reply" by default. */
  waiting?: string;
  /** While they arrive, "Replying" by default. */
  streaming?: string;
  /** Said once they're all there, and never shown, "Finished replying" by default. */
  done?: string;
  /** Someone stopped it, "Stopped" by default. */
  stopped?: string;
  /** It didn't work, "Failed" by default. Say what went wrong, like "Couldn't reach the server". */
  failed?: string;
  /** Its author changed it, "Edited" by default. */
  edited?: string;
}

const LABELS: Record<ChatMessageStatus, string> = {
  waiting: "Waiting for a reply",
  streaming: "Replying",
  done: "Finished replying",
  stopped: "Stopped",
  failed: "Failed",
};

/** The word for where a message stands. */
export function statusLabel(status: ChatMessageStatus, labels?: ChatMessageLabels): string {
  return labels?.[status] ?? LABELS[status];
}

export interface Announcement {
  author: string;
  status: ChatMessageStatus;
  /** Where the message stood before, or nothing when it has just appeared. */
  previous?: ChatMessageStatus;
  /** `message` reads a finished one out, and `status` says that it's finished. */
  announce: "message" | "status";
  labels?: ChatMessageLabels;
  /** The element that holds the words, once there are any. */
  content?: HTMLElement | null;
}

/**
 * What a message says as it reaches a status, or an empty string. It says that a reply is on its
 * way once, whether it waits or streams first, then how it ended. What arrives in between is silent.
 */
export function announcement({ author, status, previous, announce, labels, content }: Announcement): string {
  if (status === "streaming" && previous === "waiting") {
    return "";
  }
  const words = status === "done" && announce === "message" && content ? sentences(content) : "";
  return `${author}: ${words || statusLabel(status, labels)}`;
}

const INLINE = /^(inline|contents|ruby)/;
// A sentence's end, in the scripts that mark one, with any quote or bracket that closes after it.
const SENTENCE_END = /[.!?:…。！？：؟।]["'”’»)\]]*$/;

// Asked of each text's own parent, since something visible can be inside something that isn't.
const isVisible = (element: Element) => getComputedStyle(element).visibility === "visible";

// What's folded away is there for people who open it. A closed `<details>` keeps its content's
// `display`, so its style can't tell.
const isFolded = (element: Element) =>
  element.tagName !== "SUMMARY" && element.parentElement?.matches("details:not([open])");

/**
 * The words as someone would read them out, the same way the Alert and the Empty State do it.
 * `textContent` alone joins one block to the next, like "On my wayBack at five", so each one ends
 * as a sentence. It leaves out whatever screen readers don't read, and whatever is folded away.
 */
function sentences(root: HTMLElement): string {
  const lines: Array<string> = [];
  let line = "";
  const endLine = () => {
    lines.push(line);
    line = "";
  };
  const read = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE && node.parentElement && isVisible(node.parentElement)) {
      // Text straight inside a closed `<details>` is folded too.
      line += node.parentElement.matches("details:not([open])") ? "" : node.textContent;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return;
    }
    const element = node as HTMLElement;
    const { display } = getComputedStyle(element);
    if (display === "none" || element.getAttribute("aria-hidden") === "true" || isFolded(element)) {
      return;
    }
    const block = !INLINE.test(display) || element.tagName === "BR";
    if (block) {
      endLine();
    }
    if (element.tagName === "IMG" && isVisible(element)) {
      line += element.getAttribute("alt") ?? "";
    }
    element.childNodes.forEach(read);
    if (block) {
      endLine();
    }
  };
  root.childNodes.forEach(read);
  endLine();
  return lines
    .flatMap((words) => {
      const text = words.replaceAll(/\s+/g, " ").trim();
      return text && !SENTENCE_END.test(text) ? `${text}.` : text || [];
    })
    .join(" ");
}
