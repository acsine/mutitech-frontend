import { RouteLoadingActivator } from "@/components/layout/route-loading-activator";

/** Boundary Suspense : déclenche l’overlay global pendant le chargement de segment. */
export default function Loading() {
  return <RouteLoadingActivator />;
}