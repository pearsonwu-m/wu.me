import { NextResponse, type NextRequest } from "next/server";
import { isLang, langs } from "./app/i18n";

// Runs before every page. An address with no language in it (/about) is sent to
// the one that suits the visitor best (/fr/about).
export function proxy(request: NextRequest) {
  const url = request.nextUrl;
  if (isLang(url.pathname.split("/")[1])) return;

  url.pathname = `/${bestLang(request)}${url.pathname === "/" ? "" : url.pathname}`;
  const response = NextResponse.redirect(url);
  // The answer depends on the visitor, so nobody may reuse it for someone else.
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

function bestLang(request: NextRequest) {
  // What they picked in the language switcher wins.
  const picked = request.cookies.get("lang")?.value;
  if (picked && isLang(picked)) return picked;

  // Otherwise ask the browser. It sends a list like "fr-CA,fr;q=0.9,en;q=0.8",
  // where q is how much they want it, and no q means 1.
  const wanted = (request.headers.get("accept-language") ?? "")
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { tag, q: q === undefined ? 1 : Number(q) };
    })
    .filter(({ q }) => q > 0)
    .sort((a, b) => b.q - a.q);

  for (const { tag } of wanted) {
    const match = langs.find((lang) => kind(lang) === kind(tag));
    if (match) return match;
  }
  return "en";
}

// The language and its script, without the country: es-MX → "es-Latn".
// maximize() fills in the script, so it knows Taiwan (zh-TW) writes "zh-Hant".
function kind(tag: string) {
  try {
    const { language, script } = new Intl.Locale(tag).maximize();
    return `${language}-${script}`;
  } catch {
    return null; // not a real language, like "*"
  }
}

// Skip Next's own files, and anything with a dot in it, like icon.png.
export const config = { matcher: "/((?!_next|.*\\.).*)" };
