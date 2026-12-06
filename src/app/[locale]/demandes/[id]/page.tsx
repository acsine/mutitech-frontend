import { RequestDetailScreen } from "@/features/client-journey";

export default async function DemandeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <RequestDetailScreen requestId={id} />;
}
