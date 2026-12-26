// The letters in "Pearson" whose holes you can fly through, and where each
// one goes. The page on the other side uses the same color, with `text` on it.
// The colors are Mondrian's red, yellow and blue.
export const holes = [
  { letter: "P", label: "About", href: "/about", color: "#dd0100", text: "#ffffff" },
  { letter: "a", label: "Blogs", href: "/blogs", color: "#fac901", text: "#171717" },
  { letter: "o", label: "Contacts", href: "/contacts", color: "#225095", text: "#ffffff" },
];

// The last page you were on, so the home page knows which hole to come out of.
let lastPage = "";

export function rememberPage(href: string) {
  lastPage = href;
}

// The number of that hole, or -1 if you just arrived at the site.
export function lastHole() {
  return holes.findIndex((hole) => hole.href === lastPage);
}
