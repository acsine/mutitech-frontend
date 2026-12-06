import { MissionDetailPage } from "@/features/technician-workspace";

export default async function MissionDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MissionDetailPage missionId={id} />;
}
