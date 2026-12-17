"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, Eye, EyeOff, Github, Lock, Mail, Sparkles, Zap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/switch";
import { FieldError, Input, Label } from "@/components/ui/field";
import { useI18n } from "@/components/providers/i18n-provider";
import { apiRequest } from "@/lib/fetcher";
import type { PublicUser, UserSettings } from "@/lib/types";

const schema = z.object({
  email: z.string().trim().min(1, "auth.errEmail").email("auth.errEmail"),
  password: z.string().min(1, "auth.errPasswordMin"),
  remember: z.boolean(),
});

type Values = z.infer<typeof schema>;

interface Response {
  user: PublicUser;
  settings: UserSettings;
}

export function LoginForm() {
  const router = useRouter();
  const { t } = useI18n();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [demoLoading, setDemoLoading] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "", remember: true },
  });

  const onSubmit = async (values: Values) => {
    setFormError(null);
    try {
      const result = await apiRequest<Response>("/api/auth/login", {
        method: "POST",
        json: values,
      });
      toast.success(t("auth.welcomeBack", { name: result.user.name.split(" ")[0] }));
      router.push("/dashboard");
      router.refresh();
    } catch {
      setFormError(t("auth.errInvalid"));
    }
  };

  const startDemo = async () => {
    setDemoLoading(true);
    setFormError(null);
    try {
      await apiRequest<Response>("/api/auth/demo", { method: "POST" });
      toast.success(t("auth.demoSuccess"));
      router.push("/dashboard");
      router.refresh();
    } catch {
      toast.error(t("common.error"));
      setDemoLoading(false);
    }
  };

  return (
    <div className="animate-fade-up">
      <div className="mb-7">
        <h1 className="text-[28px] font-bold tracking-[-0.035em] text-fg sm:text-[32px]">
          {t("auth.signInTitle")}
        </h1>
        <p className="mt-2 text-[13px] text-muted">{t("auth.signInSubtitle")}</p>
      </div>

      <div className="panel rounded-4xl p-6 sm:p-7">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="email">{t("auth.email")}</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70" />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder={t("auth.emailPlaceholder")}
                className="ps-9"
                aria-invalid={Boolean(errors.email)}
                {...register("email")}
              />
            </div>
            {errors.email && <FieldError>{t("auth.errEmail")}</FieldError>}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">{t("auth.password")}</Label>
              <Link
                href="/forgot-password"
                className="text-[11.5px] font-medium text-[#C9C3FF] transition hover:text-[#E4E1FF]"
              >
                {t("auth.forgotPassword")}
              </Link>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder={t("auth.passwordPlaceholder")}
                className="px-9"
                aria-invalid={Boolean(errors.password)}
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? t("common.close") : t("common.open")}
                className="absolute end-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-muted transition hover:bg-white/[0.07] hover:text-fg"
              >
                {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
            {errors.password && <FieldError>{t("auth.errPasswordMin")}</FieldError>}
          </div>

          <Controller
            control={control}
            name="remember"
            render={({ field }) => (
              <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px] text-muted">
                <Checkbox checked={field.value} onCheckedChange={(value) => field.onChange(value === true)} />
                {t("auth.rememberMe")}
              </label>
            )}
          />

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-[#FF7296]/30 bg-[#FF7296]/10 px-3 py-2 text-[12px] font-medium text-[#FF9BB1]"
            >
              {formError}
            </div>
          )}

          <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
            {isSubmitting ? t("auth.signingIn") : t("auth.signIn")}
            {!isSubmitting && <ArrowRight className="h-4 w-4 rtl:rotate-180" />}
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-white/10" />
          <span className="text-[10.5px] uppercase tracking-wider text-muted/70">
            {t("auth.orContinueWith")}
          </span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <Button
            type="button"
            variant="secondary"
            onClick={() => toast.info(t("auth.socialHint"))}
          >
            <GoogleIcon />
            {t("auth.google")}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => toast.info(t("auth.socialHint"))}
          >
            <Github className="h-4 w-4" />
            {t("auth.github")}
          </Button>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-3xl border border-[#8075FF]/25 bg-[linear-gradient(120deg,rgba(128,117,255,0.16),rgba(53,214,232,0.08))] p-4">
        <button
          type="button"
          onClick={() => void startDemo()}
          disabled={demoLoading}
          className="group flex w-full items-center gap-3 text-start disabled:opacity-70"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#8075FF]/22 text-[#C9C3FF] transition group-hover:bg-[#8075FF]/32">
            {demoLoading ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#C9C3FF]/40 border-t-[#C9C3FF]" />
            ) : (
              <Zap className="h-4 w-4" />
            )}
          </span>
          <span className="flex-1">
            <span className="flex items-center gap-1.5 text-[13px] font-semibold text-fg">
              {demoLoading ? t("auth.demoLoading") : t("auth.demoCta")}
              {!demoLoading && <Sparkles className="h-3 w-3 text-[#F5B85C]" />}
            </span>
            <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">
              {t("auth.demoHint")}
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-fg rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
        </button>
      </div>

      <p className="mt-6 text-center text-[12.5px] text-muted">
        {t("auth.noAccount")}{" "}
        <Link href="/register" className="font-semibold text-[#C9C3FF] hover:text-white">
          {t("auth.createAccountLink")}
        </Link>
      </p>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z"
      />
    </svg>
  );
}
