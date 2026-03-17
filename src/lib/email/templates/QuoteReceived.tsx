import { Button, Section, Text } from "@react-email/components";
import { EmailLayout } from "./layout";
export function QuoteReceived({
  jobTitle = "your job",
  quoteCount = 1,
  jobId = "",
}: {
  jobTitle?: string;
  quoteCount?: number;
  jobId?: string;
}) {
  return (
    <EmailLayout heading={`You have ${quoteCount} quote(s) for: ${jobTitle}`} preview="A vendor submitted a quote.">
      <Text>A vendor submitted a quote for your job.</Text>
      <Section style={{ marginTop: 16 }}>
        <Button
          href={`${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/customer/jobs/${jobId}/quotes`}
          style={{ background: "#1A237E", color: "#fff", padding: "12px 16px", borderRadius: 10 }}
        >
          Compare Quotes
        </Button>
      </Section>
    </EmailLayout>
  );
}