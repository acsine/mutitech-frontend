"use client";

import { useEffect, useState } from "react";

/** URL objet éphémère pour un Blob (révoquée au démontage). */
export function useBlobObjectUrl(blob: Blob | undefined) {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!blob) {
      setObjectUrl(null);
      return;
    }
    const url = URL.createObjectURL(blob);
    setObjectUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [blob]);

  return objectUrl;
}