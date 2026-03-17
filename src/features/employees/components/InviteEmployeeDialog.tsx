'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { LoadingButton } from "@mui/lab";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField } from "@mui/material";
import { useMemo } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import { createAxisTrpcClient } from "@lib/trpc/client";
import { useToast } from "@hooks/useToast";

import { EmployeeRoleSelect, type InternalRole } from "./EmployeeRoleSelect";

export interface InviteEmployeeDialogProps {
  open: boolean;
  onClose: () => void;
}

const InviteSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  internalRole: z.enum(["OPS_MANAGER", "SALES", "SUPPORT"]),
});

type InviteValues = z.infer<typeof InviteSchema>;

export function InviteEmployeeDialog({ open, onClose }: InviteEmployeeDialogProps) {
  const trpc = useMemo(() => createAxisTrpcClient(), []);
  const toast = useToast();

  const form = useForm<InviteValues>({
    resolver: zodResolver(InviteSchema),
    defaultValues: { name: "", email: "", internalRole: "OPS_MANAGER" },
    mode: "onChange",
  });

  const internalRole = useWatch({ control: form.control, name: "internalRole" });

  const submit = form.handleSubmit(async (values) => {
    await trpc.admin.inviteEmployee.mutate(values);
    toast.success(`Invite sent to ${values.email}`);
    onClose();
    form.reset();
  });

  return (
    <Dialog fullWidth maxWidth='sm' onClose={onClose} open={open}>
      <DialogTitle>Invite employee</DialogTitle>
      <DialogContent>
        <FormProvider {...form}>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField fullWidth label="Full name" {...form.register("name")} />
            <TextField fullWidth label="Work email" {...form.register("email")} />
            <EmployeeRoleSelect
              value={(internalRole ?? "OPS_MANAGER") as InternalRole}
              onChange={(v) => form.setValue("internalRole", v, { shouldValidate: true })}
            />
          </Stack>
        </FormProvider>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant='text'>
          Cancel
        </Button>
        <LoadingButton loading={form.formState.isSubmitting} onClick={submit} variant="contained" disabled={!form.formState.isValid}>
          Send invite
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
}
