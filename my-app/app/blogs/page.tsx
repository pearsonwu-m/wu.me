import type { Metadata } from "next";
import { Room } from "../components/Room";

export const metadata: Metadata = { title: "Blogs – Pearson Wu" };

export default function Blogs() {
  return (
    <Room href="/blogs">
      <p>Nothing here yet.</p>
    </Room>
  );
}
