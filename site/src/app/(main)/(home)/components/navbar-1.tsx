import Link from "next/link";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/70 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
        <Link
          href="/"
          className="text-[15px] font-semibold tracking-tight text-neutral-950"
        >
          Clearwork
        </Link>

        <nav className="hidden items-center gap-8 text-[13.5px] text-neutral-600 md:flex">
          <Link href="#features" className="hover:text-neutral-950">
            Features
          </Link>
          <Link href="#pricing" className="hover:text-neutral-950">
            Pricing
          </Link>
          <Link href="#about" className="hover:text-neutral-950">
            About
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/auth/login"
            className="hidden text-[13.5px] text-neutral-600 hover:text-neutral-950 sm:inline"
          >
            Sign in
          </Link>
          <Link
            href="/auth/signup"
            className="inline-flex h-9 items-center rounded-full bg-neutral-950 px-4 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
