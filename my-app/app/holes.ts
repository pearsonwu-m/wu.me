// The three holes you can fly through, and the page behind each one. That page
// uses the same color, with `text` on it. Which letter a hole is in depends on
// the language, so that part is in i18n.ts.
// The colors are Mondrian's red, yellow and blue.
export const holes = [
  { page: "about", color: "#dd0100", text: "#ffffff" },
  { page: "blogs", color: "#fac901", text: "#171717" },
  { page: "project", color: "#225095", text: "#ffffff" },
] as const;

export type Page = (typeof holes)[number]["page"];

// The last page you were on, so the home page knows which hole to come out of.
let lastPage: Page | null = null;

export function rememberPage(page: Page | null) {
  lastPage = page;
}

// The number of that hole, or -1 if you just arrived at the site.
export function lastHole() {
  return holes.findIndex((hole) => hole.page === lastPage);
}
