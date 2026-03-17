"use client";

import { useState } from "react";

import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { zodResolver } from "@hookform/resolvers/zod";
import LoadingButton from "@mui/lab/LoadingButton";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Divider,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import NextLink from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Controller, useForm } from "react-hook-form";

import { getDashboardPath } from "@lib/auth/permissions";
import { LoginSchema, type LoginInput } from "@lib/validations/auth.schema";

import { OAuthButtons } from "./OAuthButtons";

const defaultValues: LoginInput = {
  email: "",
  password: "",
};

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    defaultValues,
    resolver: zodResolver(LoginSchema),
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);

    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });

    if (!result?.ok) {
      setFormError("Invalid credentials or your account is awaiting approval.");
      return;
    }

    const sessionResponse = await fetch("/api/auth/session");
    const session = (await sessionResponse.json()) as { user?: { role?: "admin" | "customer" | "vendor" | "employee" } };
    const nextPath = getDashboardPath(session.user?.role ?? "customer");

    router.push(nextPath);
    router.refresh();
  });

  return (
    <Box display="flex" justifyContent="center">
      <Card sx={{ maxWidth: 440, width: "100%" }}>
        <CardContent sx={{ p: 4 }}>
          <Stack spacing={3}>
            <Stack alignItems="center" spacing={1.5}>
              <Box
                sx={{
                  alignItems: "center",
                  background: "linear-gradient(135deg, #1A237E, #534BAE)",
                  borderRadius: 3,
                  color: "common.white",
                  display: "flex",
                  fontSize: 24,
                  fontWeight: 700,
                  height: 64,
                  justifyContent: "center",
                  width: 64,
                }}
              >
                AC
              </Box>
              <Typography variant="h2">Sign in to Axis Connect</Typography>
              <Typography color="text.secondary" textAlign="center">
                Access your buyer, vendor, operations, or admin workspace.
              </Typography>
            </Stack>

            {(formError || searchParams.get("error")) ? <Alert severity="error">{formError ?? "Authentication failed. Please try again."}</Alert> : null}

            <Stack component="form" noValidate onSubmit={onSubmit} spacing={2}>
              <Controller
                control={control}
                name="email"
                render={({ field }) => (
                  <TextField
                    {...field}
                    autoComplete="email"
                    error={Boolean(errors.email)}
                    fullWidth
                    helperText={errors.email?.message}
                    label="Work email"
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field }) => (
                  <TextField
                    {...field}
                    autoComplete="current-password"
                    error={Boolean(errors.password)}
                    fullWidth
                    helperText={errors.password?.message}
                    label="Password"
                    type={showPassword ? "text" : "password"}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton edge="end" onClick={() => setShowPassword((current) => !current)}>
                            {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />

              <Box display="flex" justifyContent="flex-end">
                <Link component={NextLink} href="/forgot-password" underline="hover">
                  Forgot Password?
                </Link>
              </Box>

              <LoadingButton fullWidth loading={isSubmitting} size="large" type="submit">
                Sign in
              </LoadingButton>
            </Stack>

            <Divider>or</Divider>
            <OAuthButtons />
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}