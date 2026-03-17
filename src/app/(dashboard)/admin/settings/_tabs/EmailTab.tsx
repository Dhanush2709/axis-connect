/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { render } from "@react-email/render";
import { useMemo, useState } from "react";

import { Button, Card, CardContent, CardHeader, Dialog, DialogContent, DialogTitle, List, ListItem, ListItemSecondaryAction, ListItemText, Stack } from "@mui/material";

import { Invoice } from "@lib/email/templates/Invoice";
import { JobMatchFound } from "@lib/email/templates/JobMatchFound";
import { QuoteAccepted } from "@lib/email/templates/QuoteAccepted";
import { QuoteReceived } from "@lib/email/templates/QuoteReceived";
import { VendorApproved } from "@lib/email/templates/VendorApproved";

export function EmailTab() {
  const [open, setOpen] = useState(false);
  const [html, setHtml] = useState("");

  const templates = useMemo(
    () => [
      { name: "VendorApproved", component: <VendorApproved vendorName="Ravi" businessName="Prime Vendor Works" services={["ZINC_PLATING", "POWDER_COATING"]} /> },
      { name: "JobMatchFound", component: <JobMatchFound jobId="job_123" jobTitle="Zinc Plating — 5000 Parts" serviceType="ZINC_PLATING" quantity={5000} material="MILD_STEEL" urgency="URGENT" deadline="2026-03-20" city="Pune" /> },
      { name: "QuoteReceived", component: <QuoteReceived jobTitle="Zinc Plating — 5000 Parts" quoteCount={3} jobId="job_123" /> },
      { name: "QuoteAccepted", component: <QuoteAccepted vendorName="Ravi" jobTitle="Zinc Plating — 5000 Parts" jobId="job_123" customerCompany="Automotive manufacturer, Pune" price={185000} turnaroundDays={12} /> },
      { name: "Invoice", component: <Invoice vendorName="Ravi" jobTitle="Zinc Plating — 5000 Parts" jobId="job_123" jobValue={185000} feePercent={3} feeAmount={5550} dueDate="2026-03-31" /> },
    ],
    [],
  );

  const preview = async (node: any) => {
    const nextHtml = await render(node);
    setHtml(nextHtml);
    setOpen(true);
  };

  return (
    <Card elevation={0} variant="outlined">
      <CardHeader title="Email templates" subheader="Preview branded transactional emails" />
      <CardContent>
        <List>
          {templates.map((t) => (
            <ListItem key={t.name} divider>
              <ListItemText primary={t.name} />
              <ListItemSecondaryAction>
                <Button onClick={() => void preview(t.component)} variant="outlined">
                  Preview
                </Button>
              </ListItemSecondaryAction>
            </ListItem>
          ))}
        </List>

        <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>Email preview</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2}>
              <iframe title="email-preview" style={{ width: "100%", height: 520, border: "1px solid #e5e7eb", borderRadius: 8 }} srcDoc={html} />
            </Stack>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}