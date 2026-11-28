import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  PORTFOLIO_CACHE_TAG,
  getDefaultPortfolioData,
  listMediaAssets,
  readPortfolioData,
  writePortfolioData,
  type PortfolioData,
} from "@/lib/portfolioStore";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [data, assets] = await Promise.all([
    readPortfolioData(),
    listMediaAssets(),
  ]);

  return NextResponse.json({ data, assets });
}

export async function PUT(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Partial<PortfolioData> | null = null;
  try {
    body = (await request.json()) as Partial<PortfolioData>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  if (
    !body ||
    !Array.isArray(body.heroCards) ||
    !Array.isArray(body.selectedWorks) ||
    !Array.isArray(body.services)
  ) {
    return NextResponse.json(
      { error: "Portfolio payload is missing required sections." },
      { status: 400 }
    );
  }

  const current = await readPortfolioData();
  const saved = await writePortfolioData({
    heroCards: body.heroCards,
    heroLoopExtraPosters: Array.isArray(body.heroLoopExtraPosters)
      ? body.heroLoopExtraPosters
      : current.heroLoopExtraPosters,
    heroLoopExtraVideos: Array.isArray(body.heroLoopExtraVideos)
      ? body.heroLoopExtraVideos
      : current.heroLoopExtraVideos,
    selectedWorks: body.selectedWorks,
    services: body.services,
  });

  revalidateTag(PORTFOLIO_CACHE_TAG, { expire: 0 });
  const assets = await listMediaAssets();
  return NextResponse.json({ data: saved, assets });
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { action?: unknown } | null = null;
  try {
    body = (await request.json()) as { action?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (body?.action !== "reset") {
    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  }

  const saved = await writePortfolioData(getDefaultPortfolioData());
  revalidateTag(PORTFOLIO_CACHE_TAG, { expire: 0 });
  const assets = await listMediaAssets();
  return NextResponse.json({ data: saved, assets });
}
