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
