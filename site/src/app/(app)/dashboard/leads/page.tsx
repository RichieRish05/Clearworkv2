import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import { LeadsView } from "./leads-view";

export default async function LeadsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");
  return <LeadsView />;
}
