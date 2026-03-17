import type {
  CustomerProfileInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterPayloadInput,
  ResetPasswordInput,
  VendorProfileInput,
} from "@lib/validations/auth.schema";
import type { UserRole } from "@/types";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";
export type AuthProvider = "google";

export interface AuthSessionUser {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  avatarUrl?: string | null;
}

export interface AuthState {
  status: AuthStatus;
  user: AuthSessionUser | null;
}

export type RegisterWizardValues = RegisterPayloadInput;

export interface AuthTypes {
  login: LoginInput;
  register: RegisterPayloadInput;
  forgotPassword: ForgotPasswordInput;
  resetPassword: ResetPasswordInput;
  customerProfile: CustomerProfileInput;
  vendorProfile: VendorProfileInput;
}

export type LoginFormValues = LoginInput;