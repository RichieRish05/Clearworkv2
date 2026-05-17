import { AppSidebarClient } from "@/components/app/app-sidebar-client";
import { createClient } from "@/lib/supabase/server";

export async function AppSidebar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = user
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
