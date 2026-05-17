import Image from "next/image";
import { Fraunces } from "next/font/google";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${fraunces.variable} relative flex min-h-screen bg-white`}>
      <main className="flex w-full flex-1 items-center justify-center px-6 py-16 min-[1051px]:w-2/5">
        {children}
      </main>

      <aside
        aria-hidden
        className="relative hidden overflow-hidden min-[1051px]:block min-[1051px]:w-3/5"
      >
        <Image
          src="/studioghibli.jpg"
          alt=""
          fill
          priority
          sizes="60vw"
          className="object-cover"
        />
      </aside>
    </div>
  );
}
