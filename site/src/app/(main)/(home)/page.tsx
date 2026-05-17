import { Navbar } from "./components/navbar-1";
import { Hero } from "./sections/hero";
import { Pricing } from "./sections/pricing";

export default function HomePage() {
  return (
    <div className="min-h-svh bg-white text-neutral-900 antialiased">
      <Navbar />
      <main>
        <Hero />
        <Pricing />
      </main>
      <footer className="border-t border-neutral-200/70">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-8 text-[12.5px] text-neutral-500">
          <span>&copy; {new Date().getFullYear()} Clearwork</span>
          <div className="flex gap-6">
            <a href="/terms" className="hover:text-neutral-800">
              Terms
            </a>
            <a href="/privacy" className="hover:text-neutral-800">
              Privacy
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
