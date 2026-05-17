"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { GoogleButton } from "@/components/auth/google-button";
import { signup } from "./actions";

const inputClasses =
  "h-12 rounded-lg border-transparent bg-[#eef1fa] px-4 text-base text-neutral-950 placeholder:text-neutral-500 focus-visible:border-transparent focus-visible:bg-[#e6ebf7] focus-visible:ring-2 focus-visible:ring-[#5b7cba]/40 md:text-base";

export default function SignupPage() {
  const [state, formAction] = useActionState(signup, null);
  const status = useSearchParams().get("status");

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
          Create your account
        </h1>
      </div>

      <div className="mt-10">
        <GoogleButton />
      </div>

      <div className="my-7 flex items-center gap-4">
        <span className="h-px flex-1 bg-neutral-200" />
        <span className="text-sm text-neutral-500">Or continue with email</span>
        <span className="h-px flex-1 bg-neutral-200" />
      </div>

      <form action={formAction}>
        <FieldGroup>
          <Field>
            <FieldLabel
              htmlFor="name"
              className="text-sm font-medium text-neutral-900"
            >
              Full name
            </FieldLabel>
            <Input
              id="name"
              name="name"
              required
              placeholder="Jane Doe"
              className={inputClasses}
            />
          </Field>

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

          <Field>
            <FieldLabel
              htmlFor="password"
              className="text-sm font-medium text-neutral-900"
            >
              Password
            </FieldLabel>
            <Input
              id="password"
              name="password"
              type="password"
              required
              placeholder="At least 6 characters"
              className={inputClasses}
            />
          </Field>
        </FieldGroup>

        {state?.error ? (
          <p className="mt-4 text-sm text-red-700">{state.error}</p>
        ) : null}
        {status === "check-email" ? (
          <p className="mt-4 text-sm text-neutral-700">
            Check your inbox to confirm your email, then sign in.
          </p>
        ) : null}

        <button
          type="submit"
          className="mt-7 inline-flex h-12 w-full items-center justify-center rounded-lg bg-neutral-900 px-5 text-base font-medium text-white transition-colors hover:bg-neutral-800"
        >
          Create account
        </button>

        <p className="mt-4 text-center text-xs text-neutral-500">
          By creating an account you agree to our terms.
        </p>
      </form>

      <p className="mt-6 text-center text-sm text-neutral-700">
        Already have an account?{" "}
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
