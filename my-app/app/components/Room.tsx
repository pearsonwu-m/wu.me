"use client";

import Link from "next/link";
import { useEffect } from "react";
import { holes, rememberPage } from "../holes";

// The page on the other side of a hole. It has the hole's color, so the zoom
// ends on exactly what you see here.
export function Room({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const { label, color, text } = holes.find((hole) => hole.href === href)!;

  // So that going back comes out of the right hole.
  useEffect(() => rememberPage(href), [href]);

  return (
    <main
      style={{ background: color, color: text }}
      className="min-h-dvh p-6 sm:p-10"
    >
      <Link href="/" className="hover:underline sm:text-xl">
        Back
      </Link>
      <div className="mt-24 max-w-2xl motion-safe:animate-arrive">
        <h1 className="text-6xl sm:text-9xl">{label}</h1>
        <div className="mt-8 text-lg sm:text-xl">{children}</div>
      </div>
    </main>
  );
}
