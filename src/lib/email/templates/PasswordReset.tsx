import { Text } from "@react-email/components";

import { EmailLayout } from "./layout";

export function PasswordReset({ name = "there", resetUrl = "http://localhost:3000/reset-password" }: { name?: string; resetUrl?: string }) {
  return (
    <EmailLayout heading="Reset your password" preview="Use this secure link to reset your Axis Connect password.">
      <Text>Hello {name},</Text>
      <Text>We received a request to reset your password. Use the link below within the next hour.</Text>
      <Text>{resetUrl}</Text>
    </EmailLayout>
  );
}