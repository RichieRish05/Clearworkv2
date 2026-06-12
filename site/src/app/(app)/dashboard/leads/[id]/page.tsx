import { notFound } from "next/navigation";
import { Plus_Jakarta_Sans, Roboto_Mono } from "next/font/google";

import { getCurrentUser } from "@/lib/supabase/server";
import { db } from "@/server/db";

import { LeadDetail } from "./components/lead-detail";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const robotoMono = Roboto_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-roboto-mono",
  display: "swap",
});

type LeadPageProps = {
  params: Promise<{ id: string }>;
};

export default async function LeadPage({ params }: LeadPageProps) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) notFound();

  const lead = await db.lead.findFirst({
    where: { id, userId: user.id, archivedAt: null },
    select: {
      id: true,
      name: true,
      status: true,
      totalCents: true,
      currency: true,
      createdAt: true,
      primaryClient: { select: { id: true, name: true, email: true } },
    },
  });

  if (!lead) notFound();

  return (
    <div className={`${jakarta.variable} ${robotoMono.variable} min-h-full`}>
      <LeadDetail
        lead={{ ...lead, createdAt: lead.createdAt.toISOString() }}
      />
    </div>
  );
}
