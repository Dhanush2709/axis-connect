import { Button, Link, Section, Text } from "@react-email/components";
import { EmailLayout } from "./layout";

export function VendorApproved({
  vendorName = "Vendor",
  businessName = "Your business",
  services = [],
}: {
  vendorName?: string;
  businessName?: string;
  services?: string[];
}) {
  return (
    <EmailLayout heading="Your vendor account is approved! 🎉" preview="Your vendor account is now active.">
      <Text>Hello {vendorName},</Text>
      <Text>
        Your vendor profile for <strong>{businessName}</strong> has been approved. You can now start accepting jobs and submitting quotes.
      </Text>
      {services.length ? (
        <Section>
          <Text style={{ marginBottom: 8 }}>
            <strong>Services:</strong> {services.join(", ")}
          </Text>
        </Section>
      ) : null}
      <Section style={{ marginTop: 16 }}>
        <Button href={`${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/vendor/jobs`} style={{ background: "#FF6F00", color: "#fff", padding: "12px 16px", borderRadius: 10 }}>
          Start Accepting Jobs
        </Button>
      </Section>
      <Text style={{ marginTop: 16 }}>
        Complete your profile:{" "}
        <Link href={`${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/vendor/services`}>Vendor settings</Link>
      </Text>
    </EmailLayout>
  );
}