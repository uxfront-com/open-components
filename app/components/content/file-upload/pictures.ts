/** Small pictures for the examples' files, drawn here so that no example makes a request. */
const picture = (sky: string, land: string) =>
	`data:image/svg+xml,${encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" fill="${sky}"/><circle cx="35" cy="13" r="5" fill="#fff"/><path d="M0 36 16 20l10 10 8-7 14 13v12H0z" fill="${land}"/></svg>`,
	)}`;

export const beach = picture("#7dd3fc", "#fcd34d");
export const forest = picture("#a7f3d0", "#047857");
