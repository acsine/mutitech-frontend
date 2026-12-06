import { ReviewCreateScreen } from "@/features/reviews";

export default async function ReviewCreatePage({
  params,
}: {
  params: Promise<{ missionId: string }>;
}) {
  const { missionId } = await params;
  return <ReviewCreateScreen missionId={missionId} />;
}
