import { Button, Section, Text } from "@react-email/components";
import { EmailLayout } from "./layout";
export function QuoteAccepted({
  vendorName = "Vendor",
  jobTitle = "Job",
  jobId = "",
  customerCompany = "Customer",
  price = 0,
  turnaroundDays = 0,
}: {
  vendorName?: string;
  jobTitle?: string;
  jobId?: string;
  customerCompany?: string;
  price?: number;
  turnaroundDays?: number;
}) {
  return (
    <EmailLayout heading="Your quote was accepted! 🎉" preview="A customer accepted your quote.">
      <Text>Hello {vendorName},</Text>
      <Text>Your quote was accepted for:</Text>
      <Section style={{ border: "1px solid #E5E7EB", borderRadius: 12, padding: 16 }}>
        <Text style={{ margin: 0 }}>
          <strong>{jobTitle}</strong>
        </Text>
        <Text style={{ margin: "8px 0 0" }}>Confirmed price: ₹{price.toLocaleString("en-IN")}</Text>
        <Text style={{ margin: "4px 0 0" }}>Turnaround: {turnaroundDays} days</Text>
        <Text style={{ margin: "4px 0 0" }}>Customer: {customerCompany}</Text>
      </Section>
      <Text style={{ marginTop: 16 }}>Next steps: Coordinate delivery via the platform messaging.</Text>
      <Section style={{ marginTop: 16 }}>
        <Button
          href={`${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/vendor/jobs/${jobId}`}
          style={{ background: "#FF6F00", color: "#fff", padding: "12px 16px", borderRadius: 10 }}
        >
          View Job Details
        </Button>
      </Section>
    </EmailLayout>
  );
}