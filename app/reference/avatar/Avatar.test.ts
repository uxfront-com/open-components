import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Avatar from "./Avatar.vue";

const root = (container: Element) => container.querySelector<HTMLElement>(".avatar")!;
const photo = (container: Element) => container.querySelector("img")!;
const part = (container: Element, name: string) => container.querySelector(`[data-slot="${name}"]`);

// jsdom loads no images, so a test says what became of one.
function finished(naturalWidth: number) {
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(naturalWidth);
}

// The avatar hears about a photo that's taken away in a microtask, and renders in another.
const settled = () => new Promise<void>((resolve) => {
  setTimeout(resolve);
});

afterEach(() => vi.restoreAllMocks());

describe("Avatar", () => {
  it("avatar/one-name: is one image named by its alt, and its initials aren't read out", () => {
    const { container } = render(Avatar, { props: { src: "/ada.jpg", alt: "Ada Lovelace", initials: "AL" } });

    const avatar = screen.getByRole("img", { name: "Ada Lovelace" });
    expect(avatar).toBe(root(container));
    expect(avatar).not.toHaveAttribute("aria-hidden");
    // The photo has no name of its own, so nothing is said twice.
    expect(photo(container)).toHaveAttribute("alt", "");
    expect(avatar.querySelector("[role], [aria-label], [title]")).toBeNull();
  });

  it("avatar/hidden-by-default: is hidden with no alt and no status, or with a blank alt", () => {
    for (const alt of [undefined, "", "  "]) {
      const { container, unmount } = render(Avatar, { props: { src: "/ada.jpg", initials: "AL", alt } });

      expect(root(container)).toHaveAttribute("aria-hidden", "true");
      expect(root(container)).not.toHaveAttribute("role");
      expect(root(container)).not.toHaveAttribute("aria-label");
      expect(screen.queryByRole("img")).not.toBeInTheDocument();
      unmount();
    }
  });

  it.each([
    ["online", "Online"],
    ["away", "Away"],
    ["busy", "Busy"],
    ["offline", "Offline"],
  ] as const)("avatar/status-in-name: says %s in its name, with an alt and without one", (status, word) => {
    const { container, rerender } = render(Avatar, { props: { alt: "Ada Lovelace", initials: "AL", status } });

    expect(root(container)).toHaveAccessibleName(`Ada Lovelace, ${word}`);
    return rerender({ alt: undefined }).then(() => {
      expect(screen.getByRole("img", { name: word })).toBe(root(container));
    });
  });

  it("avatar/status-in-name: takes the status's word in another language", async () => {
    const { container, rerender } = render(Avatar, {
      props: { alt: "Ada Lovelace", status: "away", statusLabel: "Abwesend" },
    });

    expect(root(container)).toHaveAccessibleName("Ada Lovelace, Abwesend");
    // A label with no status names a dot that isn't there.
    await rerender({ status: undefined });
    expect(root(container)).toHaveAccessibleName("Ada Lovelace");
    // An empty label would leave the dot with no word.
    await rerender({ status: "away", statusLabel: "" });
    expect(root(container)).toHaveAccessibleName("Ada Lovelace, Away");
  });

  it("avatar/fallback-order: shows the photo over the initials, and the icon when there are none", async () => {
    const { container, rerender } = render(Avatar, { props: { src: "/ada.jpg", initials: "AL" } });

    // The photo comes after the initials, so it covers them.
    expect(part(container, "initials")!.nextElementSibling).toBe(photo(container));
    expect(part(container, "icon")).toBeNull();

    await rerender({ src: undefined });
    expect(container.querySelector("img")).toBeNull();
    expect(part(container, "initials")).toHaveTextContent("AL");

    await rerender({ initials: undefined });
    expect(part(container, "initials")).toBeNull();
    expect(part(container, "icon")!.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("avatar/fallback-order: takes an icon of your own, and prefers initials to it", async () => {
    const { container, rerender } = render(Avatar, { slots: { icon: () => h("svg", { class: "team" }) } });

    expect(part(container, "icon")!.innerHTML).toContain('class="team"');
    expect(container.querySelectorAll("svg")).toHaveLength(1);
    await rerender({ initials: "DS" });
    expect(container.querySelector("svg")).toBeNull();
  });

  it("avatar/no-broken-image: marks a photo that fails, and one that loads", async () => {
    const { container } = render(Avatar, { props: { src: "/ada.jpg", initials: "AL" } });

    expect(root(container)).not.toHaveAttribute("data-image");
    await fireEvent.error(photo(container));
    expect(root(container)).toHaveAttribute("data-image", "failed");
    expect(part(container, "initials")).toHaveTextContent("AL");
    // A new address can still load, so the photo stays in the page.
    await fireEvent.load(photo(container));
    expect(root(container)).toHaveAttribute("data-image", "loaded");
  });

  it("avatar/no-broken-image: marks a photo that failed before the script ran", async () => {
    finished(0);
    const { container } = render(Avatar, { props: { src: "/ada.jpg", initials: "AL" } });

    await nextTick();
    expect(root(container)).toHaveAttribute("data-image", "failed");
  });

  it("avatar/no-broken-image: marks a photo that loaded before the script ran", async () => {
    finished(80);
    const { container } = render(Avatar, { props: { src: "/ada.jpg", initials: "AL" } });

    await nextTick();
    expect(root(container)).toHaveAttribute("data-image", "loaded");
  });

  it("avatar/no-broken-image: ignores an image in the icon slot", async () => {
    const { container } = render(Avatar, { slots: { icon: () => h("img", { src: "/team.svg", alt: "" }) } });

    await fireEvent.error(photo(container));
    expect(root(container)).not.toHaveAttribute("data-image");
  });

  it("avatar/photo-removed: brings the initials back when src is taken away after it loaded", async () => {
    const { container, rerender } = render(Avatar, { props: { src: "/ada.jpg", initials: "AL" } });
    await fireEvent.load(photo(container));

    await rerender({ src: undefined });
    await settled();
    expect(root(container)).not.toHaveAttribute("data-image");
    expect(part(container, "initials")).toHaveTextContent("AL");

    await rerender({ src: "/ada-2.jpg" });
    await settled();
    expect(root(container)).not.toHaveAttribute("data-image");
    await fireEvent.load(photo(container));
    expect(root(container)).toHaveAttribute("data-image", "loaded");
  });

  it("avatar/photo-removed: brings the initials back when the image slot stops rendering its image", async () => {
    const shown = ref(true);
    const { container } = render(Avatar, {
      props: { initials: "AL" },
      slots: { image: () => (shown.value ? h("img", { src: "/ada.jpg", alt: "" }) : undefined) },
    });
    await fireEvent.load(photo(container));
    expect(root(container)).toHaveAttribute("data-image", "loaded");

    shown.value = false;
    await settled();
    expect(container.querySelector("img")).toBeNull();
    expect(root(container)).not.toHaveAttribute("data-image");
  });

  it("avatar/photo-removed: brings the initials back when your own image loses its address", async () => {
    const src = ref<string | undefined>("/ada.jpg");
    const { container } = render(Avatar, {
      props: { initials: "AL" },
      slots: { image: () => h("img", { src: src.value, alt: "" }) },
    });
    await fireEvent.load(photo(container));

    finished(80); // The browser still has the old photo when its address goes.
    src.value = undefined;
    await settled();
    expect(root(container)).toHaveAttribute("data-image", "failed");
  });

  it("avatar/initials-as-given: shows the initials as they are, and never guesses them", async () => {
    const { container, rerender } = render(Avatar, { props: { alt: "Ada Lovelace" } });
    expect(part(container, "initials")).toBeNull();

    for (const initials of ["ß", "de", "王芳", "+3"]) {
      await rerender({ initials });
      expect(part(container, "initials")!.textContent).toBe(initials);
    }
  });

  it("avatar/not-a-control: takes no focus, and a button around it is named by its alt", async () => {
    const user = userEvent.setup();
    const { unmount } = render(Avatar, { props: { alt: "Ada Lovelace", initials: "AL", status: "online" } });
    await user.tab();
    expect(document.body).toHaveFocus();
    unmount();

    render(() => h("button", { type: "button" }, h(Avatar, { alt: "Account, Ada Lovelace", initials: "AL" })));
    await user.tab();
    expect(screen.getByRole("button", { name: "Account, Ada Lovelace" })).toHaveFocus();
  });

  it("avatar/native-attributes: puts attributes, classes and listeners on the root", async () => {
    const onClick = vi.fn();
    const { container } = render(Avatar, {
      props: { initials: "AL" },
      attrs: { id: "ada", class: "brand", title: "Ada", lang: "en", onClick },
    });

    const avatar = container.firstElementChild!;
    expect(avatar).toHaveClass("avatar", "brand");
    expect(avatar).toHaveAttribute("id", "ada");
    expect(avatar).toHaveAttribute("title", "Ada");
    expect(avatar).toHaveAttribute("lang", "en");
    await userEvent.click(avatar);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("avatar/native-attributes: puts src, srcset, sizes and loading on the photo", () => {
    const { container } = render(Avatar, {
      props: { src: "/ada.jpg", srcset: "/ada-80.jpg 80w, /ada-160.jpg 160w", sizes: "2.5rem", loading: "lazy" },
    });

    expect(photo(container)).toHaveAttribute("src", "/ada.jpg");
    expect(photo(container)).toHaveAttribute("srcset", "/ada-80.jpg 80w, /ada-160.jpg 160w");
    expect(photo(container)).toHaveAttribute("sizes", "2.5rem");
    expect(photo(container)).toHaveAttribute("loading", "lazy");
  });

  it("avatar/own-image: takes an image of your own in the photo's place, and falls back the same way", async () => {
    const { container } = render(Avatar, {
      props: { src: "/unused.jpg", initials: "AL" },
      slots: { image: () => h("img", { srcset: "/ada-80.jpg 2x", alt: "", referrerpolicy: "no-referrer" }) },
    });

    expect(container.querySelectorAll("img")).toHaveLength(1);
    expect(photo(container).parentElement).toBe(root(container));
    expect(photo(container)).toHaveAttribute("referrerpolicy", "no-referrer");
    await fireEvent.error(photo(container));
    expect(root(container)).toHaveAttribute("data-image", "failed");
  });

  it("avatar/own-image: falls back when your own image failed before the script ran", async () => {
    finished(0);
    const { container } = render(Avatar, {
      props: { initials: "AL" },
      slots: { image: () => h("img", { srcset: "/ada-80.jpg 2x", alt: "" }) },
    });

    await nextTick();
    expect(root(container)).toHaveAttribute("data-image", "failed");
  });

  it("avatar/groupable: is one element with nothing around it", () => {
    const { container } = render(() => [h(Avatar, { initials: "AL" }), h(Avatar, { initials: "GH", status: "busy" })]);

    expect([...container.children].map((child) => child.className)).toEqual(["avatar", "avatar"]);
  });

  it("avatar/deterministic-dom: renders the same markup from the same props, on the server too", async () => {
    const props = { src: "/ada.jpg", alt: "Ada Lovelace", initials: "AL", status: "away" } as const;
    const { container } = render(Avatar, { props });
    const first = container.innerHTML;
    const second = render(Avatar, { props }).container.innerHTML;

    expect(second).toBe(first);
    // Vue's comments aren't part of the markup.
    const parse = (html: string) => {
      const template = document.createElement("template");
      template.innerHTML = html.replaceAll(/<!--[^]*?-->/g, "");
      return template.content;
    };
    const server = parse(await renderToString(createSSRApp(() => h(Avatar, props))));
    expect(server.isEqualNode(parse(first))).toBe(true);
    // Its parts, in their order, and only the ones it was given.
    const parts = [...root(container).children].map((child) => child.getAttribute("data-slot"));
    expect(parts).toEqual(["initials", "image", "status"]);
    const bare = render(Avatar).container;
    expect([...root(bare).children].map((child) => child.getAttribute("data-slot"))).toEqual(["icon"]);
  });

  it("avatar/data-attributes: marks its parts, its status and its look on the root", async () => {
    const { container, rerender } = render(Avatar, { props: { initials: "AL" } });

    const look = { "data-color": "neutral", "data-variant": "soft", "data-shape": "circle", "data-size": "md" };
    for (const [attribute, value] of Object.entries(look)) {
      expect(root(container)).toHaveAttribute(attribute, value);
    }
    expect(root(container)).not.toHaveAttribute("data-status");
    expect(root(container)).not.toHaveAttribute("data-image");
    expect(part(container, "status")).toBeNull();

    await rerender({ status: "busy", src: "/ada.jpg", size: "xl", shape: "square" });
    expect(root(container)).toHaveAttribute("data-status", "busy");
    expect(root(container)).toHaveAttribute("data-size", "xl");
    expect(root(container)).toHaveAttribute("data-shape", "square");
    expect(part(container, "status")!.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(part(container, "image")).toBe(photo(container));
  });
});
