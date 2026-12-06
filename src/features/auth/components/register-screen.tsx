"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useForm, Controller, type DefaultValues } from "react-hook-form";
import { AuthFormFrame } from "@/components/layout/auth-form-frame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Stepper } from "@/components/ui/stepper";
import { clientEnv } from "@/lib/env";
import { SAFE_REGISTER_MESSAGE } from "@/features/auth/lib/safe-messages";
import { buildPasswordRules } from "@/features/auth/lib/password-rules";
import {
  cameroonCityLabel,
  useCameroonCitiesOptions,
  useCameroonDistrictsOptions,
} from "@/features/auth/hooks/use-cameroon-location-options";
import {
  registerClientSchema,
  type RegisterClientValues,
} from "@/features/auth/schemas/auth";
import { bffRegister } from "@/features/auth/api/auth-bff";
import { parseOtpMeta, useAuthFlowStore } from "@/features/auth/store/auth-flow";
import { Link, useRouter } from "@/navigation";
import { sanitizeAuthReturnPath } from "@/features/auth/lib/post-auth-redirect";
import { saveClientContactPhone } from "@/features/client-journey/lib/client-contact-phone";

const REGISTER_STEPS = ["identity", "location", "security", "consent"] as const;

const FIELDS_BY_STEP: (keyof RegisterClientValues)[][] = [
  ["display_name", "email", "phone"],
  ["city", "district"],
  ["password", "confirmPassword"],
  ["terms", "privacy"],
];

