import { Room } from "../../components/Room";
import { words } from "../../i18n";
import { describe, langOf } from "../../pages";

type Props = PageProps<"/[lang]/project">;

export const generateMetadata = ({ params }: Props) => describe(params, "project");

export default async function Project({ params }: Props) {
  const lang = await langOf(params);
  return (
    <Room page="project" lang={lang}>
      <p>{words[lang].empty}</p>
    </Room>
  );
}
