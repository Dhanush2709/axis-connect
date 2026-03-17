import { Text } from "@react-email/components";

import { EmailLayout } from "./layout";

export function Welcome({ name = "there", message = "Your account is ready to use.", dashboardUrl = "http://localhost:3000/login" }: { name?: string; message?: string; dashboardUrl?: string }) {
  return (
    <EmailLayout heading="Welcome to Axis Connect" preview="Your account has been created.">
      <Text>Hello {name},</Text>
      <Text>{message}</Text>
      <Text>Continue in your workspace: {dashboardUrl}</Text>
    </EmailLayout>
  );
}