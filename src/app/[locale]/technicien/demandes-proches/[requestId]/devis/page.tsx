import { QuoteComposePage } from "@/features/technician-workspace";

export default async function TechnicienQuoteComposeRoute({
  params,
}: {
  params: Promise<{ requestId: string }>;
}) {
  const { requestId } = await params;
  return <QuoteComposePage requestId={requestId} />;
}