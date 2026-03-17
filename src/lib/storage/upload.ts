import { storageClient } from "./client";

export async function uploadFile(bucket: string, path: string, file: File) {
  if (!storageClient) {
    return { path, skipped: true };
  }

  return storageClient.storage.from(bucket).upload(path, file, { upsert: true });
}

export async function deleteFile(bucket: string, path: string) {
  if (!storageClient) {
    return { skipped: true };
  }

  return storageClient.storage.from(bucket).remove([path]);
}

export async function getSignedUploadUrl(bucket: string, path: string) {
  if (!storageClient) {
    return `https://example.com/upload/${bucket}/${path}`;
  }

  const { data } = await storageClient.storage.from(bucket).createSignedUploadUrl(path);
  return data?.signedUrl ?? null;
}