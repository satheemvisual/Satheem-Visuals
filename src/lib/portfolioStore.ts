import fs from "node:fs/promises";
import path from "node:path";
import { cacheTag } from "next/cache";
import {
  SITE_CONFIG,
  type HeroCardItem,
  type SelectedWorkItem,
  type ServiceItem,
} from "@/data/siteConfig";

export const PORTFOLIO_CACHE_TAG = "portfolio-media";

export interface PortfolioData {
  heroCards: HeroCardItem[];
  heroLoopExtraPosters: string[];
  heroLoopExtraVideos: string[];
  selectedWorks: SelectedWorkItem[];
  services: ServiceItem[];
  updatedAt: string;
}

export interface MediaAssetItem {
  url: string;
  name: string;
  kind: "image" | "video";
  folder: string;
  sizeBytes: number;
  deletable: boolean;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "portfolio-media.json");
const PUBLIC_DIR = path.join(process.cwd(), "public");
const UPLOADS_POSTERS_DIR = path.join(PUBLIC_DIR, "uploads", "posters");
const UPLOADS_VIDEOS_DIR = path.join(PUBLIC_DIR, "uploads", "videos");

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);
const VIDEO_EXTENSIONS = new Set([".mp4", ".webm", ".mov", ".m4v"]);

export function getDefaultPortfolioData(): PortfolioData {
  return {
    heroCards: SITE_CONFIG.heroCards.map((item) => ({ ...item })),
    heroLoopExtraPosters: [...SITE_CONFIG.heroLoopExtraPosters],
    heroLoopExtraVideos: [...SITE_CONFIG.heroLoopExtraVideos],
    selectedWorks: SITE_CONFIG.selectedWorks.map((item) => ({
      ...item,
      posters: item.posters ? ([...item.posters] as [string, string]) : undefined,
    })),
    services: SITE_CONFIG.services.map((service) => ({
      ...service,
      media: service.media.map((m) => ({ ...m })),
    })),
    updatedAt: new Date(0).toISOString(),
  };
}

function sanitizePortfolioData(raw: Partial<PortfolioData> | null | undefined): PortfolioData {
  const defaults = getDefaultPortfolioData();
  if (!raw || typeof raw !== "object") {
    return defaults;
  }

  return {
    heroCards: Array.isArray(raw.heroCards) ? raw.heroCards : defaults.heroCards,
    heroLoopExtraPosters: Array.isArray(raw.heroLoopExtraPosters)
      ? raw.heroLoopExtraPosters
      : defaults.heroLoopExtraPosters,
    heroLoopExtraVideos: Array.isArray(raw.heroLoopExtraVideos)
      ? raw.heroLoopExtraVideos
      : defaults.heroLoopExtraVideos,
    selectedWorks: Array.isArray(raw.selectedWorks)
      ? raw.selectedWorks
      : defaults.selectedWorks,
    services: Array.isArray(raw.services) ? raw.services : defaults.services,
    updatedAt:
      typeof raw.updatedAt === "string" && raw.updatedAt
        ? raw.updatedAt
        : new Date().toISOString(),
  };
}

export async function readPortfolioData(): Promise<PortfolioData> {
  try {
    const content = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(content) as Partial<PortfolioData>;
    return sanitizePortfolioData(parsed);
  } catch {
    return getDefaultPortfolioData();
  }
}

export async function getCachedPortfolioData(): Promise<PortfolioData> {
  "use cache";
  cacheTag(PORTFOLIO_CACHE_TAG);
  return readPortfolioData();
}

export async function writePortfolioData(
  nextData: Omit<PortfolioData, "updatedAt"> & { updatedAt?: string }
): Promise<PortfolioData> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const payload = sanitizePortfolioData({
    ...nextData,
    updatedAt: new Date().toISOString(),
  });
  await fs.writeFile(DATA_FILE, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  return payload;
}

export async function ensureUploadDirectories(): Promise<void> {
  await Promise.all([
    fs.mkdir(UPLOADS_POSTERS_DIR, { recursive: true }),
    fs.mkdir(UPLOADS_VIDEOS_DIR, { recursive: true }),
  ]);
}

function encodePublicPath(segments: string[]): string {
  return `/${segments.map((s) => encodeURIComponent(s)).join("/")}`;
}

async function scanMediaDirectory(
  relSegments: string[],
  deletable: boolean
): Promise<MediaAssetItem[]> {
  const absDir = path.join(PUBLIC_DIR, ...relSegments);
  try {
    const entries = await fs.readdir(absDir, { withFileTypes: true });
    const results: MediaAssetItem[] = [];

    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase();
      const isImage = IMAGE_EXTENSIONS.has(ext);
      const isVideo = VIDEO_EXTENSIONS.has(ext);
      if (!isImage && !isVideo) continue;

      const stat = await fs.stat(path.join(absDir, entry.name));
      results.push({
        url: encodePublicPath([...relSegments, entry.name]),
        name: entry.name,
        kind: isVideo ? "video" : "image",
        folder: relSegments.join("/"),
        sizeBytes: stat.size,
        deletable,
      });
    }

    return results.sort((a, b) => a.name.localeCompare(b.name));
  } catch {
    return [];
  }
}

export async function listMediaAssets(): Promise<MediaAssetItem[]> {
  await ensureUploadDirectories();
  const batches = await Promise.all([
    scanMediaDirectory(["uploads", "posters"], true),
    scanMediaDirectory(["uploads", "videos"], true),
    scanMediaDirectory(["posters"], false),
    scanMediaDirectory(["videos"], false),
    scanMediaDirectory(["works"], false),
  ]);
  return batches.flat();
}

export function getUploadTarget(
  kind: "poster" | "video",
  originalName: string
): { absPath: string; publicUrl: string; storedName: string } | { error: string } {
  const ext = path.extname(originalName).toLowerCase();
  const allowed = kind === "poster" ? IMAGE_EXTENSIONS : VIDEO_EXTENSIONS;

  if (!allowed.has(ext)) {
    const supported = Array.from(allowed).join(", ");
    return {
      error: `Unsupported ${kind} file type (${ext || "unknown"}). Allowed: ${supported}.`,
    };
  }

  const rawBase = path.basename(originalName, ext);
  const safeBase =
    rawBase
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || kind;

  const uniqueSuffix = `${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
  const storedName = `${safeBase}-${uniqueSuffix}${ext}`;
  const subDir = kind === "poster" ? "posters" : "videos";
  const absDir = kind === "poster" ? UPLOADS_POSTERS_DIR : UPLOADS_VIDEOS_DIR;

  return {
    absPath: path.join(absDir, storedName),
    publicUrl: encodePublicPath(["uploads", subDir, storedName]),
    storedName,
  };
}

export async function deleteUploadedMedia(
  publicUrl: string
): Promise<{ ok: boolean; error?: string }> {
  const cleanUrl = decodeURIComponent(publicUrl.split("?")[0] || "");
  if (!cleanUrl.startsWith("/uploads/")) {
    return {
      ok: false,
      error: "Only files inside /uploads/ can be deleted from disk.",
    };
  }

  const relative = cleanUrl.slice(1); // uploads/...
  const resolved = path.resolve(PUBLIC_DIR, relative);
  const uploadsRoot = path.resolve(PUBLIC_DIR, "uploads");

  if (!resolved.startsWith(`${uploadsRoot}${path.sep}`)) {
    return { ok: false, error: "Invalid upload path." };
  }

  try {
    await fs.unlink(resolved);
    return { ok: true };
  } catch {
    return { ok: false, error: "File not found or already removed." };
  }
}
