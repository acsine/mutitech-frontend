"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion, useReducedMotion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  useForm,
  Controller,
  type DefaultValues,
  type Resolver,
} from "react-hook-form";
import { AuthFormFrame } from "@/components/layout/auth-form-frame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CameroonPhoneInput } from "@/components/ui/cameroon-phone-input";
import { PasswordInput } from "@/components/ui/password-input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { CityCombobox } from "@/features/geo/components/city-combobox";
import { Stepper } from "@/components/ui/stepper";
import { clientEnv } from "@/lib/env";
import { SAFE_REGISTER_MESSAGE } from "@/features/auth/lib/safe-messages";
import { buildPasswordRules } from "@/features/auth/lib/password-rules";
import {
  cameroonCityLabel,
  useCameroonDistrictsOptions,
} from "@/features/auth/hooks/use-cameroon-location-options";
import {
  registerClientSchema,
  registerTechnicianSchema,
  type RegisterClientValues,
  type RegisterTechnicianValues,
} from "@/features/auth/schemas/auth";
import { bffLogin, bffRegister } from "@/features/auth/api/auth-bff";
import { navigateAfterAuth } from "@/features/auth/lib/navigate-after-auth";
import { resolveAfterAuth } from "@/features/auth/lib/post-auth-redirect";
import { resolveAuthNavigationLocale } from "@/lib/i18n/app-locale";
import { RegisterTechnicianProfessionStep } from "@/features/auth/components/register-technician-profession-step";
import { RegisterTechnicianZoneStep } from "@/features/auth/components/register-technician-zone-step";
import { RegisterTechnicianDocumentsStep } from "@/features/auth/components/register-technician-documents-step";
import { seedTechnicianCandidatureDraft } from "@/features/auth/lib/seed-technician-candidature-draft";
import { CAMEROON_CITIES } from "@/lib/referential/cameroon-cities";
import { parseOtpMeta, useAuthFlowStore } from "@/features/auth/store/auth-flow";
import { Link, useRouter } from "@/navigation";
import { sanitizeAuthReturnPath } from "@/features/auth/lib/post-auth-redirect";
import { saveClientContactPhone } from "@/features/client-journey/lib/client-contact-phone";

const CLIENT_STEP_KEYS = ["identity", "location", "security", "consent"] as const;
const TECH_STEP_KEYS = [
  "identity",
  "location",
  "zone",
  "profession",
  "documents",
  "security",
  "consent",
] as const;

const CLIENT_FIELDS_BY_STEP: (keyof RegisterClientValues)[][] = [
  ["display_name", "email", "phone"],
  ["city", "district"],
  ["password", "confirmPassword"],
  ["terms", "privacy"],
];

const TECH_FIELDS_BY_STEP: (keyof RegisterTechnicianValues)[][] = [
  ["display_name", "email", "phone"],
  ["city", "district"],
  ["latitude", "longitude", "radiusKm"],
  ["specialtyIds", "yearsExperience", "bio"],
  [],
  ["password", "confirmPassword"],
  ["terms", "privacy"],
];

type RegisterRole = "client" | "technician";

type RegisterScreenFormProps = {
  role: RegisterRole;
  returnTo: string | null;
  onRoleChange: (role: RegisterRole) => void;
};

