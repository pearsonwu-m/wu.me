import SpaceTitle from "../components/SpaceTitle";
import { langOf } from "../pages";

export default async function Home({ params }: PageProps<"/[lang]">) {
  return (
    <main>
      <SpaceTitle lang={await langOf(params)} />
    </main>
  );
}
