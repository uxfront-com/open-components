import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCommentVNode, createSSRApp, h, nextTick, reactive, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Avatar from "../avatar/Avatar.vue";
import { prepareAnnouncer } from "../button/announce";
import Button from "../button/Button.vue";
import ChatMessage from "./ChatMessage.vue";
import type { ChatMessageProps, ChatMessageStatus } from "./ChatMessage.vue";

const CHUNKS = 200;
const STATUSES = { waiting: "Waiting for a reply", streaming: "Replying", stopped: "Stopped", failed: "Failed" } as const;

const FULL = {
  props: { author: "Ada", time: "10:42", datetime: "2026-12-29T10:42", edited: true, status: "failed" } satisfies ChatMessageProps,
  slots: {
    avatar: () => h(Avatar, { initials: "A" }),
    default: () => h("p", "On my way"),
    actions: () => h(Button, { "aria-label": "Copy Ada's message from 10:42" }, () => "Copy"),
  },
};

// The page shares one live region, so each test starts without it, and with the clock in its hands.
beforeEach(() => {
  document.querySelectorAll('[role="status"]').forEach((el) => el.remove());
  vi.useFakeTimers({ shouldAdvanceTime: true });
  // The clock starts at 0, where every region looks new. A page has been open for a while.
  vi.advanceTimersByTime(10_000);
});

afterEach(() => {
  vi.useRealTimers();
});

// What screen readers hear, once the region has been there long enough.
function heard() {
  vi.advanceTimersByTime(100);
  return [...document.querySelectorAll('[role="status"] > *')].map((node) => node.textContent);
}

const root = (container: Element) => container.querySelector<HTMLElement>(".chat-message")!;
const part = (container: Element, slot: string) => container.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
const slots = (container: Element) =>
  // The parts inside an Avatar and a Button are their own business.
  [...root(container).querySelectorAll("[data-slot]:not(.avatar *, .button *)")].map((el) => el.getAttribute("data-slot"));
// Leaves out what Vue adds for itself: its comments and its scoping attributes.
const own = (html: string) => html.replaceAll(/<!--.*?-->| data-v-[\w-]+=""/g, "");

/** A reply that streams: a finished paragraph, then one that grows. */
function stream(props: Partial<ChatMessageProps> = {}) {
  const reply = reactive({ status: "waiting" as ChatMessageStatus, words: "" });
  const view = render({
    render: () =>
      h(
        ChatMessage,
        { author: "Claude", status: reply.status, announce: "status", ...props },
        { default: () => [h("p", "A finished paragraph."), h("p", reply.words)] },
      ),
  });
  const to = async (status: ChatMessageStatus) => {
    reply.status = status;
    await nextTick();
  };
  const chunks = async (count = CHUNKS) => {
    for (let n = 0; n < count; n += 1) {
      reply.status = "streaming";
      reply.words += "word ";
      await nextTick();
    }
  };
  return { ...view, reply, to, chunks };
}

