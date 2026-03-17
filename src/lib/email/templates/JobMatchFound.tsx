import { Button, Section, Text } from "@react-email/components";
import { EmailLayout } from "./layout";

export function JobMatchFound({
  jobId = "",
  jobTitle = "New job",
  serviceType = "OTHER",
  quantity = 0,
  material = "OTHER",
  urgency = "STANDARD",
  deadline = "",
  city = "",
}: {
  jobId?: string;
  jobTitle?: string;
  serviceType?: string;
  quantity?: number;
  material?: string;
  urgency?: "STANDARD" | "URGENT" | "CRITICAL" | string;
  deadline?: string;
  city?: string;
}) {
  const urgencyColor = urgency === "CRITICAL" ? "#C62828" : urgency === "URGENT" ? "#FF6F00" : "#1A237E";

  return (
    <EmailLayout heading="New job matching your services" preview="A job matches your services.">
      <Text>A new job is available that matches your services.</Text>
      <Section style={{ border: "1px solid #E5E7EB", borderRadius: 12, padding: 16 }}>
        <Text style={{ margin: 0 }}>
          <strong>{jobTitle}</strong>
        </Text>
        <Text style={{ margin: "8px 0 0" }}>Service: {serviceType}</Text>
        <Text style={{ margin: "4px 0 0" }}>Quantity: {quantity}</Text>
        <Text style={{ margin: "4px 0 0" }}>Material: {material}</Text>
        <Text style={{ margin: "4px 0 0" }}>Delivery city: {city}</Text>
        <Text style={{ margin: "4px 0 0" }}>Deadline: {deadline}</Text>
        <Text style={{ margin: "8px 0 0", color: urgencyColor }}>
          <strong>Urgency: {urgency}</strong>
        </Text>
      </Section>
      <Section style={{ marginTop: 16 }}>
        <Button
          href={`${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/vendor/jobs/${jobId}`}
          style={{ background: "#FF6F00", color: "#fff", padding: "12px 16px", borderRadius: 10 }}
        >
          View Job & Submit Quote
        </Button>
      </Section>
      <Text style={{ marginTop: 16 }}>Respond within 24 hours for best ranking.</Text>
    </EmailLayout>
  );
}