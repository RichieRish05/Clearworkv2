import Image from "next/image";
import Link from "next/link";
import { confirmReset } from "./actions";

type SearchParams = Promise<{
  code?: string;
}>;

export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const code = params.code ?? "";

  const hasCode = Boolean(code);

  return (
    <div className="w-full max-w-md">
      <div className="flex flex-col items-center text-center">
        <Image
          src="/logo.png"
          alt="Logo"
          width={48}
          height={48}
          className="mb-6"
        />
        <h1 className="text-[clamp(2rem,5vw,2.5rem)] font-semibold tracking-tight text-neutral-950">
          Confirm reset
        </h1>
        <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-neutral-700">
          {hasCode
            ? "Click the button below to continue setting a new password."
            : "This link is missing required information. Request a new reset email."}
        </p>
      </div>

      {hasCode ? (
        <form action={confirmReset} className="mt-10">
          <input type="hidden" name="code" value={code} />
          <button
            type="submit"
            className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-neutral-900 px-5 text-base font-medium text-white transition-colors hover:bg-neutral-800"
          >
            Continue
          </button>
        </form>
      ) : (
        <p className="mt-8 text-center text-sm text-neutral-700">
          <Link
            href="/auth/forgot-password"
            className="text-neutral-950 underline underline-offset-4 hover:decoration-2"
          >
            Request a new reset email
          </Link>
        </p>
      )}
    </div>
  );
}
