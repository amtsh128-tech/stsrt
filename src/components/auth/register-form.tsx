"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/switch";
import { FieldError, Input, Label } from "@/components/ui/field";
import { useI18n } from "@/components/providers/i18n-provider";
import { apiRequest } from "@/lib/fetcher";
import { cn } from "@/lib/utils";

const schema = z
  .object({
    name: z.string().trim().min(2, "auth.errName"),
    email: z.string().trim().email("auth.errEmail"),
    password: z.string().min(8, "auth.errPasswordMin"),
    confirmPassword: z.string(),
    terms: z.boolean(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "auth.errMismatch",
  })
  .refine((values) => values.terms, { path: ["terms"], message: "auth.errTerms" });

type Values = z.infer<typeof schema>;

function strengthOf(password: string) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.min(4, score);
}

export function RegisterForm() {
  const router = useRouter();
  const { t } = useI18n();
  const [showPassword, setShowPassword] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
  });

  const password = watch("password");
  const score = useMemo(() => strengthOf(password ?? ""), [password]);
  const strengthLabel = [t("auth.strengthWeak"), t("auth.strengthWeak"), t("auth.strengthFair"), t("auth.strengthGood"), t("auth.strengthStrong")][score];
  const strengthColors = ["#FF7296", "#FF7296", "#F5B85C", "#8075FF", "#65E6B4"];

  const onSubmit = async (values: Values) => {
    setFormError(null);
    try {
      await apiRequest("/api/auth/register", {
        method: "POST",
        json: { name: values.name, email: values.email, password: values.password },
      });
      setRegisteredEmail(values.email);
      toast.success(t("auth.accountCreated"));
    } catch (error) {
      const code = error instanceof Error ? error.message : "";
      if (code === "email_taken") {
        setError("email", { message: "auth.errEmailTaken" });
        setFormError(t("auth.errEmailTaken"));
      } else {
        setFormError(t("common.error"));
      }
    }
  };

  if (registeredEmail) {
    return (
      <div className="animate-scale-in panel rounded-4xl p-7 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#65E6B4]/14 text-[#8AEDC7]">
          <CheckCircle2 className="h-7 w-7" />
        </span>
        <h1 className="mt-5 text-[24px] font-bold tracking-[-0.03em] text-fg">
          {t("auth.checkEmailTitle")}
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-muted">
          {t("auth.checkEmailBody", { email: registeredEmail })}
        </p>
        <Button
          className="mt-6 w-full"
          size="lg"
          onClick={() => {
            router.push("/dashboard");
            router.refresh();
          }}
        >
          {t("auth.continueToApp")}
          <ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </Button>
        <p className="mt-3 text-[11px] text-muted/70">{t("auth.verifyNote")}</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <div className="mb-7">
        <h1 className="text-[28px] font-bold tracking-[-0.035em] text-fg sm:text-[32px]">
          {t("auth.registerTitle")}
        </h1>
        <p className="mt-2 text-[13px] text-muted">{t("auth.registerSubtitle")}</p>
      </div>

      <div className="panel rounded-4xl p-6 sm:p-7">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="name">{t("auth.fullName")}</Label>
            <div className="relative">
              <UserRound className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70" />
              <Input
                id="name"
                autoComplete="name"
                placeholder={t("auth.namePlaceholder")}
                className="ps-9"
                aria-invalid={Boolean(errors.name)}
                {...register("name")}
              />
            </div>
            {errors.name && <FieldError>{t("auth.errName")}</FieldError>}
          </div>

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
            <Label htmlFor="password">{t("auth.password")}</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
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
            {password ? (
              <div className="flex items-center gap-2 pt-1">
                <div className="flex flex-1 gap-1">
                  {[0, 1, 2, 3].map((index) => (
                    <span
                      key={index}
                      className="h-1 flex-1 rounded-full transition-colors duration-300"
                      style={{
                        background: index < score ? strengthColors[score] : "rgba(255,255,255,0.1)",
                      }}
                    />
                  ))}
                </div>
                <span
                  className="w-14 text-end text-[10.5px] font-semibold"
                  style={{ color: strengthColors[score] }}
                >
                  {strengthLabel}
                </span>
              </div>
            ) : null}
            {errors.password && <FieldError>{t("auth.errPasswordMin")}</FieldError>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword">{t("auth.confirmPassword")}</Label>
            <Input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder={t("auth.passwordPlaceholder")}
              aria-invalid={Boolean(errors.confirmPassword)}
              {...register("confirmPassword")}
            />
            {errors.confirmPassword && <FieldError>{t("auth.errMismatch")}</FieldError>}
          </div>

          <Controller
            control={control}
            name="terms"
            render={({ field }) => (
              <div>
                <label className="flex cursor-pointer items-start gap-2.5 text-[12px] leading-relaxed text-muted">
                  <Checkbox
                    className="mt-0.5"
                    checked={field.value}
                    onCheckedChange={(value) => field.onChange(value === true)}
                  />
                  {t("auth.terms")}
                </label>
                {errors.terms && <FieldError>{t("auth.errTerms")}</FieldError>}
              </div>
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

          <Button type="submit" className={cn("w-full")} size="lg" loading={isSubmitting}>
            {isSubmitting ? t("auth.creating") : t("auth.createAccount")}
            {!isSubmitting && <ArrowRight className="h-4 w-4 rtl:rotate-180" />}
          </Button>
        </form>
      </div>

      <p className="mt-6 text-center text-[12.5px] text-muted">
        {t("auth.haveAccount")}{" "}
        <Link href="/login" className="font-semibold text-[#C9C3FF] hover:text-white">
          {t("auth.signInLink")}
        </Link>
      </p>
    </div>
  );
}
