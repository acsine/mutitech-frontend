import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/ui/logo";
import { PageTransition } from "@/components/layout/page-transition";
import { BienvenueCtas } from "@/features/auth/components/bienvenue-ctas";

export default async function BienvenuePage() {
  const t = await getTranslations("Home");
  return (
    <PageTransition>
      <main
        id="contenu-principal"
        className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-8 px-4 py-10"
      >
        <Logo />
        <div className="space-y-3">
          <h1 className="text-2xl font-bold text-ink-primary">{t("title")}</h1>
          <p className="text-muted">{t("subtitle")}</p>
        </div>
        <BienvenueCtas />
      </main>
    </PageTransition>
  );
}
