"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checklist } from "@/components/ui/checklist";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import { OtpInput } from "@/components/ui/otp-input";
import { PasswordInput } from "@/components/ui/password-input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Skeleton } from "@/components/ui/skeleton";
import { Tag } from "@/components/ui/tag";

/** Catalogue interactif des composants — développement uniquement. */
export function DesignCatalog() {
  const [segment, setSegment] = useState<"a" | "b">("a");
  const [otp, setOtp] = useState("");
  const [pwd, setPwd] = useState("");

  return (
    <div className="mx-auto w-full max-w-lg space-y-6 px-4 py-8">
      <h1 className="text-xl font-bold">Design system MULTI-TECH</h1>
      <Card className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Button>Primaire</Button>
          <Button variant="secondary">Secondaire</Button>
          <Button variant="ghost">Ghost</Button>
          <Button loading>Chargement</Button>
          <Button disabled>Désactivé</Button>
        </div>
        <Input label="Adresse e-mail" name="email" placeholder="vous@exemple.com" />
        <PasswordInput
          label="Mot de passe"
          value={pwd}
          onChange={setPwd}
          rules={[
            { id: "1", label: "10 caractères minimum", ok: pwd.length >= 10 },
            { id: "2", label: "1 majuscule", ok: /[A-Z]/.test(pwd) },
          ]}
        />
        <OtpInput value={otp} onChange={setOtp} expiresInSeconds={272} />
        <SegmentedControl
          ariaLabel="Exemple"
          options={[
            { value: "a", label: "Option A" },
            { value: "b", label: "Option B" },
          ]}
          value={segment}
          onChange={setSegment}
        />
        <div className="flex gap-2">
          <Tag tone="brand">Marque</Tag>
          <Tag tone="success">Validé</Tag>
        </div>
        <Checklist
          items={[
            { id: "1", label: "Règle respectée", done: true },
            { id: "2", label: "Règle en attente", done: false },
          ]}
        />
        <Skeleton className="h-10 w-full" />
        <ErrorState title="Erreur réseau" message="Impossible de joindre le serveur." />
        <EmptyState
          title="Aucune demande"
          description="Déclarez une panne pour être mis en relation."
          actionLabel="Nouvelle demande"
          onAction={() => undefined}
        />
      </Card>
    </div>
  );
}
