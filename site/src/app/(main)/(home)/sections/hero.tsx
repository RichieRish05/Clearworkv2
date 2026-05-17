import Link from "next/link";

export function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-6 pt-24 pb-20 md:pt-32 md:pb-28">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center rounded-full border border-neutral-200 px-3 py-1 text-[11.5px] font-medium tracking-tight text-neutral-600">
          For freelancers
        </span>

        <h1 className="mt-6 text-[44px] leading-[1.05] font-semibold tracking-tight text-neutral-950 md:text-[56px]">
          A clearer way to run your work.
        </h1>

        <p className="mt-5 text-[16px] leading-relaxed text-neutral-600">
          One quiet place for clients, projects, and payments. No bloat, no
          dashboards you&rsquo;ll never open.
        </p>

        <div className="mt-9 flex items-center justify-center gap-3">
          <Link
            href="/auth/signup"
            className="inline-flex h-11 items-center rounded-full bg-neutral-950 px-5 text-[14px] font-medium text-white transition-colors hover:bg-neutral-800"
          >
            Get started
          </Link>
          <Link
            href="#features"
            className="inline-flex h-11 items-center rounded-full border border-neutral-200 px-5 text-[14px] font-medium text-neutral-800 transition-colors hover:border-neutral-300 hover:bg-neutral-50"
          >
            Learn more
          </Link>
        </div>
      </div>
    </section>
  );
}
