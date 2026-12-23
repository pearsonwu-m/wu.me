import { WuMark } from "./components/WuMark";

export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-6">
      <div className="fixed right-6 bottom-6">
        <WuMark size={44} />
      </div>
      <h1 className="text-center text-6xl sm:text-9xl">Hi, I am Pearson</h1>
    </main>
  );
}
