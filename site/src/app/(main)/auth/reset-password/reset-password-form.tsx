"use client";

import Image from "next/image";
import { useActionState } from "react";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { resetPassword } from "./actions";

const inputClasses =
  "h-12 rounded-lg border-transparent bg-[#eef1fa] px-4 text-base text-neutral-950 placeholder:text-neutral-500 focus-visible:border-transparent focus-visible:bg-[#e6ebf7] focus-visible:ring-2 focus-visible:ring-[#5b7cba]/40 md:text-base";

export function ResetPasswordForm() {
  const [state, formAction] = useActionState(resetPassword, null);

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
          Set a new password
        </h1>
        <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-neutral-700">
          Choose something memorable, at least 6 characters.
        </p>
      </div>

      <form action={formAction} className="mt-10">
        <FieldGroup>
          <Field>
            <FieldLabel
              htmlFor="password"
              className="text-sm font-medium text-neutral-900"
            >
              New password
            </FieldLabel>
            <Input
              id="password"
              name="password"
              type="password"
              required
              placeholder="••••••••"
              className={inputClasses}
            />
          </Field>

          <Field>
            <FieldLabel
              htmlFor="confirm"
              className="text-sm font-medium text-neutral-900"
            >
              Confirm password
            </FieldLabel>
            <Input
              id="confirm"
              name="confirm"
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

        <button
          type="submit"
          className="mt-7 inline-flex h-12 w-full items-center justify-center rounded-lg bg-neutral-900 px-5 text-base font-medium text-white transition-colors hover:bg-neutral-800"
        >
          Update password
        </button>
      </form>
    </div>
  );
}
