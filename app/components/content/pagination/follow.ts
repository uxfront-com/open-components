/**
 * What a router does with a click on a Pagination of links: it leaves a click that opens another
 * tab to the browser, and otherwise goes to the address itself, with no page load. The examples
 * have nowhere to go, so they only show the page that was pressed.
 */
export function followPage(event: MouseEvent, go: (page: number) => void) {
	const link = (event.target as Element).closest<HTMLElement>("a[href]");
	const elsewhere =
		event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
	if (!link || elsewhere) {
		return;
	}
	event.preventDefault();
	go(Number(link.dataset.page));
}
