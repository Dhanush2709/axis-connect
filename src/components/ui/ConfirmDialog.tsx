'use client';

import type { ReactNode } from 'react';

import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDestructive?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  footer?: ReactNode;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  isDestructive = false,
  onConfirm,
  onClose,
  footer,
}: ConfirmDialogProps) {
  return (
    <Dialog fullWidth maxWidth='sm' onClose={onClose} open={open}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Typography color='text.secondary'>{description}</Typography>
        {footer}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant='text'>
          {cancelLabel}
        </Button>
        <Button color={isDestructive ? 'error' : 'primary'} onClick={onConfirm} variant='contained'>
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
