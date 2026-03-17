import { Body, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text } from "@react-email/components";
import type { PropsWithChildren } from "react";

interface EmailLayoutProps extends PropsWithChildren {
  preview: string;
  heading: string;
}

export function EmailLayout({ preview, heading, children }: EmailLayoutProps) {
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: "#F5F7FA", margin: 0, padding: 0, fontFamily: "Arial, sans-serif" }}>
        <Container style={{ margin: "0 auto", padding: "24px 12px", maxWidth: "600px" }}>
          <Section style={{ backgroundColor: "#1A237E", borderRadius: "12px 12px 0 0", padding: "16px 24px" }}>
            <Text style={{ color: "#ffffff", fontWeight: 700, margin: 0, fontSize: "18px", lineHeight: "24px" }}>
              Axis Connect
            </Text>
          </Section>
          <Section style={{ backgroundColor: "#ffffff", borderRadius: "0 0 12px 12px", padding: "32px" }}>
            <Heading style={{ margin: "0 0 12px" }}>{heading}</Heading>
            {children}
            <Hr style={{ borderColor: "#E5E7EB", margin: "24px 0" }} />
            <Text style={{ color: "#6B7280", fontSize: "12px", margin: 0 }}>
              © Axis Connect ·{" "}
              <Link href="#" style={{ color: "#6B7280" }}>
                Unsubscribe
              </Link>{" "}
              · Pune, India
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}