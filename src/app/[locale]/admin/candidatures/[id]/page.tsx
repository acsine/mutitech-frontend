import { CandidatureDetailScreen } from "@/features/admin-console";

export default async function AdminCandidatureDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CandidatureDetailScreen userId={id} />;
}
