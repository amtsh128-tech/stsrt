"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  ChevronsLeft,
  ChevronsRight,
  Check,
  ChevronDown,
  Sparkles,
  LogOut,
  Settings2,
  UserRound,
  X,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "./logo";
import { useI18n } from "@/components/providers/i18n-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { primaryNav, secondaryNav, workspaces } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

function NavLink({
  href,
  label,
  icon: Icon,
  collapsed,
  active,
  badge,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: typeof primaryNav[number]["icon"];
  collapsed: boolean;
  active: boolean;
  badge?: number;
  onNavigate?: () => void;
}) {
  const { dir } = useI18n();
  const content = (
    <Link
      href={href}
      onClick={onNavigate}
      data-active={active}
      aria-current={active ? "page" : undefined}
      className={cn(
        "nav-item group focus-ring",
        collapsed && "justify-center px-0",
      )}
    >
      <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={active ? 2.3 : 1.9} />
      {!collapsed && <span className="flex-1 truncate">{label}</span>}
      {!collapsed && badge ? (
        <span
          className={cn(
            "grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[10px] font-bold tabular",
            active ? "bg-white/25 text-white" : "bg-[#FF7296]/20 text-[#FF9BB1]",
          )}
        >
          {badge > 9 ? "9+" : badge}
        </span>
      ) : null}
      {active && !collapsed && (
        <span className="ms-0.5 h-1.5 w-1.5 rounded-full bg-white/80 shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
      )}
    </Link>
  );

  if (!collapsed) return content;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{content}</TooltipTrigger>
      <TooltipContent side={dir === "rtl" ? "left" : "right"}>{label}</TooltipContent>
    </Tooltip>
  );
}

