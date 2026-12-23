import { WuMark } from "./components/WuMark";

export default function Home() {
  return (
    <main className="flex flex-col items-start gap-6 p-6">
      <WuMark size={44} />
      <h1 className="text-9xl">Hi, I am Pearson</h1>
    </main>
  );
}
