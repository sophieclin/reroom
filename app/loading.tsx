export default function Loading() {
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-[var(--bg)]">
      <div className="h-8 w-8 rounded-full border-2 border-[var(--border)] border-t-[var(--accent)] spin" />
    </div>
  );
}
