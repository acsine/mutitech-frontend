import { getLocale } from "next-intl/server";
import { redirect } from "@/navigation";

export default async function LegacyLoginPage() {
  const locale = await getLocale();
  redirect({ href: "/connexion", locale });
}
