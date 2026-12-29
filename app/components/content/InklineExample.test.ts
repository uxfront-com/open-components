import { render, screen } from "@testing-library/vue";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { h, nextTick, reactive, ref } from "vue";

import InklineExample from "./InklineExample.vue";

// Nuxt auto-imports these. The reader picked Vue, in light mode.
const colorMode = reactive({ value: "light" });
const framework = ref({ value: "vue", label: "Vue" });
beforeEach(() => {
	colorMode.value = "light";
	framework.value = { value: "vue", label: "Vue" };
	vi.stubGlobal("useFramework", () => ({ current: framework }));
	vi.stubGlobal("useColorMode", () => colorMode);
});
afterEach(() => vi.unstubAllGlobals());

// The page's markdown inside the example, as remark-mdc passes it: the nested
// `::framework-switcher` is the default slot.
const code = () => h("pre", { "data-testid": "code" }, "<Button>Solid</Button>");

// The message an embed at `origin` sends to report its height.
function reportHeight(frame: HTMLIFrameElement, origin: string, height: number) {
	window.dispatchEvent(
		new MessageEvent("message", {
			origin,
			source: frame.contentWindow,
			data: { type: "unframework:embed", kind: "resize", height },
		}),
	);
	return nextTick();
}

describe("InklineExample", () => {
	it("shows the example in a lazy frame named for what it shows and the framework it shows it in", async () => {
		render(InklineExample, {
			props: { example: "button/ButtonVariants", title: "Button variants" },
		});

		const frame = await screen.findByTitle("Button variants, in Vue");
		expect(frame).toHaveAttribute("loading", "lazy");
		const src = new URL(frame.getAttribute("src")!);
		expect(src.searchParams.get("target")).toBe("vue");
		expect(src.searchParams.get("theme")).toBe("light");
	});

	it("lets the example write to the clipboard, and gives it no other permission", async () => {
		render(InklineExample, {
			props: { example: "chat-message/ChatMessageActions", title: "Chat Message actions" },
		});

		const frame = await screen.findByTitle("Chat Message actions, in Vue");
		expect(frame).toHaveAttribute("allow", "clipboard-write");
	});

	it("shows the page's code under the frame", async () => {
		render(InklineExample, {
			props: { example: "button/ButtonVariants", title: "Button variants" },
			slots: { default: code },
		});

		const frame = await screen.findByTitle("Button variants, in Vue");
		const shown = screen.getByTestId("code");
		expect(frame.compareDocumentPosition(shown) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
	});

	it("sends the mode to a frame that became ready after the mode changed", async () => {
		render(InklineExample, {
			props: { example: "button/ButtonVariants", title: "Button variants" },
		});
		const frame = (await screen.findByTitle("Button variants, in Vue")) as HTMLIFrameElement;
		const post = vi.spyOn(frame.contentWindow!, "postMessage").mockImplementation(() => {});

		colorMode.value = "dark";
		await nextTick();
		expect(post).not.toHaveBeenCalled();

		await reportHeight(frame, "https://vue.preview.inkline.io", 240);
		expect(post).toHaveBeenCalledWith(
			{ type: "unframework:embed", kind: "theme", theme: "dark" },
			"https://vue.preview.inkline.io",
		);
	});

	it("loads and follows the new framework's own preview when the reader switches", async () => {
		render(InklineExample, {
			props: { example: "button/ButtonVariants", title: "Button variants" },
		});
		await screen.findByTitle("Button variants, in Vue");

		framework.value = { value: "react", label: "React" };
		const frame = (await screen.findByTitle("Button variants, in React")) as HTMLIFrameElement;
		expect(new URL(frame.src).origin).toBe("https://react.preview.inkline.io");
		const post = vi.spyOn(frame.contentWindow!, "postMessage").mockImplementation(() => {});

		// The mode changes before the new page is ready, so its first report asks for the mode.
		colorMode.value = "dark";
		await nextTick();
		await reportHeight(frame, "https://vue.preview.inkline.io", 999);
		expect(post).not.toHaveBeenCalled();

		await reportHeight(frame, "https://react.preview.inkline.io", 240);
		expect(post).toHaveBeenCalledWith(
			{ type: "unframework:embed", kind: "theme", theme: "dark" },
			"https://react.preview.inkline.io",
		);
	});
});
