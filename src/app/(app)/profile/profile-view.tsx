"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Check,
  KeyRound,
  Loader2,
  Mail,
  ShieldAlert,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { FieldError, Input, Label } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useI18n } from "@/components/providers/i18n-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { TIMEZONES } from "@/lib/constants";
import { apiRequest } from "@/lib/fetcher";
import { formatDate, formatNumber } from "@/lib/utils";

export function ProfileView() {
  const { t, locale } = useI18n();
  const { user, updateProfile } = useAuth();
  const { tasks } = useWorkspace();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [jobTitle, setJobTitle] = useState(user.jobTitle);
  const [timezone, setTimezone] = useState(user.timezone);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePhrase, setDeletePhrase] = useState("");
  const [deleting, setDeleting] = useState(false);

  const stats = useMemo(() => {
    const completed = tasks.filter((task) => task.status === "COMPLETED").length;
    const projects = new Set(tasks.map((task) => task.categoryId).filter(Boolean)).size;
    const daysActive = Math.max(
      1,
      Math.round((Date.now() - new Date(user.createdAt).getTime()) / 86400000),
    );
    return { completed, projects, daysActive };
  }, [tasks, user.createdAt]);

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      toast.error(t("auth.errName"));
      return;
    }
    setSavingProfile(true);
    const updated = await updateProfile({ name: name.trim(), email, jobTitle, timezone });
    setSavingProfile(false);
    if (updated) toast.success(t("profile.saved"));
  };

  const uploadAvatar = (file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      toast.error(t("profile.uploadError"));
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const value = String(reader.result);
      await updateProfile({ avatarUrl: value });
      toast.success(t("profile.uploadSuccess"));
    };
    reader.readAsDataURL(file);
  };

  const changePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setPasswordError(null);
    if (newPassword.length < 8) {
      setPasswordError(t("auth.errPasswordMin"));
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(t("auth.errMismatch"));
      return;
    }
    setSavingPassword(true);
    try {
      await apiRequest("/api/me/password", {
        method: "POST",
        json: { currentPassword, newPassword, confirmPassword },
      });
      toast.success(t("profile.passwordUpdated"));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setPasswordError(t("profile.wrongPassword"));
    } finally {
      setSavingPassword(false);
    }
  };

  const deleteAccount = async () => {
    if (deletePhrase !== t("profile.deletePhrase")) return;
    setDeleting(true);
    try {
      await apiRequest("/api/me/delete", { method: "DELETE" });
      toast.success(t("profile.accountDeleted"));
      router.push("/login");
      router.refresh();
    } catch {
      toast.error(t("common.error"));
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4 pb-8">
      <PageHeader eyebrow={t("topbar.account")} title={t("profile.title")} subtitle={t("profile.subtitle")} />

      <div className="grid gap-3 xl:grid-cols-[300px_1fr]">
        <Card className="relative overflow-hidden p-5">
          <div className="pointer-events-none absolute -end-10 -top-12 h-36 w-36 rounded-full bg-[#8075FF]/25 blur-3xl" />
          <div className="relative flex flex-col items-center text-center">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="group relative rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8075FF]/70"
              aria-label={t("profile.changeAvatar")}
            >
              <Avatar name={user.name} src={user.avatarUrl} color={user.avatarColor} size={92} ring />
              <span className="absolute inset-0 grid place-items-center rounded-full bg-[#070814]/60 opacity-0 transition group-hover:opacity-100">
                <Camera className="h-6 w-6 text-white" />
              </span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) uploadAvatar(file);
                event.target.value = "";
              }}
            />
            <h2 className="mt-3 text-[16px] font-semibold tracking-tight text-fg">{user.name}</h2>
            <p className="text-[11.5px] text-muted">{user.jobTitle || t("profile.jobTitle")}</p>
            <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] text-muted">
              <Mail className="h-2.5 w-2.5" />
              {user.email}
            </span>

            <div className="mt-3 flex gap-1.5">
              <Button size="sm" variant="secondary" onClick={() => fileRef.current?.click()}>
                <Camera className="h-3.5 w-3.5" />
                {t("profile.changeAvatar")}
              </Button>
              {user.avatarUrl && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    await updateProfile({ avatarUrl: null });
                    toast.success(t("profile.saved"));
                  }}
                >
                  {t("profile.removeAvatar")}
                </Button>
              )}
            </div>
            <p className="mt-1.5 text-[9.5px] text-muted/60">{t("profile.uploadHint")}</p>

            <div className="mt-5 grid w-full grid-cols-3 gap-2 border-t border-white/[0.07] pt-4">
              {[
                { label: t("profile.tasksDone"), value: stats.completed },
                { label: t("profile.activeProjects"), value: stats.projects },
                { label: t("profile.daysActive"), value: stats.daysActive },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="tabular text-[17px] font-bold leading-none text-fg">
                    {formatNumber(stat.value, locale)}
                  </p>
                  <p className="mt-1 text-[8.5px] uppercase tracking-wider text-muted">{stat.label}</p>
                </div>
              ))}
            </div>

            <p className="mt-3 text-[9.5px] text-muted/60">
              {t("profile.memberSince", {
                date: formatDate(user.createdAt, locale, { month: "long", year: "numeric" }),
              })}
            </p>
          </div>
        </Card>

        <div className="space-y-3">
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-[#8075FF]/25 bg-[#8075FF]/12 text-[#C9C3FF]">
                <UserRound className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-[13.5px] font-semibold text-fg">{t("profile.personal")}</h2>
                <p className="text-[10.5px] text-muted">{t("profile.personalSub")}</p>
              </div>
            </div>

            <form onSubmit={saveProfile} className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="profile-name">{t("profile.fullName")}</Label>
                <Input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="profile-email">{t("profile.email")}</Label>
                <Input
                  id="profile-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="profile-job">{t("profile.jobTitle")}</Label>
                <Input id="profile-job" value={jobTitle} onChange={(event) => setJobTitle(event.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>{t("profile.timezone")}</Label>
                <Select value={timezone} onValueChange={setTimezone}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIMEZONES.map((zone) => (
                      <SelectItem key={zone} value={zone}>
                        {zone.replace("_", " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2 sm:col-span-2">
                <Button type="submit" loading={savingProfile}>
                  <Check className="h-4 w-4" />
                  {t("common.saveChanges")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setName(user.name);
                    setEmail(user.email);
                    setJobTitle(user.jobTitle);
                    setTimezone(user.timezone);
                  }}
                >
                  {t("common.reset")}
                </Button>
              </div>
            </form>
          </Card>

          <Card className="p-5" id="security">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-[#35D6E8]/25 bg-[#35D6E8]/12 text-[#7FE7F2]">
                <KeyRound className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-[13.5px] font-semibold text-fg">{t("profile.security")}</h2>
                <p className="text-[10.5px] text-muted">{t("profile.securitySub")}</p>
              </div>
            </div>

            <form onSubmit={changePassword} className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="current-password">{t("profile.currentPassword")}</Label>
                <Input
                  id="current-password"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="new-password">{t("profile.newPassword")}</Label>
                <Input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="confirm-password">{t("profile.confirmPassword")}</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                />
              </div>
              {passwordError && (
                <div className="sm:col-span-3">
                  <FieldError>{passwordError}</FieldError>
                </div>
              )}
              <div className="sm:col-span-3">
                <Button type="submit" variant="secondary" loading={savingPassword}>
                  {savingPassword && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {t("profile.updatePassword")}
                </Button>
              </div>
            </form>
          </Card>

          <Card className="border-[#FF7296]/25 p-5">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-[#FF7296]/25 bg-[#FF7296]/12 text-[#FF9BB1]">
                <ShieldAlert className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-[13.5px] font-semibold text-fg">{t("profile.danger")}</h2>
                <p className="text-[10.5px] text-muted">{t("profile.dangerSub")}</p>
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-muted">{t("profile.deleteAccountBody")}</p>
            <Button variant="destructive" size="sm" className="mt-3" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="h-3.5 w-3.5" />
              {t("profile.deleteAccountBtn")}
            </Button>
          </Card>
        </div>
      </div>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>{t("profile.deleteAccount")}</DialogTitle>
            <DialogDescription>{t("profile.deleteAccountBody")}</DialogDescription>
          </DialogHeader>
          <DialogBody className="space-y-2">
            <Label htmlFor="delete-confirm">{t("profile.deleteConfirm")}</Label>
            <Input
              id="delete-confirm"
              value={deletePhrase}
              onChange={(event) => setDeletePhrase(event.target.value)}
              placeholder={t("profile.deletePhrase")}
            />
          </DialogBody>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="destructive"
              loading={deleting}
              disabled={deletePhrase !== t("profile.deletePhrase")}
              onClick={() => void deleteAccount()}
            >
              {t("profile.deleteAccountBtn")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
