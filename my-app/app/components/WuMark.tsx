export function WuMark({ size = 32 }: { size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        fontSize: size * 0.75,
        fontFamily: "var(--font-chinese)",
      }}
      className="flex items-center justify-center bg-foreground text-background"
    >
      吴
    </div>
  );
}
