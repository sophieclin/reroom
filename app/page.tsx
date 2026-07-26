import Link from "next/link";
import DemoShowcase from "@/components/DemoShowcase";

export default function Landing() {
  return (
    <div className="relative h-screen w-screen overflow-y-auto">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 -top-40 h-[420px] w-[420px] rounded-full bg-[var(--accent)]/10 blur-[120px]" />
        <div className="absolute -bottom-40 right-0 h-[420px] w-[420px] rounded-full bg-[var(--accent)]/10 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-full max-w-5xl flex-col items-center px-6 py-16 text-center">
        <h1 className="max-w-3xl text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
          Design your room in 3D.
          <br />
          <span className="grad-text">Buy the whole thing.</span>
        </h1>

        <p className="mt-5 max-w-xl text-lg text-[var(--muted)]">
          Upload your empty room, furnish it in 3D with real, in-stock products,
          and shop the whole look in one place.
        </p>

        <div className="mt-8 flex items-center gap-3">
          <Link
            href="/planner"
            className="btn-accent rounded-full px-7 py-3 text-base font-medium"
          >
            Start designing
          </Link>
          <Link
            href="/planner?demo=1"
            className="rounded-full border border-[var(--border)] bg-white px-7 py-3 text-base font-medium hover:border-[var(--accent)]"
          >
            See the demo
          </Link>
        </div>

        <div className="mt-14 w-full">
          <DemoShowcase />
        </div>
      </div>
    </div>
  );
}
