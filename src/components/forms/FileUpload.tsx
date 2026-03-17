'use client';

import { Stack, Typography } from '@mui/material';

import { FileDropzone } from '../ui/FileDropzone';

export interface FileUploadProps {
  label: string;
  helperText?: string;
  onFilesSelected?: (files: File[]) => void;
}

export function FileUpload({ label, helperText, onFilesSelected }: FileUploadProps) {
  return (
    <Stack spacing={1.5}>
      <Typography variant='subtitle2'>{label}</Typography>
      <FileDropzone helperText={helperText} onFilesSelected={onFilesSelected} />
    </Stack>
  );
}
