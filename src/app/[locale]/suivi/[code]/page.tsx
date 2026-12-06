import { TrackingScreen } from "@/features/client-journey";

export default async function SuiviPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <TrackingScreen code={code} />;
}
