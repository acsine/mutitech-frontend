import { useMemo } from "react";
import { createNavigation } from "next-intl/navigation";
import { routing } from "@/i18n/routing";
import { useNavigationLoadingStore } from "@/lib/navigation/navigation-loading-store";

const {
  Link,
  redirect,
  usePathname,
  useRouter: useIntlRouter,
} = createNavigation(routing);

export { Link, redirect, usePathname };

/** Router i18n avec indicateur de chargement global sur push/replace. */
export function useRouter() {
  const router = useIntlRouter();
  return useMemo(() => {
    const start = () => useNavigationLoadingStore.getState().start();
    return {
      ...router,
      push: (href: Parameters<typeof router.push>[0], options?: Parameters<typeof router.push>[1]) => {
        start();
        return router.push(href, options);
      },
      replace: (
        href: Parameters<typeof router.replace>[0],
        options?: Parameters<typeof router.replace>[1],
      ) => {
        start();
        return router.replace(href, options);
      },
    };
  }, [router]);
}