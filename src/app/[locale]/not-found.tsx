import { NotFoundHomeButton } from "@/components/ui/not-found-home-button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 py-20 text-center">
      <h1 className="text-2xl font-bold">Page introuvable</h1>
      <p className="text-muted">Cette ressource n&apos;existe pas ou a été déplacée.</p>
      <NotFoundHomeButton />
    </div>
  );
}
