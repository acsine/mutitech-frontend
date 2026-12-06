import { ConversationScreen } from "@/features/chat";

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ConversationScreen conversationId={id} />;
}
