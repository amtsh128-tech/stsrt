"use client";

import { useEffect } from "react";
import { useAuth } from "./auth-provider";

/** Applies user preferences (reduced motion, compact density) to the document. */
export function PreferenceSync() {
  const { settings } = useAuth();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("motion-reduced", settings.reduceMotion);
    root.dataset.compact = settings.compactMode ? "true" : "false";
  }, [settings.reduceMotion, settings.compactMode]);

  return null;
}
