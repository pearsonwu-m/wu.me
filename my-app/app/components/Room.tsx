"use client";

import Link from "next/link";
import { useEffect } from "react";
import { holes, rememberPage, type Page } from "../holes";
import { words, type Lang } from "../i18n";
import { Languages } from "./Languages";

// The page on the other side of a hole. It has the hole's color, so the zoom
// ends on exactly what you see here.
export function Room({
  page,
  lang,
  children,
}: {
  page: Page;
  lang: Lang;
  children: React.ReactNode;
}) {
  const { color, text } = holes.find((hole) => hole.page === page)!;

  // So that going back comes out of the right hole.
  useEffect(() => rememberPage(page), [page]);

  return (
    <main
      style={{ background: color, color: text }}
      className="min-h-dvh p-6 sm:p-10"
    >
      <div className="flex items-center justify-between">
        <Link href={`/${lang}`} className="hover:underline sm:text-xl">
          {words[lang].back}
        </Link>
        <Languages lang={lang} />
      </div>
      <div className="mt-24 max-w-2xl motion-safe:animate-arrive">
        <h1 className="text-6xl sm:text-9xl">{words[lang][page]}</h1>
        <div className="mt-8 text-lg sm:text-xl">{children}</div>
      </div>
    </main>
  );
}
