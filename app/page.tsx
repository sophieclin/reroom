import Link from "next/link";

export default function Landing() {
  return (
    <div className="relative h-screen w-screen overflow-hidden">
      {/* backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-[var(--accent)]/20 blur-[120px]" />
        <div className="absolute -bottom-40 right-0 h-[500px] w-[500px] rounded-full bg-[var(--accent-2)]/20 blur-[120px]" />
      </div>

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--panel)] px-3 py-1 text-xs text-[var(--muted)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--good)]" />
          Real products · live prices · affiliate built in
        </div>

        <h1 className="max-w-3xl text-5xl font-black leading-[1.05] sm:text-6xl">
          Design your room in 3D.
          <br />
          <span className="grad-text">Buy the whole thing.</span>
        </h1>

        <p className="mt-5 max-w-xl text-lg text-[var(--muted)]">
          Upload a photo of your empty room, drop in real, in-stock furniture,
          and check out the entire look in one place. Not another render — a
          shoppable room.
        </p>

        <div className="mt-8 flex items-center gap-3">
          <Link
            href="/planner"
            className="btn-accent rounded-xl px-7 py-3.5 text-base font-semibold"
          >
            Start designing →
          </Link>
          <Link
            href="/planner"
            className="rounded-xl border border-[var(--border)] bg-[var(--panel)] px-7 py-3.5 text-base font-medium hover:border-[var(--accent)]"
          >
            See the demo
          </Link>
        </div>

        <div className="mt-14 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            ["🛋️", "Rotatable 3D room", "Adjust dimensions, orbit, and place furniture like a real planner."],
            ["🛒", "Every item is buyable", "Products stream from the Channel3 catalog with live prices."],
            ["💸", "Affiliate on autopilot", "The whole room becomes a monetizable, one-click shopping list."],
          ].map(([icon, title, body]) => (
            <div key={title} className="panel rounded-2xl p-5 text-left">
              <div className="text-2xl">{icon}</div>
              <div className="mt-2 font-semibold">{title}</div>
              <div className="mt-1 text-sm text-[var(--muted)]">{body}</div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-xs text-[var(--muted)]">
          Products by <span className="text-[var(--text)]">Channel3</span> ·
          Accounts by <span className="text-[var(--text)]">Hexclave</span>
        </div>
      </div>
    </div>
  );
}
