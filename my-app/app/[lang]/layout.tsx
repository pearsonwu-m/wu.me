import localFont from "next/font/local";
import BlockCursor from "../components/BlockCursor";
import { WuMark } from "../components/WuMark";
import { langs } from "../i18n";
import { describe, langOf } from "../pages";
import "../globals.css";

// The font for all the text. It has no Chinese, so Chinese text uses the
// visitor's own system font.
const absans = localFont({
  src: "../fonts/Absans-Regular.woff2",
  variable: "--font-absans",
});

// The font that draws the 吴 on the card.
const cangerfeibai = localFont({
  src: "../fonts/CangErFeiBaiW01-2.ttf",
  variable: "--font-chinese",
});

export const generateMetadata = ({ params }: LayoutProps<"/[lang]">) =>
  describe(params);

// Build every page once per language, ahead of time.
export function generateStaticParams() {
  return langs.map((lang) => ({ lang }));
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  return (
    <html
      lang={await langOf(params)}
      className={`${absans.variable} ${cangerfeibai.variable}`}
    >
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
