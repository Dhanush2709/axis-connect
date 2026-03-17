'use client';

import type { ChangeEvent } from 'react';

import { Box, Button, Stack, Typography } from '@mui/material';

export interface FileDropzoneProps {
  helperText?: string;
  accept?: string;
  multiple?: boolean;
  onFilesSelected?: (files: File[]) => void;
}

export function FileDropzone({
  helperText = 'PDF, DOCX, DWG, or image files up to your current plan limit.',
  accept,
  multiple = true,
  onFilesSelected,
}: FileDropzoneProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFiles = Array.from(event.target.files ?? []);
    onFilesSelected?.(nextFiles);
  };

  return (
    <Stack spacing={1.5} sx={{ border: '1px dashed divider', borderRadius: 4, p: 3 }}>
      <Typography variant='subtitle1'>Attach supporting files</Typography>
      <Typography color='text.secondary' variant='body2'>
        {helperText}
      </Typography>
      <Box>
        <Button component='label' variant='outlined'>
          Choose files
          <input accept={accept} hidden multiple={multiple} onChange={handleChange} type='file' />
        </Button>
      </Box>
    </Stack>
  );
}
