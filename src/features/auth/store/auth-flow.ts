import { create } from "zustand";

export type OtpPurpose = "verify_email" | "login" | "password_reset";

export type OtpDeliveryMeta = {
  expiresInSeconds: number;
  resendAfterSeconds: number;
  maxAttempts: number;
};

export type TechnicianRegistrationFileKey = "photo" | "identityFront" | "identityBack";

export type TechnicianRegistrationFiles = Record<
  TechnicianRegistrationFileKey,
  File | null
>;

type AuthFlowState = {
  pendingEmail: string | null;
  otpPurpose: OtpPurpose;
  otpMeta: OtpDeliveryMeta | null;
  resetToken: string | null;
  registerRole: "client" | "technician";
  /** Téléphone de contact saisi à l'inscription (pas encore persisté côté API auth). */
  pendingPhone: string | null;
  /** Secret TOTP transmis hors bande (e-mail admin). */
  totpSetupSecret: string | null;
  adminFirstPasswordDone: boolean;
  adminTotpAcknowledged: boolean;
  /** Cible post-inscription / connexion (ex. /declarer). */
  returnTo: string | null;
  /** Fichiers choisis à l’inscription technicien (upload après vérification e-mail). */
  technicianRegistrationFiles: TechnicianRegistrationFiles;
  setTechnicianRegistrationFile: (
    key: TechnicianRegistrationFileKey,
    file: File | null,
  ) => void;
  clearTechnicianRegistrationFiles: () => void;
  setPendingEmail: (email: string) => void;
  setOtpPurpose: (purpose: OtpPurpose) => void;
  setOtpMeta: (meta: OtpDeliveryMeta) => void;
  setResetToken: (token: string | null) => void;
  setRegisterRole: (role: "client" | "technician") => void;
  setPendingPhone: (phone: string | null) => void;
  setTotpSetupSecret: (secret: string | null) => void;
  markAdminPasswordChanged: () => void;
  markAdminTotpAcknowledged: () => void;
  setReturnTo: (path: string | null) => void;
  clearFlow: () => void;
};

const defaultOtpMeta: OtpDeliveryMeta = {
  expiresInSeconds: 300,
  resendAfterSeconds: 60,
  maxAttempts: 3,
};

/** État transitoire des parcours auth (hors jetons — voir session store). */
export const useAuthFlowStore = create<AuthFlowState>((set) => ({
  pendingEmail: null,
  otpPurpose: "verify_email",
  otpMeta: defaultOtpMeta,
  resetToken: null,
  registerRole: "client",
  pendingPhone: null,
  totpSetupSecret: null,
  adminFirstPasswordDone: false,
  adminTotpAcknowledged: false,
  returnTo: null,
  technicianRegistrationFiles: {
    photo: null,
    identityFront: null,
    identityBack: null,
  },
  setTechnicianRegistrationFile: (key, file) =>
    set((state) => ({
      technicianRegistrationFiles: {
        ...state.technicianRegistrationFiles,
        [key]: file,
      },
    })),
  clearTechnicianRegistrationFiles: () =>
    set({
      technicianRegistrationFiles: {
        photo: null,
        identityFront: null,
        identityBack: null,
      },
    }),
  setPendingEmail: (email) => set({ pendingEmail: email }),
  setOtpPurpose: (purpose) => set({ otpPurpose: purpose }),
  setOtpMeta: (meta) => set({ otpMeta: meta }),
  setResetToken: (token) => set({ resetToken: token }),
  setRegisterRole: (role) => set({ registerRole: role }),
  setPendingPhone: (phone) => set({ pendingPhone: phone }),
  setTotpSetupSecret: (secret) => set({ totpSetupSecret: secret }),
  markAdminPasswordChanged: () => set({ adminFirstPasswordDone: true }),
  markAdminTotpAcknowledged: () => set({ adminTotpAcknowledged: true }),
  setReturnTo: (path) => set({ returnTo: path }),
  clearFlow: () =>
    set({
      pendingEmail: null,
      otpPurpose: "verify_email",
      otpMeta: defaultOtpMeta,
      resetToken: null,
      pendingPhone: null,
      totpSetupSecret: null,
      adminFirstPasswordDone: false,
      adminTotpAcknowledged: false,
      returnTo: null,
      technicianRegistrationFiles: {
        photo: null,
        identityFront: null,
        identityBack: null,
      },
    }),
}));

/** Parse les métadonnées OTP renvoyées par l'API (RegisterResponse.otp). */
export function parseOtpMeta(
  otp: Record<string, unknown> | undefined,
  fallback?: Partial<OtpDeliveryMeta>,
): OtpDeliveryMeta {
  const expires = Number(otp?.expires_in ?? fallback?.expiresInSeconds ?? 300);
  const resend = Number(otp?.resend_after ?? fallback?.resendAfterSeconds ?? 60);
  const attempts = Number(otp?.max_attempts ?? fallback?.maxAttempts ?? 3);
  return {
    expiresInSeconds: Number.isFinite(expires) ? expires : 300,
    resendAfterSeconds: Number.isFinite(resend) ? resend : 60,
    maxAttempts: Number.isFinite(attempts) ? attempts : 3,
  };
}