describe("ChatMessage", () => {
  describe("chat-message/not-side-alone", () => {
    it("names the author on either side, in text that isn't clipped", () => {
      const { container } = render({
        render: () => [h(ChatMessage, { author: "Ada" }), h(ChatMessage, { author: "You", side: "end" })],
      });
      expect(screen.getAllByRole("heading").map((el) => el.textContent)).toEqual(["Ada", "You"]);
      expect(container.querySelector("[data-continued]")).toBeNull();
    });
  });

  describe("chat-message/author-always", () => {
    it("has its author as text, whatever its side, its status or its place in a run", () => {
      for (const props of [{}, { side: "end" }, { continued: true }, { status: "waiting" }] satisfies Array<Partial<ChatMessageProps>>) {
        const { container, unmount } = render(ChatMessage, { props: { author: "You", ...props } });
        expect(part(container, "author")).toHaveTextContent("You");
        unmount();
      }
    });

    it("warns in development about an empty author, and only then", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      render(ChatMessage, { props: { author: "Ada" } });
      expect(warn).not.toHaveBeenCalled();
      render(ChatMessage, { props: { author: " " } });
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("[ChatMessage] has no author"), expect.anything());
      warn.mockRestore();
    });
  });

  describe("chat-message/continued", () => {
    it("keeps the author's heading and the message's name for screen readers", () => {
      const { container } = render(ChatMessage, { props: { author: "Ada", time: "10:42", continued: true } });
      expect(root(container)).toHaveAttribute("data-continued", "");
      expect(screen.getByRole("heading", { name: "Ada" })).toBeInTheDocument();
      expect(screen.getByRole("article", { name: "Ada 10:42" })).toBeInTheDocument();
    });
  });

  describe("chat-message/time", () => {
    it("shows the page's own words, with the time for machines beside them", () => {
      const { container } = render(ChatMessage, { props: { author: "Ada", time: "10:42 Uhr", datetime: "2026-12-29T10:42" } });
      const time = part(container, "time")!;
      expect(time.tagName).toBe("TIME");
      expect(time).toHaveTextContent("10:42 Uhr");
      expect(time).toHaveAttribute("datetime", "2026-12-29T10:42");
    });
  });

  describe("chat-message/announced-once", () => {
    it("says that a reply is on its way, and that it's finished, once each", async () => {
      const { to, chunks } = stream();
      expect(heard()).toEqual(["Claude: Waiting for a reply"]);
      await chunks(3);
      await to("done");
      expect(heard()).toEqual(["Claude: Waiting for a reply", "Claude: Finished replying"]);
    });

    it("says that it's replying when it never waited", async () => {
      render(ChatMessage, { props: { author: "Claude", status: "streaming", announce: "status" } });
      expect(heard()).toEqual(["Claude: Replying"]);
    });

    it("says that it's replying again when a failed reply goes on without waiting", async () => {
      const { to } = stream();
      await to("failed");
      await to("streaming");
      expect(heard()).toEqual(["Claude: Waiting for a reply", "Claude: Failed", "Claude: Replying"]);
    });

    it("waits for a region that something else has just added, or NVDA and JAWS miss it", () => {
      prepareAnnouncer();
      render(ChatMessage, { props: { author: "Claude", status: "waiting", announce: "status" } });
      expect(document.querySelectorAll('[role="status"] > *')).toHaveLength(0);
      expect(heard()).toEqual(["Claude: Waiting for a reply"]);
    });

    it("reads the whole message out with `message`, the last chunk included", async () => {
      const { reply, chunks } = stream({ announce: "message" });
      await chunks(2);
      // The last words and the end arrive together, as they often do.
      reply.words += "end";
      reply.status = "done";
      await nextTick();
      expect(heard()).toEqual(["Claude: Waiting for a reply", "Claude: A finished paragraph. word word end."]);
    });

    it("reads a message that arrives whole", () => {
      render(ChatMessage, { props: { author: "Ada", announce: "message" }, slots: { default: () => "On my way" } });
      expect(heard()).toEqual(["Ada: On my way."]);
    });

    it("says that it's finished when there are no words to read", () => {
      render(ChatMessage, { props: { author: "Ada", announce: "message" } });
      expect(heard()).toEqual(["Ada: Finished replying"]);
    });

    it("speaks politely, through the page's one region", () => {
      const { container } = render(ChatMessage, { props: { author: "Ada", announce: "message" } });
      heard();
      expect(document.querySelectorAll('[role="status"]')).toHaveLength(1);
      expect(container.querySelector('[role="alert"], [aria-live="assertive"]')).toBeNull();
    });
  });

  describe("chat-message/no-chunks", () => {
    it.each(["status", "message"] as const)("says two things about a reply of 200 chunks, with announce %s", async (announce) => {
      const said: Array<string | null> = [];
      const observer = new MutationObserver((records) =>
        records.forEach((record) => record.addedNodes.forEach((node) => said.push(node.textContent))),
      );
      const { container, to, chunks } = stream({ announce });
      heard();
      observer.observe(document.querySelector('[role="status"]')!, { childList: true, characterData: true, subtree: true });
      await chunks();
      await to("done");
      heard();
      observer.disconnect();
      expect(part(container, "content")!.textContent).toHaveLength("A finished paragraph.".length + CHUNKS * "word ".length);
      expect(said).toHaveLength(1);
    });

    it("has no live region in it or on it", async () => {
      const { container, chunks } = stream();
      await chunks(1);
      expect(container.querySelector('[aria-live], [aria-busy], [role="status"], [role="log"], [role="alert"]')).toBeNull();
    });
  });

  describe("chat-message/history-quiet", () => {
    it("says nothing without `announce`, whatever becomes of it", async () => {
      const { to, chunks } = stream({ announce: undefined });
      await chunks(1);
      for (const status of ["done", "waiting", "failed", "waiting", "stopped"] as const) {
        await to(status);
      }
      expect(heard()).toEqual([]);
    });
  });

  describe("chat-message/no-focus-move", () => {
    it("leaves focus in the text box as it arrives, grows and ends", async () => {
      render({ render: () => h("textarea", { "aria-label": "Message" }) });
      screen.getByRole("textbox").focus();
      const { to, chunks } = stream();
      expect(screen.getByRole("textbox")).toHaveFocus();
      await chunks(5);
      await to("done");
      heard();
      expect(screen.getByRole("textbox")).toHaveFocus();
    });

    it("takes focus from a script, and `Tab` skips it", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(ChatMessage, FULL);
      await user.tab();
      expect(screen.getByRole("button")).toHaveFocus();
      screen.getByRole("article").focus();
      expect(screen.getByRole("article")).toHaveFocus();
    });
  });

  describe("chat-message/status-in-words", () => {
    it("shows a word for each status, and none once it's done", async () => {
      const { container, to } = stream();
      for (const [status, word] of Object.entries(STATUSES)) {
        await to(status as ChatMessageStatus);
        expect(part(container, "status")).toHaveTextContent(word);
        expect(root(container)).toHaveAttribute("data-status", status);
      }
      await to("done");
      expect(part(container, "status")).toBeNull();
    });

    it("has no content while it waits", async () => {
      const { container, to } = stream();
      expect(part(container, "content")).toBeNull();
      await to("streaming");
      expect(part(container, "content")).toBeInTheDocument();
    });
  });

  describe("chat-message/status-announced", () => {
    it("says stopped, failed and a second try, once each", async () => {
      const { to, chunks } = stream();
      await chunks(1);
      await to("failed");
      await to("waiting");
      await chunks(1);
      await to("stopped");
      expect(heard()).toEqual([
        "Claude: Waiting for a reply",
        "Claude: Failed",
        "Claude: Waiting for a reply",
        "Claude: Stopped",
      ]);
    });

    it("never reads out the words of a reply that failed or stopped", async () => {
      const { to, chunks } = stream({ announce: "message" });
      await chunks(1);
      await to("failed");
      expect(heard().at(-1)).toBe("Claude: Failed");
    });
  });

  describe("chat-message/edited", () => {
    it("says that it was edited, in words", () => {
      const { container } = render(ChatMessage, { props: { author: "Ada", edited: true } });
      expect(part(container, "edited")).toHaveTextContent("Edited");
    });
  });

  // Copying, trying again and moving focus are the page's part, so these press the buttons of a
  // small page that does all three.
  describe("the page around it", () => {
    const copied = vi.fn();
    const MESSAGES = [
      { id: 1, author: "Ada", time: "10:41" },
      { id: 2, author: "Ada", time: "10:42" },
      { id: 3, author: "You", time: "10:43" },
    ];
    const ChatPage = {
      setup() {
        const status = ref<ChatMessageStatus>("failed");
        const reply = ref<{ $el: HTMLElement }>();
        async function retry() {
          status.value = "waiting";
          await nextTick();
          reply.value?.$el.focus();
        }
        const copy = (author: string, time: string, id: number) =>
          h(Button, { "aria-label": `Copy ${author}'s message from ${time}`, onClick: () => copied(id) }, () => "Copy");
        return () => [
          ...MESSAGES.map(({ id, author, time }) =>
            h(ChatMessage, { key: id, author, time }, { default: () => "Hello", actions: () => copy(author, time, id) }),
          ),
          h(
            ChatMessage,
            { ref: reply, author: "Claude", status: status.value, announce: "status" },
            status.value === "failed" ? { actions: () => h(Button, { onClick: retry }, () => "Try again") } : {},
          ),
        ];
      },
    };
    const setup = () => {
      copied.mockClear();
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(ChatPage);
      return user;
    };

    it("chat-message/actions-keyboard: reaches each action with Tab, and uses it with Enter and Space", async () => {
      const user = setup();
      await user.keyboard("{Tab}{Enter}{Tab} {Tab}{Enter}");
      expect(copied.mock.calls.flat()).toEqual([1, 2, 3]);
    });

    it("chat-message/action-names: names each copy button after its message", () => {
      setup();
      const names = screen.getAllByRole("button", { name: /^Copy/ }).map((el) => el.getAttribute("aria-label"));
      expect(new Set(names).size).toBe(MESSAGES.length);
    });

    it("chat-message/retry-focus: moves focus to the message once Try again goes", async () => {
      const user = setup();
      screen.getByRole("button", { name: "Try again" }).focus();
      await user.keyboard("{Enter}");
      expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
      expect(screen.getByRole("article", { name: "Claude" })).toHaveFocus();
    });
  });

  describe("chat-message/no-script", () => {
    it.each([...Object.keys(STATUSES), "done"] as Array<ChatMessageStatus>)(
      "has its author, its content and its status in the server's markup when it's %s",
      async (status) => {
        const page = document.createElement("div");
        page.innerHTML = await renderToString(
          createSSRApp({ render: () => h(ChatMessage, { author: "Claude", status, announce: "status" }, { default: () => "Half" }) }),
        );
        expect(part(page, "author")).toHaveTextContent("Claude");
        expect(part(page, "content")?.textContent).toBe(status === "waiting" ? undefined : "Half");
        expect(part(page, "status")?.textContent).toBe(status === "done" ? undefined : STATUSES[status]);
      },
    );
  });

  describe("chat-message/labels", () => {
    it("takes every word it adds from `labels`, on screen and in what it says", async () => {
      const labels = {
        waiting: "Wartet auf eine Antwort",
        streaming: "Antwortet",
        done: "Antwort fertig",
        stopped: "Angehalten",
        failed: "Der Server antwortet nicht",
        edited: "Bearbeitet",
      };
      const { container, to } = stream({ labels, edited: true });
      expect(part(container, "edited")).toHaveTextContent("Bearbeitet");
      for (const status of ["waiting", "streaming", "stopped", "failed"] as const) {
        await to(status);
        expect(part(container, "status")).toHaveTextContent(labels[status]);
      }
      await to("done");
      expect(heard()).toEqual([
        "Claude: Wartet auf eine Antwort",
        "Claude: Angehalten",
        "Claude: Der Server antwortet nicht",
        "Claude: Antwort fertig",
      ]);
    });
  });

  describe("chat-message/root-element", () => {
    it("puts classes, attributes, listeners and refs on the message", () => {
      const onClick = vi.fn();
      const message = ref<{ $el: HTMLElement }>();
      const { container } = render({
        render: () => h(ChatMessage, { ref: message, id: "m1", class: "mine", "data-kind": "question", author: "Ada", onClick }),
      });
      expect(root(container)).toHaveAttribute("id", "m1");
      expect(root(container)).toHaveAttribute("data-kind", "question");
      expect(root(container)).toHaveClass("chat-message", "mine");
      expect(message.value?.$el).toBe(root(container));
      root(container).click();
      expect(onClick).toHaveBeenCalledTimes(1);
    });
  });

  describe("chat-message/stable-content", () => {
    it("keeps focus, and text selected above a reply and in its finished paragraphs, through 200 chunks", async () => {
      render(ChatMessage, {
        props: { author: "Ada" },
        slots: { default: () => h("p", "An earlier answer"), actions: () => h(Button, null, () => "Copy") },
      });
      const { chunks } = stream();
      await chunks(1);
      screen.getByRole("button", { name: "Copy" }).focus();

      for (const words of ["An earlier answer", "A finished paragraph."]) {
        // Inside the words, as a mouse does. Selecting the whole element would hide a lost one.
        const text = screen.getByText(words).firstChild!;
        getSelection()!.setBaseAndExtent(text, 2, text, 9);
        const selected = getSelection()!.toString();
        await chunks();
        expect(selected).toHaveLength(7);
        expect(getSelection()!.toString()).toBe(selected);
        expect(getSelection()!.anchorNode).toBe(text);
        expect(text.isConnected).toBe(true);
      }
      expect(screen.getByRole("button", { name: "Copy" })).toHaveFocus();
    });
  });

  describe("chat-message/article", () => {
    it("is an article", () => {
      const { container } = render(ChatMessage, { props: { author: "Ada" } });
      expect(root(container).tagName).toBe("ARTICLE");
      expect(root(container)).not.toHaveAttribute("role");
    });
  });

  describe("chat-message/named", () => {
    it("is named by its author, then by its time when it has one", () => {
      render({ render: () => [h(ChatMessage, { author: "Ada" }), h(ChatMessage, { author: "You", time: "10:43" })] });
      expect(screen.getByRole("article", { name: "Ada" })).toBeInTheDocument();
      expect(screen.getByRole("article", { name: "You 10:43" })).toBeInTheDocument();
    });
  });

  describe("chat-message/heading", () => {
    it("has its author in a heading, at level 3 or the one it's given", () => {
      render(ChatMessage, { props: { author: "Default" } });
      expect(screen.getByRole("heading", { name: "Default", level: 3 })).toBeInTheDocument();
      for (const headingLevel of [2, 3, 4, 5, 6] as const) {
        render(ChatMessage, { props: { author: `Level ${headingLevel}`, headingLevel } });
        expect(screen.getByRole("heading", { name: `Level ${headingLevel}`, level: headingLevel })).toBeInTheDocument();
      }
    });
  });

  describe("chat-message/avatar-decorative", () => {
    it("hides the avatar from assistive technologies, even one with a name", () => {
      render(ChatMessage, { props: { author: "Ada" }, slots: { avatar: () => h(Avatar, { alt: "Ada", initials: "A" }) } });
      expect(screen.queryByRole("img")).not.toBeInTheDocument();
      expect(screen.getByRole("img", { hidden: true }).parentElement).toHaveAttribute("aria-hidden", "true");
    });
  });

  describe("chat-message/reading-order", () => {
    it.each(["start", "end"] as const)("has its parts in the same order on the %s side", (side) => {
      const { container } = render(ChatMessage, { props: { ...FULL.props, side }, slots: FULL.slots });
      expect(slots(container)).toEqual([
        "avatar", "body", "header", "author", "time", "edited", "content", "status", "actions",
      ]);
    });
  });

  describe("chat-message/language", () => {
    it("puts the language and the direction on the content alone, `auto` by default", () => {
      const hebrew = render(ChatMessage, { props: { author: "Noa", lang: "he" }, slots: { default: () => "מה שלומך?" } });
      expect(part(hebrew.container, "content")).toHaveAttribute("lang", "he");
      expect(part(hebrew.container, "content")).toHaveAttribute("dir", "auto");
      expect(root(hebrew.container)).not.toHaveAttribute("lang");
      expect(root(hebrew.container)).not.toHaveAttribute("dir");
      expect(hebrew.container.querySelectorAll("[lang]")).toHaveLength(1);

      const english = render(ChatMessage, { props: { author: "נועה", lang: "en", dir: "ltr" }, slots: { default: () => "Hello" } });
      expect(part(english.container, "content")).toHaveAttribute("dir", "ltr");
    });
  });

  describe("chat-message/folded-quiet", () => {
    const say = (content: () => unknown) => {
      render(ChatMessage, { props: { author: "Claude", announce: "message" }, slots: { default: content } });
      return heard();
    };

    it("leaves out what's folded in a closed <details>, and reads an open one", () => {
      const reasoning = (open: boolean) => [
        h("details", { open }, [h("summary", "Reasoning"), "Loose steps", h("p", "Secret steps")]),
        h("p", "Yes."),
      ];
      expect(say(() => reasoning(false))).toEqual(["Claude: Reasoning. Yes."]);
      expect(say(() => reasoning(true)).at(-1)).toBe("Claude: Reasoning. Loose steps. Secret steps. Yes.");
    });

    it("reads each block as a sentence, and leaves out what screen readers don't read", () => {
      const content = () => [
        h("p", ["See ", h("strong", "the plan")]),
        h("ul", [h("li", "First"), h("li", ["Or", h("br"), "second   one?"])]),
        h("span", { "aria-hidden": "true" }, "→"),
        h("p", { style: "display: none" }, "Hidden"),
        h("p", { style: "visibility: hidden" }, "Invisible"),
        h("img", { alt: "A chart" }),
      ];
      expect(say(content)).toEqual(["Claude: See the plan. First. Or. second one? A chart."]);
    });
  });

  describe("chat-message/optional-parts", () => {
    it("only renders the parts it's given", () => {
      const bare = render(ChatMessage, { props: { author: "Ada" } });
      expect(slots(bare.container)).toEqual(["body", "header", "author"]);

      const text = render(ChatMessage, { props: { author: "Ada" }, slots: { default: () => "Hi" } });
      expect(slots(text.container)).toEqual(["body", "header", "author", "content"]);
      expect(root(text.container)).not.toHaveAttribute("data-continued");
    });

    // What a template leaves for `{{ text }}` with no text yet, like the space before the next tag.
    it.each<[string, () => unknown]>([
      ["nothing", () => []],
      ["a space", () => " "],
      ["a paragraph with a condition that's false", () => h("p", [false])],
      ["a comment", () => createCommentVNode("v-if")],
      ["a paragraph with no words", () => [h("p", " "), " "]],
      ["a list of them", () => [[h("p"), h("p", [""])]]],
    ])("has no bubble around %s", (_, content) => {
      const { container } = render(ChatMessage, {
        props: { author: "Claude", status: "failed" },
        slots: { default: content },
      });
      expect(slots(container)).toEqual(["body", "header", "author", "status"]);
    });

    it.each<[string, () => unknown]>([
      ["a picture", () => h("img", { alt: "", src: "/sales.png" })],
      ["a paragraph with a picture", () => h("p", [h("img", { alt: "", src: "/sales.png" })])],
      ["a paragraph set as HTML", () => h("p", { innerHTML: "Hi" })],
      ["a paragraph set as text", () => h("p", { textContent: "Hi" })],
      ["a number", () => h("p", [0])],
    ])("keeps the bubble around %s", (_, content) => {
      const { container } = render(ChatMessage, { props: { author: "Claude" }, slots: { default: content } });
      expect(part(container, "content")).toBeInTheDocument();
    });
  });

  describe("chat-message/deterministic-dom", () => {
    it("renders the same markup every time, on the server too", async () => {
      const view = () => h(ChatMessage, FULL.props, FULL.slots);
      const first = render({ render: view }).container;
      const second = render({ render: view }).container;
      expect(own(second.innerHTML)).toBe(own(first.innerHTML));

      const server = document.createElement("div");
      server.innerHTML = await renderToString(createSSRApp({ render: view }));
      expect(own(server.innerHTML)).toBe(own(first.innerHTML));
    });

    it("gives each message on a page IDs of its own", () => {
      const { container } = render({ render: () => [h(ChatMessage, FULL.props), h(ChatMessage, FULL.props)] });
      const ids = [...container.querySelectorAll("[id]")].map((el) => el.id);
      expect(ids).toHaveLength(4);
      expect(new Set(ids).size).toBe(4);
    });
  });

  describe("chat-message/data-attributes", () => {
    it("mirrors its status, side and size, with their defaults", () => {
      const { container } = render(ChatMessage, { props: { author: "Ada" } });
      expect({ ...root(container).dataset }).toMatchObject({ status: "done", side: "start", size: "md" });

      const other = render(ChatMessage, { props: { author: "You", status: "stopped", side: "end", size: "lg", continued: true } });
      expect({ ...root(other.container).dataset }).toMatchObject({ status: "stopped", side: "end", size: "lg", continued: "" });
      expect(within(root(other.container)).getByRole("heading")).toBeInTheDocument();
    });
  });
});
