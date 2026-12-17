"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { toast } from "sonner";
import { apiRequest, fetcher } from "@/lib/fetcher";
import type { PublicUser, UserSettings } from "@/lib/types";
import { DEFAULT_SETTINGS } from "@/lib/constants";

interface MeResponse {
  user: PublicUser;
  settings: UserSettings;
}

interface AuthContextValue {
  user: PublicUser;
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;
  updateProfile: (patch: Partial<PublicUser>) => Promise<PublicUser | null>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
  initialUser,
  initialSettings,
}: {
  children: ReactNode;
  initialUser: PublicUser;
  initialSettings: UserSettings;
}) {
  const router = useRouter();
  const { data, mutate } = useSWR<MeResponse>("/api/me", fetcher, {
    fallbackData: { user: initialUser, settings: initialSettings },
    revalidateOnFocus: false,
  });

  const user = data?.user ?? initialUser;
  const settings = data?.settings ?? initialSettings;

  const updateSettings = useCallback(
    async (patch: Partial<UserSettings>) => {
      await mutate(
        async (current) => {
          const result = await apiRequest<{ settings: UserSettings }>("/api/settings", {
            method: "PATCH",
            json: patch,
          });
          return { user: current?.user ?? initialUser, settings: result.settings };
        },
        {
          optimisticData: (current) => ({
            user: current?.user ?? initialUser,
            settings: { ...(current?.settings ?? DEFAULT_SETTINGS), ...patch },
          }),
          rollbackOnError: true,
          revalidate: false,
          populateCache: true,
        },
      ).catch(() => toast.error("Could not save settings"));
    },
    [initialUser, mutate],
  );

  const updateProfile = useCallback(
    async (patch: Partial<PublicUser>) => {
      try {
        const result = await apiRequest<MeResponse>("/api/me", {
          method: "PATCH",
          json: {
            name: patch.name ?? user.name,
            email: patch.email ?? user.email,
            jobTitle: patch.jobTitle ?? user.jobTitle,
            timezone: patch.timezone ?? user.timezone,
            avatarUrl: patch.avatarUrl ?? user.avatarUrl,
          },
        });
        await mutate(result, { revalidate: false });
        return result.user;
      } catch {
        toast.error("Could not update profile");
        return null;
      }
    },
    [mutate, user],
  );

  const signOut = useCallback(async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  }, [router]);

  const refresh = useCallback(async () => {
    await mutate();
  }, [mutate]);

  const value = useMemo<AuthContextValue>(
    () => ({ user, settings, updateSettings, updateProfile, signOut, refresh }),
    [user, settings, updateSettings, updateProfile, signOut, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
