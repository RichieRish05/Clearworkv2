import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/supabase/server";

import { ResetPasswordForm } from "./reset-password-form";

export default async function ResetPasswordPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/forgot-password");
  return <ResetPasswordForm />;
}
