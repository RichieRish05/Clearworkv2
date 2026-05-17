"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { requestReset } from "./actions";

const inputClasses =
  "h-12 rounded-lg border-transparent bg-[#eef1fa] px-4 text-base text-neutral-950 placeholder:text-neutral-500 focus-visible:border-transparent focus-visible:bg-[#e6ebf7] focus-visible:ring-2 focus-visible:ring-[#5b7cba]/40 md:text-base";

export default function ForgotPasswordPage() {
  const [state, formAction] = useActionState(requestReset, null);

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
          Forgot your password?
        </h1>
        <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-neutral-700">
          Enter your email and we&rsquo;ll send you a link to set a new one.
        </p>
      </div>

      <form action={formAction} className="mt-10">
        <FieldGroup>
          <Field>
            <FieldLabel
              htmlFor="email"
              className="text-sm font-medium text-neutral-900"
            >
              Email
            </FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              className={inputClasses}
            />
          </Field>
        </FieldGroup>

        {state?.error ? (
          <p className="mt-4 text-sm text-red-700">{state.error}</p>
        ) : null}
        {state?.sent ? (
          <p className="mt-4 text-sm text-neutral-700">
            If an account exists for that email, a reset link is on its way.
            Check your inbox.
          </p>
        ) : null}

        <button
          type="submit"
          className="mt-7 inline-flex h-12 w-full items-center justify-center rounded-lg bg-neutral-900 px-5 text-base font-medium text-white transition-colors hover:bg-neutral-800"
        >
          Send reset link
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-neutral-700">
        Remembered it?{" "}
        <Link
          href="/auth/login"
          className="text-neutral-950 underline underline-offset-4 hover:decoration-2"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