export function RegisterScreen() {
  const t = useTranslations("Auth");
  const router = useRouter();
  const reduced = useReducedMotion();
  const [role, setRole] = useState<"client" | "technician">("client");
  const [step, setStep] = useState(0);
  const [banner, setBanner] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const setPendingEmail = useAuthFlowStore((s) => s.setPendingEmail);
  const setPendingPhone = useAuthFlowStore((s) => s.setPendingPhone);
  const setRegisterRole = useAuthFlowStore((s) => s.setRegisterRole);
  const setOtpMeta = useAuthFlowStore((s) => s.setOtpMeta);
  const setOtpPurpose = useAuthFlowStore((s) => s.setOtpPurpose);
  const setReturnTo = useAuthFlowStore((s) => s.setReturnTo);
  const searchParams = useSearchParams();
  const returnTo = sanitizeAuthReturnPath(searchParams.get("next"));

  useEffect(() => {
    if (returnTo) setReturnTo(returnTo);
  }, [returnTo, setReturnTo]);

  const stepLabels = useMemo(
    () => REGISTER_STEPS.map((key) => t(`registerSteps.${key}`)),
    [t],
  );

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<RegisterClientValues>({
    resolver: zodResolver(registerClientSchema),
    mode: "onBlur",
    defaultValues: {
      display_name: "",
      email: "",
      phone: "",
      city: "douala",
      district: "",
      password: "",
      confirmPassword: "",
      terms: false,
      privacy: false,
    } as DefaultValues<RegisterClientValues>,
  });

  const password = watch("password");
  const email = watch("email");
  const city = watch("city");
  const cityOptions = useCameroonCitiesOptions();
  const districtOptions = useCameroonDistrictsOptions(city);
  const lastStep = REGISTER_STEPS.length - 1;

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      const response = await bffRegister({
        email: values.email.trim(),
        password: values.password,
        display_name: values.display_name,
        role,
        city: cameroonCityLabel(values.city),
        district: values.district,
        captcha_token: clientEnv.NEXT_PUBLIC_AUTH_CAPTCHA_TOKEN,
      });
      setPendingEmail(values.email.trim());
      setPendingPhone(values.phone);
      saveClientContactPhone(values.phone);
      setRegisterRole(role);
      setOtpPurpose("verify_email");
      setOtpMeta(parseOtpMeta(response.otp));
      setBanner(SAFE_REGISTER_MESSAGE);
      router.push("/verification-email");
    } catch (error) {
      if ((error as Error).message === "REGISTER_CONFLICT") {
        setServerError(SAFE_REGISTER_MESSAGE);
        setBanner(SAFE_REGISTER_MESSAGE);
        return;
      }
      setServerError((error as Error).message);
    }
  });

  async function goNext() {
    setServerError(null);
    const fields = FIELDS_BY_STEP[step] ?? [];
    if (!(await trigger(fields))) return;
    setStep((s) => Math.min(lastStep, s + 1));
  }

  function goBack() {
    setServerError(null);
    setStep((s) => Math.max(0, s - 1));
  }

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="w-full"
    >
      <AuthFormFrame className="mx-auto w-full max-w-2xl">
        <div className="w-full space-y-3 pt-1 text-center">
          <h1 className="text-[1.75rem] font-bold leading-snug text-ink-primary sm:text-3xl lg:text-[2rem]">
            {t("registerTitle")}
          </h1>
          <p className="text-base leading-relaxed text-muted sm:text-[1.0625rem]">
            {returnTo?.startsWith("/declarer")
              ? t("registerSubtitleDeclare")
              : t("registerSubtitle")}
          </p>
        </div>

        <div className="mt-6 w-full sm:mt-8">
          <Stepper
            steps={stepLabels}
            currentIndex={step}
            variant="spread"
            fieldSize="lg"
          />
        </div>

        <div className="mt-6 w-full sm:mt-8">
          <SegmentedControl
            className="w-full max-w-none"
            fieldSize="lg"
            ariaLabel={t("registerRoleLabel")}
            value={role}
            onChange={(value) => {
              setRole(value);
              setRegisterRole(value);
            }}
            options={[
              { value: "client", label: t("registerClient") },
              { value: "technician", label: t("registerTechnician") },
            ]}
          />
        </div>

        {banner ? (
          <p className="mt-4 rounded-[var(--radius-md)] bg-brand-surface px-4 py-3 text-center text-sm text-ink-primary">
            {banner}
          </p>
        ) : null}

        <form
          className="mt-6 flex w-full flex-col sm:mt-8"
          onSubmit={onSubmit}
          noValidate
        >
          <h2 className="sr-only">{stepLabels[step]}</h2>

          {step === 0 ? (
            <div className="space-y-5">
              <Input
                fieldSize="lg"
                label={
                  role === "client" ? t("displayNameClient") : t("displayNameTechnician")
                }
                error={errors.display_name?.message}
                autoComplete="name"
                {...register("display_name")}
              />
              <Input
                fieldSize="lg"
                label={t("emailLabel")}
                type="email"
                autoComplete="email"
                error={errors.email?.message}
                {...register("email")}
              />
              <Input
                fieldSize="lg"
                label={t("phoneLabel")}
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                error={errors.phone?.message}
                {...register("phone")}
              />
            </div>
          ) : null}

          {step === 1 ? (
            <div className="space-y-5">
              <Controller
                control={control}
                name="city"
                render={({ field }) => (
                  <Select
                    fieldSize="lg"
                    label={t("cityLabel")}
                    value={field.value}
                    error={errors.city?.message}
                    onChange={(e) => {
                      field.onChange(e.target.value);
                      setValue("district", "", { shouldValidate: false });
                    }}
                  >
                    <option value="">{t("cityPlaceholder")}</option>
                    {cityOptions.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </Select>
                )}
              />
              <Select
                fieldSize="lg"
                label={t("districtLabel")}
                value={watch("district")}
                disabled={!city || districtOptions.length === 0}
                onChange={(e) =>
                  setValue("district", e.target.value, { shouldValidate: true })
                }
                error={errors.district?.message}
              >
                <option value="">{t("districtPlaceholder")}</option>
                {districtOptions.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </Select>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-5">
              <PasswordInput
                fieldSize="lg"
                label={t("passwordLabel")}
                value={password}
                onChange={(v) => setValue("password", v, { shouldValidate: true })}
                rules={buildPasswordRules(password, email)}
                error={errors.password?.message}
                autoComplete="new-password"
              />
              <PasswordInput
                fieldSize="lg"
                label={t("confirmPasswordLabel")}
                value={watch("confirmPassword")}
                onChange={(v) =>
                  setValue("confirmPassword", v, { shouldValidate: true })
                }
                error={errors.confirmPassword?.message}
                autoComplete="new-password"
              />
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-5">
              <Controller
                control={control}
                name="terms"
                render={({ field }) => (
                  <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed sm:text-base">
                    <input
                      type="checkbox"
                      className="mt-1 size-5 shrink-0"
                      checked={field.value === true}
                      onChange={(e) => field.onChange(e.target.checked ? true : false)}
                    />
                    <span>{t("termsConsent")}</span>
                  </label>
                )}
              />
              {errors.terms ? (
                <p className="text-[0.75rem] text-error">{errors.terms.message}</p>
              ) : null}
              <Controller
                control={control}
                name="privacy"
                render={({ field }) => (
                  <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed sm:text-base">
                    <input
                      type="checkbox"
                      className="mt-1 size-5 shrink-0"
                      checked={field.value === true}
                      onChange={(e) => field.onChange(e.target.checked ? true : false)}
                    />
                    <span>{t("privacyConsent")}</span>
                  </label>
                )}
              />
              {errors.privacy ? (
                <p className="text-[0.75rem] text-error">{errors.privacy.message}</p>
              ) : null}
            </div>
          ) : null}

          {serverError ? (
            <p className="mt-4 text-center text-sm text-error sm:text-base" role="alert">
              {serverError}
            </p>
          ) : null}

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
            {step > 0 ? (
              <Button
                type="button"
                variant="secondary"
                size="lg"
                fullWidth
                className="sm:flex-1"
                onClick={goBack}
              >
                {t("registerBack")}
              </Button>
            ) : null}
            {step < lastStep ? (
              <Button
                type="button"
                size="lg"
                fullWidth
                className="sm:flex-1"
                onClick={() => void goNext()}
              >
                {t("registerContinue")}
              </Button>
            ) : (
              <Button
                type="submit"
                size="lg"
                fullWidth
                className="sm:flex-1"
                loading={isSubmitting}
                disabled={isSubmitting}
              >
                {t("registerSubmit")}
              </Button>
            )}
          </div>
        </form>

        <p className="mt-8 pt-4 text-center text-sm text-muted sm:text-base lg:mt-10 lg:pt-6">
          {t("hasAccount")}{" "}
          <Link
            href={
              returnTo
                ? `/connexion?next=${encodeURIComponent(returnTo)}`
                : "/connexion"
            }
            className="font-semibold text-brand-strong"
          >
            {t("loginTitle")}
          </Link>
        </p>
      </AuthFormFrame>
    </motion.div>
  );
}