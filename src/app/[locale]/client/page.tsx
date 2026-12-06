import { getLocale } from "next-intl/server";
import { redirect } from "@/navigation";

export default async function ClientHomePage() {
  const locale = await getLocale();
  redirect({ href: "/accueil", locale });
}
