import { cache } from "react";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// cache() makes this request-scoped: N callers in one render share one
// client instance (and one cookie read).
export const createClient = cache(async () => {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a Server Component - middleware refreshes sessions.
          }
        },
      },
    },
  );
});

// supabase.auth.getUser() is a network RTT to /auth/v1/user (it validates the
// JWT, not just reads the cookie — getSession() would be unsafe server-side).
// cache() collapses repeat calls within one request to a single RTT.
export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});
