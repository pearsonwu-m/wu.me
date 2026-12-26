import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Page } from "./holes";
import { isLang, langs, words } from "./i18n";

type Params = Promise<{ lang: string }>;

// The language in the address. Anything we don't speak is a 404.
export async function langOf(params: Params) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return lang;
}

// The tab title, plus links that tell Google where the same page is in the
// other languages. Leave out `page` for the home page.
export async function describe(params: Params, page?: Page): Promise<Metadata> {
  const lang = await langOf(params);
  const { fullName } = words[lang];
  const path = page ? `/${page}` : "";

  return {
    metadataBase: new URL("https://pinsong.me"),
    title: page ? `${words[lang][page]} – ${fullName}` : fullName,
    alternates: {
      canonical: `/${lang}${path}`,
      languages: {
        ...Object.fromEntries(langs.map((it) => [it, `/${it}${path}`])),
        "x-default": path || "/", // the address that picks for you
      },
    },
  };
}
