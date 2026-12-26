"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { holes, lastHole } from "../holes";
import { createSpace, type Space } from "./space";

// three.js draws the picture. The heading and links here are real HTML, so
// the keyboard, screen readers and Google can use them too.
//
// data-view says what is going on:
//   loading → space (the 3D scene), or zooming in or out of a hole
//   flat: the browser can't do 3D, so show the plain heading and links
export default function SpaceTitle() {
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const space = useRef<Space>(null);

  // useLayoutEffect runs before the browser paints. When you come back from a
  // page, its color stays on screen until the zoom takes over: no white flash.
  useLayoutEffect(() => {
    const container = box.current!;
    const links = [...container.querySelectorAll("a")];
    const showLinks = () => {
      container.dataset.view = "space";
    };
    try {
      const inside = lastHole();
      space.current = createSpace(container, links, inside);
      if (inside < 0) {
        showLinks();
      } else {
        container.dataset.view = "zooming";
        space.current.zoomOut(showLinks);
      }
    } catch (error) {
      console.error(error);
      container.dataset.view = "flat";
    }
    return () => {
      space.current?.destroy();
      space.current = null;
    };
  }, []);

  function zoomInto(i: number, e: { preventDefault: () => void }) {
    if (!space.current) return; // no 3D: let the link work as normal
    e.preventDefault();
    if (box.current!.dataset.view === "zooming") return;
    box.current!.dataset.view = "zooming";
    space.current.zoomIn(i, () => router.push(holes[i].href));
  }

  return (
    <div
      ref={box}
      data-view="loading"
      className="group fixed inset-0 isolate flex flex-col items-center justify-center gap-6 overflow-hidden"
    >
      <h1 className="text-center text-6xl opacity-0 select-none group-data-[view=flat]:opacity-100 sm:text-9xl">
        I am Pearson
      </h1>
      <nav className="flex gap-6 opacity-0 transition-opacity duration-300 group-data-[view=flat]:opacity-100 group-data-[view=space]:opacity-100">
        {holes.map(({ label, href }, i) => (
          <Link
            key={href}
            href={href}
            onNavigate={(e) => zoomInto(i, e)}
            className="flex items-end justify-center outline-offset-8 group-data-[view=space]:absolute group-data-[view=zooming]:absolute hover:underline sm:text-xl"
          >
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