function RegisterScreenForm({ role, returnTo, onRoleChange }: RegisterScreenFormProps) {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [banner, setBanner] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const setPendingEmail = useAuthFlowStore((s) => s.setPendingEmail);
  const setPendingPhone = useAuthFlowStore((s) => s.setPendingPhone);
  const setRegisterRole = useAuthFlowStore((s) => s.setRegisterRole);
  const setOtpMeta = useAuthFlowStore((s) => s.setOtpMeta);
  const setOtpPurpose = useAuthFlowStore((s) => s.setOtpPurpose);

  const stepKeys = role === "technician" ? TECH_STEP_KEYS : CLIENT_STEP_KEYS;

  const stepLabels = useMemo(
    () => stepKeys.map((key) => t(`registerSteps.${key}`)),
    [stepKeys, t],
  );

  const resolver = useMemo((): Resolver<RegisterTechnicianValues> => {
    const schema =
      role === "technician" ? registerTechnicianSchema : registerClientSchema;
    return zodResolver(schema) as unknown as Resolver<RegisterTechnicianValues>;
  }, [role]);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<RegisterTechnicianValues>({
    resolver,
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
      bio: "",
      specialtyIds: [],
      yearsExperience: 0,
      radiusKm: 10,
      latitude: CAMEROON_CITIES.find((c) => c.id === "douala")?.latitude ?? 4.0511,
      longitude: CAMEROON_CITIES.find((c) => c.id === "douala")?.longitude ?? 9.7679,
    } as DefaultValues<RegisterTechnicianValues>,
  });

  const password = watch("password");
  const email = watch("email");
  const city = watch("city");
  const [pickedCityName, setPickedCityName] = useState("");
  const districtOptions = useCameroonDistrictsOptions(city, pickedCityName || undefined);
  const lastStep = stepKeys.length - 1;

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      if (role === "technician") {
        const regFiles = useAuthFlowStore.getState().technicianRegistrationFiles;
        if (!regFiles.photo || !regFiles.identityFront || !regFiles.identityBack) {
          setServerError(t("registerDocumentsRequired"));
          return;
        }
        const parsed = registerTechnicianSchema.safeParse(values);
        if (!parsed.success) return;
        const cityRef = CAMEROON_CITIES.find((c) => c.id === parsed.data.city);
        seedTechnicianCandidatureDraft({
          ...parsed.data,
          latitude: cityRef?.latitude ?? parsed.data.latitude,
          longitude: cityRef?.longitude ?? parsed.data.longitude,
        });
      }
      const response = await bffRegister({
        email: values.email.trim(),
        password: values.password,
        display_name: values.display_name,
        role,
        city: cameroonCityLabel(values.city),
        district: values.district,
        captcha_token: clientEnv.NEXT_PUBLIC_AUTH_CAPTCHA_TOKEN,
        locale: locale === "en" ? "en" : "fr",
      });
      setPendingPhone(values.phone);
      saveClientContactPhone(values.phone);
      setRegisterRole(role);
      if (role === "client" && response.status === "active") {
        const login = await bffLogin({
          email: values.email.trim(),
          password: values.password,
        });
        const path = resolveAfterAuth(login.user, returnTo, {
          adminPasswordChanged: false,
          adminTotpAcknowledged: false,
        });
        navigateAfterAuth(path, resolveAuthNavigationLocale(login.user?.locale, locale));
        return;
      }
      setPendingEmail(values.email.trim());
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
    if (role === "technician" && step === 4) {
      const regFiles = useAuthFlowStore.getState().technicianRegistrationFiles;
      if (!regFiles.photo || !regFiles.identityFront || !regFiles.identityBack) {
        setServerError(t("registerDocumentsRequired"));
        return;
      }
    }
    const fields =
      role === "technician"
        ? (TECH_FIELDS_BY_STEP[step] ?? [])
        : (CLIENT_FIELDS_BY_STEP[step] ?? []);
    if (fields.length > 0 && !(await trigger(fields))) return;
    if (role === "technician" && step === 1) {
      const cityId = watch("city");
      const cityRef = CAMEROON_CITIES.find((c) => c.id === cityId);
      if (cityRef) {
        setValue("latitude", cityRef.latitude, { shouldValidate: false });
        setValue("longitude", cityRef.longitude, { shouldValidate: false });
      }
    }
    setStep((s) => Math.min(lastStep, s + 1));
  }

  function goBack() {
    setServerError(null);
    setStep((s) => Math.max(0, s - 1));
  }

  return (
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
          onChange={onRoleChange}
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
                autoCapitalize="words"
                maxLength={100}
                {...register("display_name")}
            />
              <Input
                fieldSize="lg"
                label={t("emailLabel")}
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder={t("emailPlaceholder")}
                error={errors.email?.message}
                {...register("email")}
              />
              <Controller
                control={control}
                name="phone"
                render={({ field }) => (
                  <CameroonPhoneInput
                    fieldSize="lg"
                    label={t("phoneLabel")}
                    placeholder={t("phonePlaceholder")}
                    error={errors.phone?.message}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                  />
                )}
              />
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-5">
            <Controller
              control={control}
              name="city"
              render={({ field }) => (
                <CityCombobox
                  fieldSize="lg"
                  label={t("cityLabel")}
                  placeholder={t("cityPlaceholder")}
                  value={field.value}
                  error={errors.city?.message}
                  onCityPicked={({ name }) => setPickedCityName(name)}
                  onValueChange={(cityId) => {
                    field.onChange(cityId);
                    if (!cityId) setPickedCityName("");
                    setValue("district", "", { shouldValidate: false });
                  }}
                  allowNone
                  noneLabel={t("cityPlaceholder")}
                />
              )}
            />
            <Select
              fieldSize="lg"
              label={t("districtLabel")}
              value={watch("district")}
              disabled={!city || districtOptions.length === 0}
              placeholder={t("districtPlaceholder")}
              allowNone
              noneLabel={t("districtPlaceholder")}
              options={districtOptions.map((d) => ({ value: d, label: d }))}
              onValueChange={(district) =>
                setValue("district", district, { shouldValidate: true })
              }
              error={errors.district?.message}
            />
          </div>
        ) : null}

        {role === "technician" && step === 2 ? (
          <RegisterTechnicianZoneStep
            control={control}
            errors={errors}
            setValue={(name, value) =>
              setValue(name, value, { shouldValidate: true })
            }
            cityId={city}
          />
        ) : null}

        {role === "technician" && step === 3 ? (
          <RegisterTechnicianProfessionStep
            control={control}
            errors={errors}
            register={register}
          />
        ) : null}

        {role === "technician" && step === 4 ? <RegisterTechnicianDocumentsStep /> : null}

        {(role === "client" && step === 2) || (role === "technician" && step === 5) ? (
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

        {(role === "client" && step === 3) || (role === "technician" && step === 6) ? (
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
  );
}

export function RegisterScreen() {
  const reduced = useReducedMotion();
  const setReturnTo = useAuthFlowStore((s) => s.setReturnTo);
  const setRegisterRole = useAuthFlowStore((s) => s.setRegisterRole);
  const searchParams = useSearchParams();
  const returnTo = sanitizeAuthReturnPath(searchParams.get("next"));
  const [role, setRole] = useState<RegisterRole>("client");

  useEffect(() => {
    if (returnTo) setReturnTo(returnTo);
  }, [returnTo, setReturnTo]);

  function handleRoleChange(nextRole: RegisterRole) {
    setRole(nextRole);
    setRegisterRole(nextRole);
  }

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="w-full"
    >
      <RegisterScreenForm
        key={role}
        role={role}
        returnTo={returnTo}
        onRoleChange={handleRoleChange}
      />
    </motion.div>
  );
}