function WorkspaceSwitcher({ collapsed }: { collapsed: boolean }) {
  const { t } = useI18n();
  const [current, setCurrent] = useState(workspaces[0]);

  useEffect(() => {
    const stored = window.localStorage.getItem("tf_workspace");
    const match = workspaces.find((item) => item.id === stored);
    if (match) setCurrent(match);
  }, []);

  const select = (id: string) => {
    const next = workspaces.find((item) => item.id === id);
    if (!next) return;
    setCurrent(next);
    window.localStorage.setItem("tf_workspace", next.id);
    toast.success(t("toast.workspaceChanged", { name: next.name }));
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("nav.workspaces")}
          className={cn(
            "group flex w-full items-center gap-2.5 rounded-2xl border border-white/[0.08] bg-white/[0.045] p-2 text-start transition hover:border-[#8075FF]/30 hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8075FF]/70",
            collapsed && "justify-center p-1.5",
          )}
        >
          <span
            className="grid h-8 w-8 shrink-0 place-items-center rounded-xl text-[12px] font-bold text-white"
            style={{
              background: `linear-gradient(140deg, ${current.accent}, ${current.accent}90)`,
              boxShadow: `0 8px 20px -10px ${current.accent}`,
            }}
          >
            {current.name.slice(0, 1)}
          </span>
          {!collapsed && (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-semibold text-fg">
                  {current.name}
                </span>
                <span className="block text-[10px] font-medium uppercase tracking-wider text-muted/80">
                  {current.plan}
                </span>
              </span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted transition group-data-[state=open]:rotate-180" />
            </>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[248px]">
        <DropdownMenuLabel>{t("nav.workspaces")}</DropdownMenuLabel>
        {workspaces.map((workspace) => (
          <DropdownMenuItem key={workspace.id} onClick={() => select(workspace.id)}>
            <span
              className="grid h-7 w-7 place-items-center rounded-lg text-[11px] font-bold text-white"
              style={{ background: `linear-gradient(140deg, ${workspace.accent}, ${workspace.accent}90)` }}
            >
              {workspace.name.slice(0, 1)}
            </span>
            <span className="flex-1">
              <span className="block text-[12.5px] font-semibold">{workspace.name}</span>
              <span className="block text-[10px] text-muted">{workspace.plan}</span>
            </span>
            {current.id === workspace.id && <Check className="h-3.5 w-3.5 text-[#8FE7CF]" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => toast.info("Workspace creation is available on the Business plan.")}
        >
          <Plus className="h-4 w-4" />
          Create workspace
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function UpgradeDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const plans = [
    { name: t("landing.pro"), price: "$12", features: [t("landing.proF1"), t("landing.proF2"), t("landing.proF3")] },
    { name: t("landing.team"), price: "$24", features: [t("landing.teamF1"), t("landing.teamF2"), t("landing.teamF5")] },
  ];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#F5B85C]" />
            {t("nav.upgrade")}
          </DialogTitle>
          <DialogDescription>{t("nav.upgradeBody")}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 px-6 pb-6 sm:grid-cols-2">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition hover:border-[#8075FF]/40"
            >
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold">{plan.name}</span>
                <span className="tabular text-sm font-bold text-fg">
                  {plan.price}
                  <span className="text-[10px] font-normal text-muted">/mo</span>
                </span>
              </div>
              <ul className="mt-3 space-y-1.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-1.5 text-[11.5px] text-muted">
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-[#65E6B4]" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button
                size="sm"
                variant="secondary"
                className="mt-4 w-full"
                onClick={() => {
                  window.localStorage.setItem("tf_plan", plan.name);
                  toast.success(`14-day ${plan.name} trial activated`);
                  onOpenChange(false);
                }}
              >
                {t("landing.ctaPro")}
              </Button>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function SidebarContent({
  collapsed,
  onToggleCollapse,
  onNavigate,
  isMobile,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onNavigate?: () => void;
  isMobile?: boolean;
}) {
  const pathname = usePathname();
  const { t } = useI18n();
  const { user, signOut } = useAuth();
  const { notifications } = useWorkspace();
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const unread = notifications.filter((item) => !item.read).length;

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <div className="flex h-full flex-col gap-4 p-3.5">
        <div className={cn("flex items-center justify-between gap-2 px-1 pt-1", collapsed && "justify-center")}>
          <Logo href="/dashboard" collapsed={collapsed} />
          {!isMobile && !collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={t("nav.collapse")}
              className="grid h-7 w-7 place-items-center rounded-lg text-muted/70 transition hover:bg-white/[0.07] hover:text-fg"
            >
              <ChevronsLeft className="h-4 w-4 rtl:rotate-180" />
            </button>
          )}
        </div>

        <WorkspaceSwitcher collapsed={collapsed} />

        <nav aria-label={t("nav.menu")} className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto no-scrollbar">
          {!collapsed && (
            <p className="px-2 pb-1 pt-2 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-muted/55">
              {t("nav.main")}
            </p>
          )}
          {primaryNav.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              label={t(item.labelKey)}
              icon={item.icon}
              collapsed={collapsed}
              active={isActive(item.href)}
              onNavigate={onNavigate}
            />
          ))}

          {!collapsed && (
            <p className="px-2 pb-1 pt-4 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-muted/55">
              {t("topbar.account")}
            </p>
          )}
          {collapsed && <div className="my-2 h-px w-full bg-white/10" />}
          {secondaryNav.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              label={t(item.labelKey)}
              icon={item.icon}
              collapsed={collapsed}
              active={isActive(item.href)}
              badge={item.badge === "notifications" ? unread : undefined}
              onNavigate={onNavigate}
            />
          ))}
        </nav>

        {!collapsed ? (
          <div className="card-sheen relative overflow-hidden rounded-2xl border border-[#8075FF]/25 bg-[linear-gradient(150deg,rgba(128,117,255,0.24),rgba(53,214,232,0.10))] p-3.5">
            <div className="pointer-events-none absolute -end-6 -top-8 h-20 w-20 rounded-full bg-[#8075FF]/40 blur-2xl" />
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#D8D4FF]">
              <Sparkles className="h-3.5 w-3.5" />
              {t("nav.upgrade")}
            </div>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-muted">{t("nav.upgradeBody")}</p>
            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between text-[9.5px] font-medium text-muted">
                <span>7 / 14 trial days</span>
                <span className="tabular">50%</span>
              </div>
              <Progress value={50} gradient="linear-gradient(90deg,#8075FF,#35D6E8)" />
            </div>
            <Button
              size="sm"
              variant="secondary"
              className="mt-3 h-8 w-full border-white/15 bg-white/10 text-[11.5px] hover:bg-white/15"
              onClick={() => setUpgradeOpen(true)}
            >
              {t("nav.upgradeCta")}
            </Button>
          </div>
        ) : (
          <button
            type="button"
            aria-label={t("nav.upgrade")}
            onClick={() => setUpgradeOpen(true)}
            className="mx-auto grid h-10 w-10 place-items-center rounded-xl border border-[#8075FF]/30 bg-[#8075FF]/15 text-[#C9C3FF] transition hover:bg-[#8075FF]/25"
          >
            <Sparkles className="h-4 w-4" />
          </button>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                "flex w-full items-center gap-2.5 rounded-2xl border border-transparent p-1.5 text-start transition hover:border-white/10 hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8075FF]/70",
                collapsed && "justify-center",
              )}
              aria-label={t("topbar.openMenu")}
            >
              <Avatar
                name={user.name}
                src={user.avatarUrl}
                color={user.avatarColor}
                size={34}
                status="online"
              />
              {!collapsed && (
                <>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-semibold text-fg">{user.name}</span>
                    <span className="block truncate text-[10.5px] text-muted">{user.jobTitle || user.email}</span>
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted" />
                </>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="top" className="w-[232px]">
            <DropdownMenuLabel>{user.email}</DropdownMenuLabel>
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
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive onClick={() => void signOut()}>
              <LogOut className="h-4 w-4" />
              {t("nav.signOut")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <UpgradeDialog open={upgradeOpen} onOpenChange={setUpgradeOpen} />
    </>
  );
}

export function DesktopSidebar({
  collapsed,
  onToggleCollapse,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
}) {
  const { t } = useI18n();
  return (
    <aside
      aria-label={t("nav.menu")}
      className={cn(
        "fixed bottom-4 start-4 top-4 z-40 hidden flex-col rounded-[26px] glass shadow-float transition-[width] duration-300 ease-smooth lg:flex",
        collapsed ? "w-[84px]" : "w-[264px]",
      )}
    >
      <SidebarContent collapsed={collapsed} onToggleCollapse={onToggleCollapse} />
      {collapsed && (
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={t("nav.expand")}
          className="absolute -end-3 top-16 hidden h-6 w-6 place-items-center rounded-full border border-white/15 bg-[#23253E] text-muted shadow-lg transition hover:text-fg lg:grid"
        >
          <ChevronsRight className="h-3.5 w-3.5 rtl:rotate-180" />
        </button>
      )}
    </aside>
  );
}

export function MobileSidebar({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#070814]/70 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content className="fixed inset-y-3 start-3 z-50 w-[272px] max-w-[85vw] overflow-hidden rounded-[26px] glass-strong shadow-float focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:slide-in-from-left-4 data-[state=closed]:slide-out-to-left-4 rtl:data-[state=open]:slide-in-from-right-4 rtl:data-[state=closed]:slide-out-to-right-4">
          <DialogPrimitive.Title className="sr-only">{t("nav.menu")}</DialogPrimitive.Title>
          <DialogPrimitive.Close
            aria-label={t("a11y.closeSidebar")}
            className="absolute end-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-white/10 hover:text-fg"
          >
            <X className="h-4 w-4" />
          </DialogPrimitive.Close>
          <SidebarContent
            collapsed={false}
            onToggleCollapse={() => onOpenChange(false)}
            onNavigate={() => onOpenChange(false)}
            isMobile
          />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
