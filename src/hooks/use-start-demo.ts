"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiRequest } from "@/lib/fetcher";
import { useI18n } from "@/components/providers/i18n-provider";

export function useStartDemo() {
  const router = useRouter();
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);

  const start = useCallback(async () => {
    setLoading(true);
    try {
      await apiRequest("/api/auth/demo", { method: "POST" });
      toast.success(t("auth.demoSuccess"));
      router.push("/dashboard");
      router.refresh();
    } catch {
      toast.error(t("common.error"));
      setLoading(false);
    }
  }, [router, t]);

  return { start, loading };
}
