import { Button, Section, Text } from "@react-email/components";
import { EmailLayout } from "./layout";
export function Invoice({
  jobTitle = "Job",
  jobId = "",
  jobValue = 0,
  feePercent = 3,
  feeAmount = 0,
  dueDate = "",
  vendorName = "Vendor",
}: {
  jobTitle?: string;
  jobId?: string;
  jobValue?: number;
  feePercent?: number;
  feeAmount?: number;
  dueDate?: string;
  vendorName?: string;
}) {
  return (
    <EmailLayout heading="Platform fee invoice" preview="Platform fee notice for a delivered job.">
      <Text>Hello {vendorName},</Text>
      <Text>Here is your platform fee notice for the following job:</Text>
      <Section style={{ border: "1px solid #E5E7EB", borderRadius: 12, padding: 16 }}>
        <Text style={{ margin: 0 }}>
          <strong>{jobTitle}</strong>
        </Text>
        <Text style={{ margin: "8px 0 0" }}>Job value: ₹{jobValue.toLocaleString("en-IN")}</Text>
        <Text style={{ margin: "4px 0 0" }}>Fee percent: {feePercent}%</Text>
        <Text style={{ margin: "4px 0 0" }}>
          <strong>Total fee due: ₹{feeAmount.toLocaleString("en-IN")}</strong>
        </Text>
        <Text style={{ margin: "4px 0 0" }}>Due date: {dueDate}</Text>
      </Section>
      <Text style={{ marginTop: 16 }}>Note: This will be auto-deducted from the next payout (future).</Text>
      <Section style={{ marginTop: 16 }}>
        <Button
          href={`${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/vendor/jobs/${jobId}`}
          style={{ background: "#1A237E", color: "#fff", padding: "12px 16px", borderRadius: 10 }}
        >
          View Job
        </Button>
      </Section>
    </EmailLayout>
  );
}