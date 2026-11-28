import fs from "node:fs";
import path from "node:path";
import {
  SITE_CONFIG,
  type HeroCardItem,
  type SelectedWorkItem,
} from "@/data/siteConfig";

const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif"]);
const VIDEO_EXTS = new Set([".mp4", ".webm", ".mov", ".m4v"]);

function listSortedMedia(dirRelative: string) {
  const fullDir = path.join(process.cwd(), "public", dirRelative);
  if (!fs.existsSync(fullDir)) return [];

  return fs
    .readdirSync(fullDir, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((name) => {
      const ext = path.extname(name).toLowerCase();
      return IMAGE_EXTS.has(ext) || VIDEO_EXTS.has(ext);
    })
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

export function resolvePortfolioMedia(): {
  heroCards: HeroCardItem[];
  selectedWorks: SelectedWorkItem[];
} {
  const posterFiles = listSortedMedia("hero/posters").filter((f) =>
    IMAGE_EXTS.has(path.extname(f).toLowerCase())
  );
  const heroVideoFiles = listSortedMedia("hero/videos").filter((f) =>
    VIDEO_EXTS.has(path.extname(f).toLowerCase())
  );

  let posterIdx = 0;
  let videoIdx = 0;

  let extraPosterIdx = 0;
  let extraVideoIdx = 0;
  const secondPassBase = SITE_CONFIG.heroCards.map((card) => {
    if (card.variant === "square") {
      const extraPoster =
        SITE_CONFIG.heroLoopExtraPosters[
          extraPosterIdx++ % SITE_CONFIG.heroLoopExtraPosters.length
        ];
      return { ...card, imageSrc: extraPoster ?? card.imageSrc };
    }
    const extraVideo =
      SITE_CONFIG.heroLoopExtraVideos[
        extraVideoIdx++ % SITE_CONFIG.heroLoopExtraVideos.length
      ];
    return { ...card, videoSrc: extraVideo ?? card.videoSrc };
  });

  const doubledHeroBase = [...SITE_CONFIG.heroCards, ...secondPassBase];

  const heroCards: HeroCardItem[] = doubledHeroBase.map((card, i) => {
    if (card.variant === "square") {
      const diskFile = posterFiles.length
        ? posterFiles[posterIdx++ % posterFiles.length]
        : undefined;
      return {
        ...card,
        id: `${card.id}-${i}`,
        imageSrc: card.imageSrc ?? (diskFile ? `/hero/posters/${diskFile}` : undefined),
      };
    }

    const file = heroVideoFiles.length
      ? heroVideoFiles[videoIdx++ % heroVideoFiles.length]
      : undefined;
    return {
      ...card,
      id: `${card.id}-${i}`,
      videoSrc: card.videoSrc ?? (file ? `/hero/videos/${file}` : undefined),
    };
  });

  const worksFiles = listSortedMedia("works");

  const selectedWorks: SelectedWorkItem[] = SITE_CONFIG.selectedWorks.map(
    (work, idx) => {
      const slotNum = idx + 1;
      const matched = worksFiles.find((f) => {
        const base = path.basename(f, path.extname(f)).toLowerCase();
        return (
          base === `work-${slotNum}` ||
          base === `${slotNum}` ||
          base === `0${slotNum}` ||
          base.startsWith(`${slotNum}-`) ||
          base.startsWith(`work-${slotNum}-`)
        );
      });

      if (!matched) return work;

      const ext = path.extname(matched).toLowerCase();
      const publicUrl = `/works/${matched}`;

      if (VIDEO_EXTS.has(ext)) {
        return { ...work, videoSrc: work.videoSrc ?? publicUrl };
      }
      if (IMAGE_EXTS.has(ext)) {
        return { ...work, imageSrc: work.imageSrc ?? publicUrl };
      }
      return work;
    }
  );

  return { heroCards, selectedWorks };
}
