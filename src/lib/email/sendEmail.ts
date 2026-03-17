import { render } from "@react-email/render";
import React from "react";

import { resend } from "./client";
import { Invoice } from "./templates/Invoice";
import { JobMatchFound } from "./templates/JobMatchFound";
import { PasswordReset } from "./templates/PasswordReset";
import { QuoteAccepted } from "./templates/QuoteAccepted";
import { QuoteReceived } from "./templates/QuoteReceived";
import { VendorApproved } from "./templates/VendorApproved";
import { Welcome } from "./templates/Welcome";

const templates = {
  vendorApproved: VendorApproved,
  jobMatchFound: JobMatchFound,
  quoteReceived: QuoteReceived,
  quoteAccepted: QuoteAccepted,
  invoice: Invoice,
  welcome: Welcome,
  passwordReset: PasswordReset,
};

export type EmailTemplateName = keyof typeof templates;

export async function sendEmail<T extends EmailTemplateName>({
  to,
  subject,
  template,
  data,
}: {
  to: string;
  subject: string;
  template: T;
  data?: React.ComponentProps<(typeof templates)[T]>;
}) {
  if (!resend) {
    return { skipped: true };
  }

  const Component = templates[template] as React.ComponentType<Record<string, unknown>>;
  const html = await render(React.createElement(Component, data ?? {}));

  return resend.emails.send({
    from: "Axis Connect <no-reply@axis-connect.local>",
    to,
    subject,
    html,
  });
}