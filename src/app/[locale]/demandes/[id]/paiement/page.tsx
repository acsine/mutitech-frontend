import { PaymentScreen } from "@/features/client-journey";

export default async function PaiementPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PaymentScreen requestId={id} />;
}
