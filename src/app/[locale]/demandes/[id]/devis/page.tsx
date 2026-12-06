import { QuotesScreen } from "@/features/client-journey";

export default async function DevisPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <QuotesScreen requestId={id} />;
}
