import { Room } from "../../components/Room";
import { words } from "../../i18n";
import { describe, langOf } from "../../pages";

type Props = PageProps<"/[lang]/about">;

export const generateMetadata = ({ params }: Props) => describe(params, "about");

export default async function About({ params }: Props) {
  const lang = await langOf(params);
  return (
    <Room page="about" lang={lang}>
      <p>{words[lang].intro ?? words[lang].empty}</p>
    </Room>
  );
}
