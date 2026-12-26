"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { langs, words, type Lang } from "../i18n";

// Remember the choice for a year. proxy.ts reads it.
function remember(lang: Lang) {
  document.cookie = `lang=${lang}; path=/; max-age=31536000; samesite=lax`;
}

// The same page in every language. The one you are reading has a box around it.
export function Languages({ lang }: { lang: Lang }) {
  const pathname = usePathname();

  return (
    <nav aria-label={words[lang].languages} className="flex text-sm">
      {langs.map((it) => (
        <Link
          key={it}
          href={pathname.replace(`/${lang}`, `/${it}`)}
          onClick={() => remember(it)}
          lang={it}
          hrefLang={it}
          title={words[it].language}
          aria-label={words[it].language}
          aria-current={it === lang ? "true" : undefined}
          className="border border-transparent px-1.5 py-1 hover:underline aria-[current=true]:border-current"
        >
          {words[it].short}
        </Link>
      ))}
    </nav>
  );
}
