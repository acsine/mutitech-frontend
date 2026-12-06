import { ServiceRequestDetailScreen } from "@/features/admin-console/components/service-request-detail-screen";

export default async function AdminServiceRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ServiceRequestDetailScreen requestId={id} />;
}