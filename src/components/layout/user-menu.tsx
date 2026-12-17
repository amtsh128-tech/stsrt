"use client";

import Link from "next/link";
import { LogOut, Settings2, UserRound, ShieldCheck } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { Avatar } from "@/components/ui/avatar";
import { useAuth } from "@/components/providers/auth-provider";
import { useI18n } from "@/components/providers/i18n-provider";

export function UserMenu() {
  const { user, signOut } = useAuth();
  const { t } = useI18n();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("topbar.openMenu")}
          className="ms-1 rounded-full outline-none transition focus-visible:ring-2 focus-visible:ring-[#8075FF]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
        >
          <Avatar name={user.name} src={user.avatarUrl} color={user.avatarColor} size={34} ring />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[240px]">
        <div className="flex items-center gap-2.5 px-2.5 py-2">
          <Avatar name={user.name} src={user.avatarUrl} color={user.avatarColor} size={36} />
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-semibold text-fg">{user.name}</p>
            <p className="truncate text-[10.5px] text-muted">{user.email}</p>
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>{t("topbar.account")}</DropdownMenuLabel>
        <DropdownMenuItem asChild>
          <Link href="/profile">
            <UserRound className="h-4 w-4" />
            {t("topbar.profile")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/settings">
            <Settings2 className="h-4 w-4" />
            {t("nav.settings")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/settings#security">
            <ShieldCheck className="h-4 w-4" />
            {t("settings.security")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive onClick={() => void signOut()}>
          <LogOut className="h-4 w-4" />
          {t("nav.signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
