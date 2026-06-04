type LeadCommunicationPageProps = {
  params: Promise<{ id: string }>;
};

export default async function LeadCommunicationPage({
  params,
}: LeadCommunicationPageProps) {
  const { id } = await params;
  return (
    <div className="p-4">
      <h1 className="text-xl font-semibold">Communication for lead {id}</h1>
    </div>
  );
}
