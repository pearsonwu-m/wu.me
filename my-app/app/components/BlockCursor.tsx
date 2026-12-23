"use client";

import { useEffect, useRef } from "react";

// Things you can click. Over these, the block turns into a chevron.
const CLICKABLE = 'a, button, [role="button"], label, summary';

export default function BlockCursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = ref.current;
    // Phones and tablets have no mouse to follow.
    if (!cursor || !window.matchMedia("(pointer: fine)").matches) return;

    // globals.css hides the normal pointer while this class is on the page.
    document.documentElement.classList.add("block-cursor-active");

    function move(e: PointerEvent) {
      const overLink =
        e.target instanceof Element && e.target.closest(CLICKABLE) !== null;
      cursor!.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
      cursor!.dataset.shape = overLink ? "chevron" : "block";
    }

    function hide() {
      cursor!.dataset.shape = "hidden";
    }

    window.addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);

    return () => {
      document.documentElement.classList.remove("block-cursor-active");
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
    };
  }, []);

  return (
    // White + mix-blend-difference inverts whatever is underneath, so the
    // pointer is dark on the page and light on the card and highlights.
    <div
      ref={ref}
      data-shape="hidden"
      aria-hidden="true"
      className="group pointer-events-none fixed top-0 left-0 z-50 text-white mix-blend-difference"
    >
      <span className="hidden h-5 w-2.5 bg-current group-data-[shape=block]:block" />
      <svg
        width="11"
        height="16"
        viewBox="0 0 11 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="hidden animate-cursor-blink group-data-[shape=chevron]:block"
      >
        <path d="M2.5 2 L8.5 8 L2.5 14" />
      </svg>
    </div>
  );
}
