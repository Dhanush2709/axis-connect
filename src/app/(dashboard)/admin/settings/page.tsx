"use client";

import { useState } from "react";

import { Stack, Tab, Tabs } from "@mui/material";

import { PageHeader } from "@components/ui/PageHeader";

import { EmailTab } from "./_tabs/EmailTab";
import { GeneralTab } from "./_tabs/GeneralTab";
import { PlansTab } from "./_tabs/PlansTab";
import { SecurityTab } from "./_tabs/SecurityTab";

export default function AdminSettingsPage() {
  const [tab, setTab] = useState(0);
  return (
    <Stack spacing={3}>
      <PageHeader title="Settings" subtitle="Administrative configuration tabs for the full platform." />
      <Tabs
        value={tab}
        onChange={(_e, v) => setTab(v)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ borderBottom: 1, borderColor: "divider" }}
      >
        <Tab label="General" />
        <Tab label="Plans" />
        <Tab label="Email" />
        <Tab label="Security" />
      </Tabs>

      {tab === 0 ? <GeneralTab /> : null}
      {tab === 1 ? <PlansTab /> : null}
      {tab === 2 ? <EmailTab /> : null}
      {tab === 3 ? <SecurityTab /> : null}
    </Stack>
  );
}