'use client';

import { useMemo, useState } from "react";

import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import { Box, LinearProgress, Link, Stack, Typography } from "@mui/material";

import { FileDropzone } from "@/components/ui/FileDropzone";
import { useToast } from "@/hooks/useToast";

export interface SpecFileUploaderProps {
  value?: string;
  onUploaded?: (url: string) => void;
}

const ACCEPT = ".pdf,.png,.jpg,.jpeg,.dxf,application/pdf,image/png,image/jpeg";

function isPreviewableImage(url: string) {
  return /\.(png|jpg|jpeg)$/i.test(url);
}

export function SpecFileUploader({ value, onUploaded }: SpecFileUploaderProps) {
  const toast = useToast();
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);

  const previewType = useMemo(() => {
    if (!value) return null;
    return isPreviewableImage(value) ? "image" : "file";
  }, [value]);

  const uploadFile = async (file: File) => {
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const res = await fetch("/api/uploads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ bucket: "spec-files", path: `specs/${Date.now()}-${file.name}` }),
      });
      if (!res.ok) throw new Error("Failed to request upload URL.");
      const data = (await res.json()) as { signedUrl: string };

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.upload.onprogress = (evt) => {
          if (!evt.lengthComputable) return;
          setUploadProgress(Math.round((evt.loaded / evt.total) * 100));
        };
        xhr.onerror = () => reject(new Error("Upload failed."));
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) resolve();
          else reject(new Error("Upload failed."));
        };
        xhr.open("PUT", data.signedUrl);
        xhr.setRequestHeader("content-type", file.type || "application/octet-stream");
        xhr.send(file);
      });

      const url = data.signedUrl.split("?")[0] ?? "";
      if (!url) throw new Error("Upload completed, but no URL returned.");
      onUploaded?.(url);
      toast.success("Spec uploaded.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setIsUploading(false);
      setTimeout(() => setUploadProgress(0), 800);
    }
  };

  const onFilesSelected = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    void uploadFile(file);
  };

  return (
    <Stack spacing={2}>
      <FileDropzone
        accept={ACCEPT}
        helperText='Upload a spec sheet (PDF/PNG/JPG/DXF). This improves vendor matching.'
        multiple={false}
        onFilesSelected={onFilesSelected}
      />

      {isUploading ? (
        <Stack spacing={1}>
          <Typography color='text.secondary' variant='body2'>
            Uploading…
          </Typography>
          <LinearProgress value={uploadProgress} variant='determinate' />
        </Stack>
      ) : null}

      {value ? (
        <Stack spacing={1}>
          <Stack alignItems='center' direction='row' spacing={1}>
            <InsertDriveFileIcon fontSize='small' />
            <Link href={value} rel='noreferrer' target='_blank' underline='hover'>
              View uploaded spec
            </Link>
          </Stack>
          {previewType === "image" ? (
            <Box
              alt='Spec preview'
              component='img'
              src={value}
              sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2, maxHeight: 220, maxWidth: "100%" }}
            />
          ) : null}
        </Stack>
      ) : null}
    </Stack>
  );
}
