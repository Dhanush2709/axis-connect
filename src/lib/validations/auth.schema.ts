import { z } from "zod";

import { SERVICE_TYPES } from "@/types/api.types";

export const LoginSchema = z.object({
  email: z.string().email("Enter a valid work email."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

const RegisterBaseSchema = z.object({
  name: z.string().min(2, "Name is required."),
  email: z.string().email("Enter a valid work email."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  confirmPassword: z.string().min(8, "Confirm your password."),
  role: z.enum(["CUSTOMER", "VENDOR"]),
});

export const RegisterSchema = RegisterBaseSchema.refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const CustomerProfileSchema = z.object({
  companyName: z.string().min(2, "Company name is required."),
  industry: z.string().min(2, "Industry is required."),
  gstNumber: z.string().min(8, "GST number is required."),
  city: z.string().min(2, "City is required."),
  state: z.string().min(2, "State is required."),
  contactPerson: z.string().min(2, "Contact person is required."),
  phone: z.string().min(10, "Phone number is required."),
});

export const ServiceTypeSchema = z.enum(SERVICE_TYPES);

export const VendorProfileSchema = z.object({
  businessName: z.string().min(2, "Business name is required."),
  yearEstablished: z.coerce.number().int().min(1950).max(new Date().getFullYear()),
  city: z.string().min(2, "City is required."),
  state: z.string().min(2, "State is required."),
  services: z.array(ServiceTypeSchema).min(1, "Select at least one service."),
  certFileUrl: z.string().url("Provide a valid certificate URL."),
});

export const ForgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid work email."),
});

export const ResetPasswordSchema = z
  .object({
    token: z.string().min(32, "Reset token is invalid."),
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(8, "Confirm your password."),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const RegisterPayloadSchema = RegisterBaseSchema.extend({
  customerProfile: CustomerProfileSchema.optional(),
  vendorProfile: VendorProfileSchema.optional(),
})
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  })
  .superRefine((value: z.infer<typeof RegisterBaseSchema> & { customerProfile?: CustomerProfileInput; vendorProfile?: VendorProfileInput }, ctx) => {
  if (value.role === "CUSTOMER" && !value.customerProfile) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Customer profile details are required.", path: ["customerProfile"] });
  }

  if (value.role === "VENDOR" && !value.vendorProfile) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Vendor profile details are required.", path: ["vendorProfile"] });
  }
  });

export type LoginInput = z.infer<typeof LoginSchema>;
export type RegisterInput = z.infer<typeof RegisterSchema>;
export type RegisterPayloadInput = z.infer<typeof RegisterPayloadSchema>;
export type CustomerProfileInput = z.infer<typeof CustomerProfileSchema>;
export type VendorProfileInput = z.infer<typeof VendorProfileSchema>;
export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;