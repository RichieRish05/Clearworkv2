"use client";

import { useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";

export function GoogleButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setError(null);
    setLoading(true);
    const supabase = createClient();

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { access_type: "offline", prompt: "consent" },
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="group relative inline-flex h-12 w-full items-center justify-center gap-3 overflow-hidden rounded-lg bg-[linear-gradient(135deg,#fffaf2_0%,#ffe2cf_35%,#f7ccd5_70%,#dccfe6_100%)] px-5 text-[15px] font-medium text-[#1F1F1F] transition-all duration-300 ease-out hover:-translate-y-px hover:bg-[linear-gradient(135deg,#fffcf6_0%,#ffd1b8_35%,#f3b8c6_70%,#c8b9d9_100%)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4285F4] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-lg bg-[radial-gradient(120%_80%_at_50%_-30%,rgba(255,255,255,0.9),rgba(255,255,255,0)_60%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-inset ring-[rgba(60,80,140,0.10)]"
        />
        <Image
          alt=""
          height={20}
          width={20}
          src="/googleLogo.png"
          className="relative"
        />
        <span className="relative">
          {loading ? "Authenticating…" : "Continue with Google"}
        </span>
      </button>
      {error ? (
        <p className="mt-2 text-[12px] text-red-600">{error}</p>
      ) : null}
    </>
  );
}
