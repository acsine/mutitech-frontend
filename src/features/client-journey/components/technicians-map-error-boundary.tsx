"use client";

import { Component, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ErrorState } from "@/components/ui/error-state";

type Props = { children: ReactNode; namespace?: "home" | "directory" };

type State = { hasError: boolean };

/** Isole les erreurs Leaflet pour ne pas faire planter toute la page d’accueil. */
export class TechniciansMapErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <TechniciansMapErrorFallback
          namespace={this.props.namespace ?? "home"}
          onRetry={() => this.setState({ hasError: false })}
        />
      );
    }
    return this.props.children;
  }
}

function TechniciansMapErrorFallback({
  namespace,
  onRetry,
}: {
  namespace: "home" | "directory";
  onRetry: () => void;
}) {
  const t = useTranslations(
    namespace === "home" ? "ClientJourney.home" : "ClientJourney.directory",
  );
  return (
    <ErrorState
      title={t(namespace === "home" ? "nearbyMapErrorTitle" : "mapErrorTitle")}
      message={t(namespace === "home" ? "nearbyMapErrorMessage" : "mapErrorMessage")}
      onRetry={onRetry}
    />
  );
}