import type { Metadata } from "next";
import { Room } from "../components/Room";

export const metadata: Metadata = { title: "About – Pearson Wu" };

export default function About() {
  return (
    <Room href="/about">
      <p>Nothing here yet.</p>
    </Room>
  );
}
