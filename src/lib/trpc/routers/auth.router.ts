import { createHash } from "crypto";

import { TRPCError } from "@trpc/server";

import { generateResetToken, hashPassword } from "@lib/auth/helpers";
import { sendEmail } from "@lib/email/sendEmail";
import {
  ForgotPasswordSchema,
  RegisterPayloadSchema,
  ResetPasswordSchema,
} from "@lib/validations/auth.schema";

import { protectedProcedure, publicProcedure } from "../middleware";
import { createTRPCRouter } from "../server";

export const authRouter = createTRPCRouter({
  register: publicProcedure.input(RegisterPayloadSchema).mutation(async ({ ctx, input }) => {
    const existingUser = await ctx.db.user.findUnique({
      where: { email: input.email },
      select: { id: true },
    });

    if (existingUser) {
      throw new TRPCError({ code: "CONFLICT", message: "An account already exists for this email." });
    }

    const passwordHash = await hashPassword(input.password);
    const isVendor = input.role === "VENDOR";

    const user = await ctx.db.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        role: isVendor ? "vendor" : "customer",
        isActive: !isVendor,
        customerProfile: input.customerProfile
          ? {
              create: input.customerProfile,
            }
          : undefined,
        vendorProfile: input.vendorProfile
          ? {
              create: {
                ...input.vendorProfile,
                approvalStatus: "pending",
              },
            }
          : undefined,
      },
    });

    await sendEmail({
      to: user.email,
      subject: "Welcome to Axis Connect",
      template: "welcome",
      data: {
        name: user.name,
        dashboardUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/login`,
        message: isVendor
          ? "Your vendor application has been received and is pending approval by our operations team."
          : "Your customer account is active and ready for posting jobs.",
      },
    });

    return {
      success: true,
      message: isVendor
        ? "Registration successful. Your vendor account is pending approval."
        : "Registration successful. Your customer account is ready to use.",
    };
  }),
  forgotPassword: publicProcedure.input(ForgotPasswordSchema).mutation(async ({ ctx, input }) => {
    const user = await ctx.db.user.findUnique({
      where: { email: input.email },
      select: { id: true, email: true, name: true },
    });

    if (!user) {
      return {
        success: true,
        message: "If an account exists for that email, a reset link has been sent.",
      };
    }

    const rawToken = generateResetToken();
    const tokenHash = createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await ctx.db.passwordResetToken.deleteMany({ where: { userId: user.id } });
    await ctx.db.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/reset-password?token=${rawToken}`;

    await sendEmail({
      to: user.email,
      subject: "Reset your Axis Connect password",
      template: "passwordReset",
      data: {
        name: user.name,
        resetUrl,
      },
    });

    return {
      success: true,
      message: "If an account exists for that email, a reset link has been sent.",
    };
  }),
  resetPassword: publicProcedure.input(ResetPasswordSchema).mutation(async ({ ctx, input }) => {
    const tokenHash = createHash("sha256").update(input.token).digest("hex");

    const resetToken = await ctx.db.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!resetToken || resetToken.expiresAt < new Date()) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "This reset link is invalid or has expired." });
    }

    const passwordHash = await hashPassword(input.password);

    await ctx.db.$transaction([
      ctx.db.user.update({
        where: { id: resetToken.userId },
        data: { passwordHash },
      }),
      ctx.db.passwordResetToken.deleteMany({ where: { userId: resetToken.userId } }),
    ]);

    return {
      success: true,
      message: "Your password has been reset successfully.",
    };
  }),
  session: protectedProcedure.query(async ({ ctx }) => ctx.session),
});