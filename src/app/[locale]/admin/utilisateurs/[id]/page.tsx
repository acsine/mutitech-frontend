import { UserDetailScreen } from "@/features/admin-console/components/user-detail-screen";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminUserDetailPage(props: PageProps) {
  const { id } = await props.params;
  return <UserDetailScreen userId={id} />;
}