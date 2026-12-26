import { Room } from "../../components/Room";
import { words } from "../../i18n";
import { describe, langOf } from "../../pages";

type Props = PageProps<"/[lang]/blogs">;

export const generateMetadata = ({ params }: Props) => describe(params, "blogs");

export default async function Blogs({ params }: Props) {
  const lang = await langOf(params);
  return (
    <Room page="blogs" lang={lang}>
      <p>{words[lang].empty}</p>
    </Room>
  );
}
