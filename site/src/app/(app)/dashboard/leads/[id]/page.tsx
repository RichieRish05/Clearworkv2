import { notFound } from "next/navigation";
import { Plus_Jakarta_Sans, Roboto_Mono } from "next/font/google";

import { getLead } from "@/lib/leads/get-lead";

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
  const lead = await getLead(id);
  if (!lead || lead.archivedAt) notFound();

  return (
    <div className={`${jakarta.variable} ${robotoMono.variable} min-h-full`}>
      <LeadDetail
        lead={{ ...lead, createdAt: lead.createdAt.toISOString() }}
      />
    </div>
  );
}
