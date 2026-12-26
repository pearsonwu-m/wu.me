import type { Metadata } from "next";
import { Room } from "../components/Room";

export const metadata: Metadata = { title: "Contacts – Pearson Wu" };

export default function Contacts() {
  return (
    <Room href="/contacts">
      <p>Nothing here yet.</p>
    </Room>
  );
}
