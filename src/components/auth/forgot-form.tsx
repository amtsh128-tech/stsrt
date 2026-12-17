"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, ArrowRight, Mail, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/field";
import { useI18n } from "@/components/providers/i18n-provider";
import { apiRequest } from "@/lib/fetcher";

const schema = z.object({
  email: z.string().trim().min(1, "auth.errEmail").email("auth.errEmail"),
});

type Values = z.infer<typeof schema>;

export function ForgotForm() {
  const { t } = useI18n();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "" } });

  const onSubmit = async (values: Values) => {
    try {
      await apiRequest("/api/auth/forgot", { method: "POST", json: values });
    } catch {
      /* the endpoint responds generically; the confirmation state is intentional */
    }
    setSentTo(values.email);
  };

  if (sentTo) {
    return (
      <div className="animate-scale-in panel rounded-4xl p-7 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#8075FF]/16 text-[#C9C3FF]">
          <MailCheck className="h-7 w-7" />
        </span>
        <h1 className="mt-5 text-[24px] font-bold tracking-[-0.03em] text-fg">
          {t("auth.resetSentTitle")}
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-muted">
          {t("auth.resetSentBody", { email: sentTo })}
        </p>
        <Button asChild variant="secondary" className="mt-6 w-full" size="lg">
          <Link href="/login">
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            {t("auth.backToSignIn")}
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <div className="mb-7">
        <h1 className="text-[28px] font-bold tracking-[-0.035em] text-fg sm:text-[32px]">
          {t("auth.forgotTitle")}
        </h1>
        <p className="mt-2 text-[13px] text-muted">{t("auth.forgotSubtitle")}</p>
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

          <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
            {isSubmitting ? t("auth.sending") : t("auth.sendReset")}
            {!isSubmitting && <ArrowRight className="h-4 w-4 rtl:rotate-180" />}
          </Button>
        </form>
      </div>

      <p className="mt-6 text-center text-[12.5px] text-muted">
        {t("auth.remembered")}{" "}
        <Link href="/login" className="font-semibold text-[#C9C3FF] hover:text-white">
          {t("auth.signInLink")}
        </Link>
      </p>
    </div>
  );
}
