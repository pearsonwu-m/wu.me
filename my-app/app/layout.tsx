import type { Metadata } from "next";
import localFont from "next/font/local";
import BlockCursor from "./components/BlockCursor";
import { WuMark } from "./components/WuMark";
import "./globals.css";

// The font for all the text.
const absans = localFont({
  src: "./fonts/Absans-Regular.woff2",
  variable: "--font-absans",
});

// The font that draws the 吴 on the card.
const cangerfeibai = localFont({
  src: "./fonts/CangErFeiBaiW01-2.ttf",
  variable: "--font-chinese",
});

export const metadata: Metadata = {
  title: "Pearson Wu",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${absans.variable} ${cangerfeibai.variable}`}>
      <body>
        <BlockCursor />
        {children}
        <div className="fixed right-6 bottom-6">
          <WuMark size={44} />
        </div>
      </body>
    </html>
  );
}
