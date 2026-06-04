type LeadInvoicesPageProps = {
  params: Promise<{ id: string }>;
};

export default async function LeadInvoicesPage({
  params,
}: LeadInvoicesPageProps) {
  const { id } = await params;
  return (
    <div className="p-4">
      <h1 className="text-xl font-semibold">Invoices for lead {id}</h1>
    </div>
  );
}
