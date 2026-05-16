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
        className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full border border-neutral-800 bg-transparent px-5 text-[14px] font-medium text-neutral-100 transition-colors hover:border-neutral-700 hover:bg-neutral-900/60 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-transparent"
      >
        <Image alt="" height={18} width={18} src="/googleLogo.png" />
        {loading ? "Authenticating…" : "Continue with Google"}
      </button>
      {error ? (
        <p className="mt-2 text-[12px] text-red-400/90">{error}</p>
      ) : null}
    </>
  );
}
