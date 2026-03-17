'use client';

import { Button, Chip, Stack, TextField } from '@mui/material';

export interface ServiceListEditorProps {
  services: string[];
  draftService?: string;
  onDraftChange?: (value: string) => void;
  onAddService?: (value: string) => void;
}

export function ServiceListEditor({ services, draftService = '', onDraftChange, onAddService }: ServiceListEditorProps) {
  return (
    <Stack spacing={2}>
      <Stack direction='row' spacing={1.5}>
        <TextField fullWidth label='Add service' onChange={(event: { target: { value: string } }) => onDraftChange?.(event.target.value)} value={draftService} />
        <Button disabled={!draftService.trim()} onClick={() => onAddService?.(draftService)} variant='contained'>
          Add
        </Button>
      </Stack>
      <Stack direction='row' flexWrap='wrap' gap={1}>
        {services.map((service) => (
          <Chip key={service} label={service} size='small' />
        ))}
      </Stack>
    </Stack>
  );
}
