"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { holes, lastHole, rememberPage } from "../holes";
import { words, type Lang } from "../i18n";
import { Languages } from "./Languages";
import { createSpace, type Space } from "./space";

// three.js draws the picture. The heading and links here are real HTML, so
// the keyboard, screen readers and Google can use them too.
//
// data-view says what is going on:
//   loading → space (the 3D scene), or zooming in or out of a hole
//   flat: the browser can't do 3D, so show the plain heading and links
export default function SpaceTitle({ lang }: { lang: Lang }) {
  const { title } = words[lang];
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const space = useRef<Space>(null);

  // useLayoutEffect runs before the browser paints. When you come back from a
  // page, its color stays on screen until the zoom takes over: no white flash.
  useLayoutEffect(() => {
    const container = box.current!;
    const links = [...container.querySelectorAll<HTMLElement>("[data-door]")];
    const showLinks = () => {
      container.dataset.view = "space";
    };
    try {
      const inside = lastHole();
      space.current = createSpace(container, title, links, inside);
      if (inside < 0) {
        showLinks();
      } else {
        container.dataset.view = "zooming";
        space.current.zoomOut(() => {
          showLinks();
          // We are out. Switching language must not play this again.
          rememberPage(null);
        });
      }
    } catch (error) {
      console.error(error);
      container.dataset.view = "flat";
    }
    return () => {
      space.current?.destroy();
      space.current = null;
    };
  }, [title]);

  function zoomInto(i: number, e: { preventDefault: () => void }) {
    if (!space.current) return; // no 3D: let the link work as normal
    e.preventDefault();
    if (box.current!.dataset.view === "zooming") return;
    box.current!.dataset.view = "zooming";
    space.current.zoomIn(i, () => router.push(`/${lang}/${holes[i].page}`));
  }

  return (
    <div
      ref={box}
      data-view="loading"
      className="group fixed inset-0 isolate flex flex-col items-start justify-center gap-6 overflow-hidden px-6 sm:px-10"
    >
      <h1 className="text-6xl opacity-0 select-none group-data-[view=flat]:opacity-100 sm:text-9xl">
        {title.top.join("") + title.name}
      </h1>
      <nav className="flex gap-6 opacity-0 transition-opacity duration-300 group-data-[view=flat]:opacity-100 group-data-[view=space]:opacity-100">
        {holes.map(({ page }, i) => (
          <Link
            key={page}
            href={`/${lang}/${page}`}
            data-door
            onNavigate={(e) => zoomInto(i, e)}
            className="flex items-end justify-center whitespace-nowrap outline-offset-8 group-data-[view=space]:absolute group-data-[view=zooming]:absolute hover:underline text-[min(1rem,3.6vh)] sm:text-[min(1.25rem,3.6vh)]"
          >
            {words[lang][page]}
          </Link>
        ))}
      </nav>
      <div className="absolute top-6 right-6 opacity-0 transition-opacity duration-300 group-data-[view=flat]:opacity-100 group-data-[view=space]:opacity-100 sm:top-10 sm:right-10">
        <Languages lang={lang} />
      </div>
    </div>
  );
}
