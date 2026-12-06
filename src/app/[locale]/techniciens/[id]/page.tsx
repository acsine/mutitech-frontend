import { TechnicianPublicScreen } from "@/features/client-journey";

export default async function TechnicienPublicPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TechnicianPublicScreen userId={id} />;
}
