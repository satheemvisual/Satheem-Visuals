import fs from "node:fs/promises";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  deleteUploadedMedia,
  ensureUploadDirectories,
  getUploadTarget,
  listMediaAssets,
} from "@/lib/portfolioStore";

const MAX_POSTER_BYTES = 25 * 1024 * 1024; // 25 MB
const MAX_VIDEO_BYTES = 250 * 1024 * 1024; // 250 MB

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Could not read uploaded form data." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  const kindRaw = formData.get("kind");

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { error: "Select a non-empty poster or video file to upload." },
      { status: 400 }
    );
  }

  const inferredKind: "poster" | "video" =
    kindRaw === "video" ||
    (kindRaw !== "poster" && file.type.startsWith("video/"))
      ? "video"
      : "poster";

  const maxSize = inferredKind === "video" ? MAX_VIDEO_BYTES : MAX_POSTER_BYTES;
  if (file.size > maxSize) {
    const limitMb = Math.round(maxSize / (1024 * 1024));
    return NextResponse.json(
      { error: `File is larger than the ${limitMb} MB ${inferredKind} upload limit.` },
      { status: 413 }
    );
  }

  const target = getUploadTarget(inferredKind, file.name);
  if ("error" in target) {
    return NextResponse.json({ error: target.error }, { status: 400 });
  }

  await ensureUploadDirectories();
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(target.absPath, buffer);

  const assets = await listMediaAssets();
  const created =
    assets.find((item) => item.url === target.publicUrl) ?? {
      url: target.publicUrl,
      name: target.storedName,
      kind: inferredKind === "video" ? ("video" as const) : ("image" as const),
      folder: inferredKind === "video" ? "uploads/videos" : "uploads/posters",
      sizeBytes: file.size,
      deletable: true,
    };

  return NextResponse.json({ asset: created, assets });
}

export async function DELETE(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { url?: unknown } | null = null;
  try {
    body = (await request.json()) as { url?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const url = typeof body?.url === "string" ? body.url : "";
  if (!url) {
    return NextResponse.json({ error: "Missing file URL." }, { status: 400 });
  }

  const result = await deleteUploadedMedia(url);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  const assets = await listMediaAssets();
  return NextResponse.json({ deleted: url, assets });
}
