import { auth } from "@lib/auth/config";
import { getSignedUploadUrl } from "@lib/storage/upload";

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as { bucket?: string; path?: string };
  const signedUrl = await getSignedUploadUrl(body.bucket ?? "spec-files", body.path ?? `uploads/${session.user.id}`);

  return Response.json({ signedUrl });
}