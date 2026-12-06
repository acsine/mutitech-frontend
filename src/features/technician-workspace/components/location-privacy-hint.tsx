import { Shield } from "lucide-react";

/** Rappel RG vie privée avant acceptation du devis. */
export function LocationPrivacyHint({ obfuscated }: { obfuscated: boolean }) {
  if (!obfuscated) return null;
  return (
    <p
      className="flex items-start gap-2 rounded-md bg-trust-soft px-3 py-2 text-[13px] text-ink-secondary"
      role="status"
    >
      <Shield className="mt-0.5 size-4 shrink-0 text-trust" aria-hidden />
      Position approximative : l’adresse exacte et le téléphone seront visibles
      uniquement après acceptation de votre devis par le client.
    </p>
  );
}
