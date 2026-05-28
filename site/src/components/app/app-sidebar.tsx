import { AppSidebarClient } from "@/components/app/app-sidebar-client";
import { createClient, getCurrentUser } from "@/lib/supabase/server";

export async function AppSidebar() {
  const user = await getCurrentUser();
  const supabase = user ? await createClient() : null;

  const { data: profile } =
    user && supabase
      ? await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .maybeSingle()
      : { data: null };

  return (
    <AppSidebarClient
      fullName={profile?.full_name ?? null}
      email={user?.email ?? null}
      hasProfile={user !== null}
    />
  );
}
