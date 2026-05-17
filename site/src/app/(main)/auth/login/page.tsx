"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { GoogleButton } from "@/components/auth/google-button";
import { login } from "./actions";

const inputClasses =
  "h-12 rounded-lg border-transparent bg-[#eef1fa] px-4 text-base text-neutral-950 placeholder:text-neutral-500 focus-visible:border-transparent focus-visible:bg-[#e6ebf7] focus-visible:ring-2 focus-visible:ring-[#5b7cba]/40 md:text-base";

export default function LoginPage() {
  const [state, formAction] = useActionState(login, null);
  const searchParams = useSearchParams();
  const reset = searchParams.get("reset");
  const oauthError = searchParams.get("error") === "oauth_failed";
  const [hashError, setHashError] = useState<string | null>(null);

  useEffect(() => {
    if (!window.location.hash) return;
    const hashParams = new URLSearchParams(window.location.hash.slice(1));
    const description = hashParams.get("error_description");
    if (description) {
      setHashError(description.replace(/\+/g, " "));
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search,
      );
    }
  }, []);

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
          Welcome back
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
            <div className="flex items-center justify-between">
              <FieldLabel
                htmlFor="password"
                className="text-sm font-medium text-neutral-900"
              >
                Password
              </FieldLabel>
              <Link
                href="/auth/forgot-password"
                className="text-sm text-neutral-700 underline-offset-4 hover:text-neutral-950 hover:underline"
              >
                Forgot your password?
              </Link>
            </div>
            <Input
              id="password"
              name="password"
              type="password"
              required
              placeholder="••••••••"
              className={inputClasses}
            />
          </Field>
        </FieldGroup>

        {state?.error ? (
          <p className="mt-4 text-sm text-red-700">{state.error}</p>
        ) : null}
        {reset === "success" ? (
          <p className="mt-4 text-sm text-neutral-700">
            Your password was updated. Sign in with your new password.
          </p>
        ) : null}
        {hashError ? (
          <p className="mt-4 text-sm text-red-700">{hashError}</p>
        ) : null}
        {oauthError ? (
          <p className="mt-4 text-sm text-red-700">
            We couldn&rsquo;t complete the Google sign-in. Please try again.
          </p>
        ) : null}

        <button
          type="submit"
          className="mt-7 inline-flex h-12 w-full items-center justify-center rounded-lg bg-neutral-900 px-5 text-base font-medium text-white transition-colors hover:bg-neutral-800"
        >
          Login
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-neutral-700">
        Don&rsquo;t have an account?{" "}
        <Link
          href="/auth/signup"
          className="text-neutral-950 underline underline-offset-4 hover:decoration-2"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
