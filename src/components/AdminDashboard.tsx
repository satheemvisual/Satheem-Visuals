"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Layers,
  Loader2,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import type {
  HeroCardItem,
  SelectedWorkItem,
  ServiceItem,
} from "@/data/siteConfig";
import type { MediaAssetItem, PortfolioData } from "@/lib/portfolioStore";
import { AdminLoginForm } from "./admin/AdminLoginForm";
import { AdminMediaPicker } from "./admin/AdminMediaPicker";

type AdminTab = "hero" | "works" | "services" | "library";

const ACCENT_PRESETS = [
  {
    name: "Crimson Red",
    hoverColor: "#B30219",
    hoverGradient:
      "radial-gradient(120% 95% at 88% 12%, #B30219 0%, #580510 52%, #1C0508 100%)",
  },
  {
    name: "Royal Blue",
    hoverColor: "#0D5BD9",
    hoverGradient:
      "radial-gradient(120% 95% at 88% 12%, #0D5BD9 0%, #072F73 52%, #04132E 100%)",
  },
  {
    name: "Emerald",
    hoverColor: "#0F8B5D",
    hoverGradient:
      "radial-gradient(120% 95% at 88% 12%, #0F8B5D 0%, #07472F 52%, #031B12 100%)",
  },
  {
    name: "Amber Gold",
    hoverColor: "#D97706",
    hoverGradient:
      "radial-gradient(120% 95% at 88% 12%, #D97706 0%, #6D3704 52%, #241202 100%)",
  },
  {
    name: "Violet",
    hoverColor: "#6D28D9",
    hoverGradient:
      "radial-gradient(120% 95% at 88% 12%, #6D28D9 0%, #371072 52%, #130628 100%)",
  },
];

const HERO_Y_OFFSETS = [71, 0, 50, 129, 0, 62, 50, 12, 129, 44];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getWorkLayoutMode(
  work: SelectedWorkItem
): "two-posters" | "single-poster" | "video" {
  if (work.videoSrc) return "video";
  if (work.posters && work.posters.length === 2) return "two-posters";
  return "single-poster";
}

export function AdminDashboard({
  initialAuthenticated,
}: {
  initialAuthenticated: boolean;
}) {
  const statusId = useId();
  const posterLibraryInputRef = useRef<HTMLInputElement>(null);
  const videoLibraryInputRef = useRef<HTMLInputElement>(null);

  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>("hero");

  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [assets, setAssets] = useState<MediaAssetItem[]>([]);
  const [libraryFilter, setLibraryFilter] = useState<"all" | "image" | "video">(
    "all"
  );
  const [statusMessage, setStatusMessage] = useState<{
    tone: "info" | "success" | "error";
    text: string;
  } | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  const loading = authenticated && portfolio === null && !loadFailed;

  useEffect(() => {
    if (!authenticated) return;
    let cancelled = false;

    const fetchWorkspace = async () => {
      try {
        const response = await fetch("/api/admin/portfolio", {
          cache: "no-store",
        });
        if (cancelled) return;
        if (response.status === 401) {
          setAuthenticated(false);
          return;
        }
        const payload = (await response.json()) as {
          data?: PortfolioData;
          assets?: MediaAssetItem[];
          error?: string;
        };
        if (cancelled) return;
        if (!response.ok || !payload.data) {
          setLoadFailed(true);
          setStatusMessage({
            tone: "error",
            text: payload.error || "Could not load portfolio configuration.",
          });
          return;
        }
        setPortfolio(payload.data);
        setAssets(payload.assets || []);
        setDirty(false);
        setLoadFailed(false);
      } catch {
        if (!cancelled) {
          setLoadFailed(true);
          setStatusMessage({
            tone: "error",
            text: "Failed to reach server while loading portfolio.",
          });
        }
      }
    };

    void fetchWorkspace();
    return () => {
      cancelled = true;
    };
  }, [authenticated]);

  const updatePortfolio = (updater: (prev: PortfolioData) => PortfolioData) => {
    setPortfolio((prev) => {
      if (!prev) return prev;
      return updater(prev);
    });
    setDirty(true);
  };

  const handleUploadFile = async (
    file: File,
    kind: "poster" | "video"
  ): Promise<string | null> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("kind", kind);

    setStatusMessage({
      tone: "info",
      text: `Uploading ${file.name}...`,
    });

    try {
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      if (response.status === 401) {
        setAuthenticated(false);
        return null;
      }

      const payload = (await response.json()) as {
        asset?: MediaAssetItem;
        assets?: MediaAssetItem[];
        error?: string;
      };

      if (!response.ok || !payload.asset) {
        setStatusMessage({
          tone: "error",
          text: payload.error || `Failed to upload ${file.name}.`,
        });
        return null;
      }

      if (payload.assets) {
        setAssets(payload.assets);
      }

      setStatusMessage({
        tone: "success",
        text: `Uploaded ${payload.asset.name}. Assign or save changes to publish it.`,
      });
      return payload.asset.url;
    } catch {
      setStatusMessage({
        tone: "error",
        text: `Network error uploading ${file.name}.`,
      });
      return null;
    }
  };

  const handleSave = async () => {
    if (!portfolio) return;
    setSaving(true);
    setStatusMessage({ tone: "info", text: "Saving changes to live site..." });

    try {
      const response = await fetch("/api/admin/portfolio", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(portfolio),
      });

      if (response.status === 401) {
        setAuthenticated(false);
        return;
      }

      const payload = (await response.json()) as {
        data?: PortfolioData;
        assets?: MediaAssetItem[];
        error?: string;
      };

      if (!response.ok || !payload.data) {
        setStatusMessage({
          tone: "error",
          text: payload.error || "Failed to save changes.",
        });
        return;
      }

      setPortfolio(payload.data);
      if (payload.assets) setAssets(payload.assets);
      setDirty(false);
      setStatusMessage({
        tone: "success",
        text: "Saved! The live portfolio now reflects your updates.",
      });
    } catch {
      setStatusMessage({
        tone: "error",
        text: "Network error while saving changes.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    const confirmed = window.confirm(
      "Restore all Hero, Selected Works, and Services cards back to the default portfolio layout?"
    );
    if (!confirmed) return;

    setSaving(true);
    try {
      const response = await fetch("/api/admin/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset" }),
      });

      const payload = (await response.json()) as {
        data?: PortfolioData;
        assets?: MediaAssetItem[];
        error?: string;
      };

      if (!response.ok || !payload.data) {
        setStatusMessage({
          tone: "error",
          text: payload.error || "Could not restore defaults.",
        });
        return;
      }

      setPortfolio(payload.data);
      if (payload.assets) setAssets(payload.assets);
      setDirty(false);
      setStatusMessage({
        tone: "success",
        text: "Restored default portfolio configuration.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setPortfolio(null);
  };

  const handleAddHeroCard = (variant: "square" | "tall") => {
    updatePortfolio((prev) => {
      const nextIndex = prev.heroCards.length + 1;
      const defaultPoster = assets.find((a) => a.kind === "image")?.url || "";
      const defaultVideo = assets.find((a) => a.kind === "video")?.url || "";
      const newCard: HeroCardItem = {
        id: `hc-custom-${Date.now().toString(36)}`,
        label:
          variant === "square"
            ? `Poster ${String(nextIndex).padStart(2, "0")}`
            : `Reel ${String(nextIndex).padStart(2, "0")}`,
        category: variant === "square" ? "POSTER" : "REELS",
        variant,
        yOffset: HERO_Y_OFFSETS[prev.heroCards.length % HERO_Y_OFFSETS.length],
        ...(variant === "square"
          ? { imageSrc: defaultPoster }
          : { videoSrc: defaultVideo }),
      };
      return {
        ...prev,
        heroCards: [newCard, ...prev.heroCards],
      };
    });
  };

  const handleAddSelectedWork = (mode: "two-posters" | "single-poster" | "video") => {
    updatePortfolio((prev) => {
      const firstPoster = assets.find((a) => a.kind === "image")?.url || "";
      const secondPoster =
        assets.filter((a) => a.kind === "image")[1]?.url || firstPoster;
      const firstVideo = assets.find((a) => a.kind === "video")?.url || "";
      const preset = ACCENT_PRESETS[prev.selectedWorks.length % ACCENT_PRESETS.length];

      const newWork: SelectedWorkItem = {
        id: `work-${Date.now().toString(36)}`,
        title:
          mode === "video"
            ? "New Video Project"
            : "Graphic Design Posters",
        category:
          mode === "video"
            ? "Video Editing · Reels"
            : "Graphic Design · Posters",
        mediaKind: mode === "video" ? "video" : "image",
        hoverColor: preset.hoverColor,
        hoverGradient: preset.hoverGradient,
        href: "https://www.instagram.com/satheem_visuals?evlk=MW42NDBpbzd3aXVzNQ%3D%3D&utm_source=qr",
        ...(mode === "two-posters"
          ? { posters: [firstPoster, secondPoster] }
          : mode === "single-poster"
            ? { imageSrc: firstPoster }
            : { videoSrc: firstVideo }),
      };

      return {
        ...prev,
        selectedWorks: [...prev.selectedWorks, newWork],
      };
    });
  };

  const handleDeleteUploadedAsset = async (url: string) => {
    const confirmed = window.confirm(
      "Delete this uploaded file permanently from public/uploads/?"
    );
    if (!confirmed) return;

    const response = await fetch("/api/admin/upload", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });

    const payload = (await response.json()) as {
      assets?: MediaAssetItem[];
      error?: string;
    };

    if (!response.ok) {
      setStatusMessage({
        tone: "error",
        text: payload.error || "Could not delete file.",
      });
      return;
    }

    if (payload.assets) {
      setAssets(payload.assets);
    }
    setStatusMessage({
      tone: "success",
      text: "Deleted uploaded file from disk. Save changes if you removed it from cards.",
    });
  };

  if (!authenticated) {
    return (
      <AdminLoginForm
        onSuccess={() => {
          setLoadFailed(false);
          setAuthenticated(true);
        }}
      />
    );
  }

  if (loadFailed) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#121212] px-6 text-white">
        <p className="text-base text-red-300">
          {statusMessage?.text || "Could not load Studio Admin."}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="inline-flex min-h-[48px] items-center rounded-xl bg-[#b30219] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#c80822] cursor-pointer"
        >
          Reload Studio
        </button>
      </div>
    );
  }

  if (loading || !portfolio) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#121212] text-white">
        <div className="flex items-center gap-3 text-base text-[#d4d4d8]">
          <Loader2 className="size-5 animate-spin text-[#b30219]" aria-hidden="true" />
          <span>Loading Satheem Visuals Studio...</span>
        </div>
      </div>
    );
  }

  const filteredAssets = assets.filter((item) =>
    libraryFilter === "all" ? true : item.kind === libraryFilter
  );

  return (
    <div className="min-h-screen bg-[#121212] text-white">
      {/* Top Studio Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#121212]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-[#b30219] font-bold text-white shadow-lg shadow-[#b30219]/30">
              SV
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b30219]">
                Satheem Visuals
              </p>
              <h1 className="text-lg sm:text-xl font-bold text-white">
                Portfolio Media Admin
              </h1>
            </div>
            {dirty && (
              <span className="rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-xs font-medium text-amber-200">
                Unsaved edits
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>View Live Site</span>
              <ExternalLink className="size-4" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={handleResetDefaults}
              disabled={saving}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-medium text-white/85 transition-colors hover:border-white/30 hover:text-white disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              <span>Reset Defaults</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#b30219] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#c80822] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
            >
              {saving ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="size-4" aria-hidden="true" />
              )}
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:border-[#b30219]/60 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
            >
              <LogOut className="size-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        {/* Live Status Banner */}
        <div
          id={statusId}
          role="status"
          aria-live="polite"
          className={`mb-6 rounded-2xl border px-4 py-3 text-sm transition-all ${
            !statusMessage
              ? "border-white/10 bg-white/[0.03] text-[#a1a1aa]"
              : statusMessage.tone === "error"
                ? "border-red-400/50 bg-red-500/15 text-red-200"
                : statusMessage.tone === "success"
                  ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-100"
                  : "border-white/20 bg-white/[0.06] text-white"
          }`}
        >
          {statusMessage?.text ||
            "Upload posters or videos (up to 250 MB for videos), edit cards below, and click Save Changes when ready."}
        </div>

        {/* Navigation Tabs */}
        <nav
          aria-label="Portfolio sections"
          className="mb-8 flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-[#18181b] p-2"
        >
          {(
            [
              {
                id: "hero",
                label: `Hero Posters & Videos (${portfolio.heroCards.length})`,
                icon: ImageIcon,
              },
              {
                id: "works",
                label: `Selected Works (${portfolio.selectedWorks.length})`,
                icon: Layers,
              },
              {
                id: "services",
                label: `Services Media (${portfolio.services.length})`,
                icon: Film,
              },
              {
                id: "library",
                label: `Media Library (${assets.length})`,
                icon: Upload,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer ${
                  active
                    ? "bg-[#b30219] text-white"
                    : "text-[#a1a1aa] hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* TAB 1: HERO POSTERS & VIDEOS */}
        {activeTab === "hero" && (
          <section aria-labelledby="hero-tab-heading" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 id="hero-tab-heading" className="text-2xl font-bold">
                  Hero Conveyor Cards
                </h2>
                <p className="mt-1 text-sm text-[#a1a1aa]">
                  Square frames display graphic design posters. Tall rectangle
                  frames auto-play short reels and edited videos.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => handleAddHeroCard("square")}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-sm font-medium text-white transition-colors hover:border-[#b30219] hover:bg-[#b30219]/20 focus-visible:outline-2 focus-visible:outline-white cursor-pointer"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  <span>Add Hero Poster (Square)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAddHeroCard("tall")}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-sm font-medium text-white transition-colors hover:border-[#b30219] hover:bg-[#b30219]/20 focus-visible:outline-2 focus-visible:outline-white cursor-pointer"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  <span>Add Hero Video (Rectangle)</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {portfolio.heroCards.map((card, index) => {
                const isPoster = card.variant === "square";
                return (
                  <article
                    key={card.id}
                    className="flex flex-col gap-4 rounded-2xl border border-white/12 bg-[#18181b] p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                          isPoster
                            ? "bg-white/10 text-white"
                            : "bg-[#b30219]/25 text-[#fda4af]"
                        }`}
                      >
                        {isPoster
                          ? "Square Frame · Poster"
                          : "Rectangle Frame · Reels/Video"}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={index === 0}
                          aria-label={`Move ${card.label} earlier`}
                          onClick={() =>
                            updatePortfolio((prev) => {
                              const next = [...prev.heroCards];
                              [next[index - 1], next[index]] = [
                                next[index],
                                next[index - 1],
                              ];
                              return { ...prev, heroCards: next };
                            })
                          }
                          className="inline-flex size-11 items-center justify-center rounded-lg border border-white/10 text-white/75 hover:border-white/30 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="size-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={index === portfolio.heroCards.length - 1}
                          aria-label={`Move ${card.label} later`}
                          onClick={() =>
                            updatePortfolio((prev) => {
                              const next = [...prev.heroCards];
                              [next[index], next[index + 1]] = [
                                next[index + 1],
                                next[index],
                              ];
                              return { ...prev, heroCards: next };
                            })
                          }
                          className="inline-flex size-11 items-center justify-center rounded-lg border border-white/10 text-white/75 hover:border-white/30 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="size-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${card.label}`}
                          onClick={() =>
                            updatePortfolio((prev) => ({
                              ...prev,
                              heroCards: prev.heroCards.filter(
                                (item) => item.id !== card.id
                              ),
                            }))
                          }
                          className="inline-flex size-11 items-center justify-center rounded-lg border border-red-400/25 bg-red-500/10 text-red-300 hover:bg-red-500/25 cursor-pointer"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor={`hero-label-${card.id}`}
                          className="text-sm font-medium text-white/90"
                        >
                          Card Label
                        </label>
                        <input
                          id={`hero-label-${card.id}`}
                          type="text"
                          value={card.label}
                          onChange={(e) =>
                            updatePortfolio((prev) => ({
                              ...prev,
                              heroCards: prev.heroCards.map((item) =>
                                item.id === card.id
                                  ? { ...item, label: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          className="admin-field rounded-xl border border-white/15 bg-[#121212] px-3.5 py-2 text-white"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor={`hero-variant-${card.id}`}
                          className="text-sm font-medium text-white/90"
                        >
                          Frame Shape
                        </label>
                        <select
                          id={`hero-variant-${card.id}`}
                          value={card.variant}
                          onChange={(e) => {
                            const nextVariant = e.target.value as
                              | "square"
                              | "tall";
                            updatePortfolio((prev) => ({
                              ...prev,
                              heroCards: prev.heroCards.map((item) =>
                                item.id === card.id
                                  ? {
                                      ...item,
                                      variant: nextVariant,
                                      category:
                                        nextVariant === "square"
                                          ? "POSTER"
                                          : "REELS",
                                    }
                                  : item
                              ),
                            }));
                          }}
                          className="admin-field rounded-xl border border-white/15 bg-[#121212] px-3.5 py-2 text-white"
                        >
                          <option value="square">Square (Poster)</option>
                          <option value="tall">Rectangle (Reels/Video)</option>
                        </select>
                      </div>
                    </div>

                    <AdminMediaPicker
                      label={
                        isPoster
                          ? "Poster Image"
                          : "Video / Reel File"
                      }
                      hint={
                        isPoster
                          ? "Shown in this square Hero frame."
                          : "Auto-plays muted inside this tall Hero frame."
                      }
                      acceptKind={isPoster ? "poster" : "video"}
                      value={
                        isPoster ? card.imageSrc || "" : card.videoSrc || ""
                      }
                      assets={assets}
                      onUploadFile={handleUploadFile}
                      onChange={(url) =>
                        updatePortfolio((prev) => ({
                          ...prev,
                          heroCards: prev.heroCards.map((item) =>
                            item.id === card.id
                              ? isPoster
                                ? { ...item, imageSrc: url, videoSrc: undefined }
                                : { ...item, videoSrc: url, imageSrc: undefined }
                              : item
                          ),
                        }))
                      }
                    />
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 2: SELECTED WORKS */}
        {activeTab === "works" && (
          <section aria-labelledby="works-tab-heading" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 id="works-tab-heading" className="text-2xl font-bold">
                  Selected Works Cards
                </h2>
                <p className="mt-1 text-sm text-[#a1a1aa]">
                  Manage 2-poster showcase frames, single-poster frames, and
                  video/reels frames. Add new edits or replace older ones any
                  time.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => handleAddSelectedWork("two-posters")}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-sm font-medium text-white hover:border-[#b30219] hover:bg-[#b30219]/20 cursor-pointer"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  <span>Add 2-Poster Frame</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAddSelectedWork("single-poster")}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-sm font-medium text-white hover:border-[#b30219] hover:bg-[#b30219]/20 cursor-pointer"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  <span>Add Single Poster</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAddSelectedWork("video")}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-sm font-medium text-white hover:border-[#b30219] hover:bg-[#b30219]/20 cursor-pointer"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  <span>Add Reels / Video</span>
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {portfolio.selectedWorks.map((work, index) => {
                const mode = getWorkLayoutMode(work);
                return (
                  <article
                    key={work.id}
                    className="flex flex-col gap-5 rounded-3xl border border-white/12 bg-[#18181b] p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex size-9 items-center justify-center rounded-xl bg-white/10 text-sm font-bold">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div>
                          <h3 className="text-lg font-semibold text-white">
                            {work.title || "Untitled Work"}
                          </h3>
                          <p className="text-xs text-[#a1a1aa]">
                            {work.category}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={index === 0}
                          aria-label={`Move ${work.title} up`}
                          onClick={() =>
                            updatePortfolio((prev) => {
                              const next = [...prev.selectedWorks];
                              [next[index - 1], next[index]] = [
                                next[index],
                                next[index - 1],
                              ];
                              return { ...prev, selectedWorks: next };
                            })
                          }
                          className="inline-flex size-11 items-center justify-center rounded-lg border border-white/10 text-white/75 hover:border-white/30 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="size-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={index === portfolio.selectedWorks.length - 1}
                          aria-label={`Move ${work.title} down`}
                          onClick={() =>
                            updatePortfolio((prev) => {
                              const next = [...prev.selectedWorks];
                              [next[index], next[index + 1]] = [
                                next[index + 1],
                                next[index],
                              ];
                              return { ...prev, selectedWorks: next };
                            })
                          }
                          className="inline-flex size-11 items-center justify-center rounded-lg border border-white/10 text-white/75 hover:border-white/30 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="size-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${work.title}`}
                          onClick={() =>
                            updatePortfolio((prev) => ({
                              ...prev,
                              selectedWorks: prev.selectedWorks.filter(
                                (item) => item.id !== work.id
                              ),
                            }))
                          }
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-red-400/25 bg-red-500/10 px-3 text-xs font-medium text-red-300 hover:bg-red-500/25 cursor-pointer"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor={`work-title-${work.id}`}
                          className="text-sm font-medium text-white/90"
                        >
                          Project Title
                        </label>
                        <input
                          id={`work-title-${work.id}`}
                          type="text"
                          value={work.title}
                          onChange={(e) =>
                            updatePortfolio((prev) => ({
                              ...prev,
                              selectedWorks: prev.selectedWorks.map((item) =>
                                item.id === work.id
                                  ? { ...item, title: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          className="admin-field rounded-xl border border-white/15 bg-[#121212] px-3.5 py-2 text-white"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor={`work-cat-${work.id}`}
                          className="text-sm font-medium text-white/90"
                        >
                          Category Subtitle
                        </label>
                        <input
                          id={`work-cat-${work.id}`}
                          type="text"
                          value={work.category}
                          onChange={(e) =>
                            updatePortfolio((prev) => ({
                              ...prev,
                              selectedWorks: prev.selectedWorks.map((item) =>
                                item.id === work.id
                                  ? { ...item, category: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          className="admin-field rounded-xl border border-white/15 bg-[#121212] px-3.5 py-2 text-white"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor={`work-mode-${work.id}`}
                          className="text-sm font-medium text-white/90"
                        >
                          Frame Type
                        </label>
                        <select
                          id={`work-mode-${work.id}`}
                          value={mode}
                          onChange={(e) => {
                            const nextMode = e.target.value as
                              | "two-posters"
                              | "single-poster"
                              | "video";
                            const fallbackImg =
                              assets.find((a) => a.kind === "image")?.url || "";
                            const fallbackImg2 =
                              assets.filter((a) => a.kind === "image")[1]
                                ?.url || fallbackImg;
                            const fallbackVideo =
                              assets.find((a) => a.kind === "video")?.url || "";

                            updatePortfolio((prev) => ({
                              ...prev,
                              selectedWorks: prev.selectedWorks.map((item) => {
                                if (item.id !== work.id) return item;
                                if (nextMode === "two-posters") {
                                  return {
                                    ...item,
                                    mediaKind: "image",
                                    videoSrc: undefined,
                                    imageSrc: undefined,
                                    posters: [
                                      item.posters?.[0] ||
                                        item.imageSrc ||
                                        fallbackImg,
                                      item.posters?.[1] || fallbackImg2,
                                    ],
                                  };
                                }
                                if (nextMode === "single-poster") {
                                  return {
                                    ...item,
                                    mediaKind: "image",
                                    videoSrc: undefined,
                                    posters: undefined,
                                    imageSrc:
                                      item.imageSrc ||
                                      item.posters?.[0] ||
                                      fallbackImg,
                                  };
                                }
                                return {
                                  ...item,
                                  mediaKind: "video",
                                  posters: undefined,
                                  imageSrc: undefined,
                                  videoSrc: item.videoSrc || fallbackVideo,
                                };
                              }),
                            }));
                          }}
                          className="admin-field rounded-xl border border-white/15 bg-[#121212] px-3.5 py-2 text-white"
                        >
                          <option value="two-posters">2 Posters Frame</option>
                          <option value="single-poster">
                            Single Poster Frame
                          </option>
                          <option value="video">Reels / Video Frame</option>
                        </select>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor={`work-accent-${work.id}`}
                          className="text-sm font-medium text-white/90"
                        >
                          Hover Accent Color
                        </label>
                        <select
                          id={`work-accent-${work.id}`}
                          value={work.hoverColor}
                          onChange={(e) => {
                            const chosen = ACCENT_PRESETS.find(
                              (p) => p.hoverColor === e.target.value
                            );
                            if (!chosen) return;
                            updatePortfolio((prev) => ({
                              ...prev,
                              selectedWorks: prev.selectedWorks.map((item) =>
                                item.id === work.id
                                  ? {
                                      ...item,
                                      hoverColor: chosen.hoverColor,
                                      hoverGradient: chosen.hoverGradient,
                                    }
                                  : item
                              ),
                            }));
                          }}
                          className="admin-field rounded-xl border border-white/15 bg-[#121212] px-3.5 py-2 text-white"
                        >
                          {ACCENT_PRESETS.map((preset) => (
                            <option
                              key={preset.hoverColor}
                              value={preset.hoverColor}
                            >
                              {preset.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`work-href-${work.id}`}
                        className="text-sm font-medium text-white/90"
                      >
                        Destination Link (Instagram / Case Study URL)
                      </label>
                      <input
                        id={`work-href-${work.id}`}
                        type="url"
                        value={work.href}
                        onChange={(e) =>
                          updatePortfolio((prev) => ({
                            ...prev,
                            selectedWorks: prev.selectedWorks.map((item) =>
                              item.id === work.id
                                ? { ...item, href: e.target.value }
                                : item
                            ),
                          }))
                        }
                        className="admin-field rounded-xl border border-white/15 bg-[#121212] px-3.5 py-2 text-white"
                      />
                    </div>

                    {mode === "two-posters" ? (
                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <AdminMediaPicker
                          label="Left Poster"
                          acceptKind="poster"
                          value={work.posters?.[0] || ""}
                          assets={assets}
                          onUploadFile={handleUploadFile}
                          onChange={(url) =>
                            updatePortfolio((prev) => ({
                              ...prev,
                              selectedWorks: prev.selectedWorks.map((item) =>
                                item.id === work.id
                                  ? {
                                      ...item,
                                      posters: [
                                        url,
                                        item.posters?.[1] || "",
                                      ],
                                    }
                                  : item
                              ),
                            }))
                          }
                        />
                        <AdminMediaPicker
                          label="Right Poster"
                          acceptKind="poster"
                          value={work.posters?.[1] || ""}
                          assets={assets}
                          onUploadFile={handleUploadFile}
                          onChange={(url) =>
                            updatePortfolio((prev) => ({
                              ...prev,
                              selectedWorks: prev.selectedWorks.map((item) =>
                                item.id === work.id
                                  ? {
                                      ...item,
                                      posters: [
                                        item.posters?.[0] || "",
                                        url,
                                      ],
                                    }
                                  : item
                              ),
                            }))
                          }
                        />
                      </div>
                    ) : mode === "single-poster" ? (
                      <AdminMediaPicker
                        label="Poster Image"
                        acceptKind="poster"
                        value={work.imageSrc || ""}
                        assets={assets}
                        onUploadFile={handleUploadFile}
                        onChange={(url) =>
                          updatePortfolio((prev) => ({
                            ...prev,
                            selectedWorks: prev.selectedWorks.map((item) =>
                              item.id === work.id
                                ? { ...item, imageSrc: url }
                                : item
                            ),
                          }))
                        }
                      />
                    ) : (
                      <AdminMediaPicker
                        label="Video / Reel File"
                        hint="Plays muted in loop cleanly inside this Selected Works frame."
                        acceptKind="video"
                        value={work.videoSrc || ""}
                        assets={assets}
                        onUploadFile={handleUploadFile}
                        onChange={(url) =>
                          updatePortfolio((prev) => ({
                            ...prev,
                            selectedWorks: prev.selectedWorks.map((item) =>
                              item.id === work.id
                                ? { ...item, videoSrc: url }
                                : item
                            ),
                          }))
                        }
                      />
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 3: SERVICES MEDIA */}
        {activeTab === "services" && (
          <section aria-labelledby="services-tab-heading" className="space-y-6">
            <div>
              <h2 id="services-tab-heading" className="text-2xl font-bold">
                Services Section Previews
              </h2>
              <p className="mt-1 text-sm text-[#a1a1aa]">
                Optional poster images or video clips displayed alongside each
                service description (`01`, `02`, `03`).
              </p>
            </div>

            <div className="space-y-6">
              {portfolio.services.map((service: ServiceItem, sIndex: number) => (
                <article
                  key={service.number}
                  className="rounded-3xl border border-white/12 bg-[#18181b] p-6"
                >
                  <div className="mb-4 flex items-center gap-3">
                    <span className="font-[family-name:var(--font-red-rose)] text-2xl font-bold text-[#b30219]">
                      {service.number}
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        {service.title}
                      </h3>
                      <p className="text-xs text-[#a1a1aa]">
                        {service.description}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`grid grid-cols-1 gap-5 ${
                      service.media.length > 1 ? "md:grid-cols-3" : ""
                    }`}
                  >
                    {service.media.map((slot, mIndex) => {
                      const isVideoPrefer =
                        service.number === "01" ||
                        Boolean(slot.videoSrc && !slot.imageSrc);
                      return (
                        <div
                          key={`${service.number}-${mIndex}`}
                          className="rounded-2xl border border-white/10 bg-[#121212] p-4"
                        >
                          <AdminMediaPicker
                            label={slot.label || `Slot ${mIndex + 1}`}
                            acceptKind={isVideoPrefer ? "video" : "poster"}
                            value={slot.videoSrc || slot.imageSrc || ""}
                            assets={assets}
                            onUploadFile={handleUploadFile}
                            onChange={(url) =>
                              updatePortfolio((prev) => ({
                                ...prev,
                                services: prev.services.map((svc, i) => {
                                  if (i !== sIndex) return svc;
                                  return {
                                    ...svc,
                                    media: svc.media.map((m, j) =>
                                      j !== mIndex
                                        ? m
                                        : isVideoPrefer
                                          ? {
                                              ...m,
                                              videoSrc: url || undefined,
                                              imageSrc: undefined,
                                            }
                                          : {
                                              ...m,
                                              imageSrc: url || undefined,
                                              videoSrc: undefined,
                                            }
                                    ),
                                  };
                                }),
                              }))
                            }
                          />
                        </div>
                      );
                    })}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* TAB 4: MEDIA LIBRARY */}
        {activeTab === "library" && (
          <section aria-labelledby="library-tab-heading" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 id="library-tab-heading" className="text-2xl font-bold">
                  Studio Media Library
                </h2>
                <p className="mt-1 text-sm text-[#a1a1aa]">
                  Upload new graphic design posters (up to 25 MB) or videos (up
                  to 250 MB) straight from your computer.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <input
                  ref={posterLibraryInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif,.jpg,.jpeg,.png,.webp,.gif,.avif"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) await handleUploadFile(file, "poster");
                  }}
                  className="visually-hidden"
                  tabIndex={-1}
                  aria-hidden="true"
                />
                <input
                  ref={videoLibraryInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) await handleUploadFile(file, "video");
                  }}
                  className="visually-hidden"
                  tabIndex={-1}
                  aria-hidden="true"
                />
                <button
                  type="button"
                  onClick={() => posterLibraryInputRef.current?.click()}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-sm font-medium text-white hover:border-[#b30219] hover:bg-[#b30219]/20 cursor-pointer"
                >
                  <Upload className="size-4" aria-hidden="true" />
                  <span>Upload New Poster</span>
                </button>
                <button
                  type="button"
                  onClick={() => videoLibraryInputRef.current?.click()}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#b30219] px-4 py-2 text-sm font-semibold text-white hover:bg-[#c80822] cursor-pointer"
                >
                  <Upload className="size-4" aria-hidden="true" />
                  <span>Upload New Video</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {(["all", "image", "video"] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setLibraryFilter(kind)}
                  className={`min-h-[44px] rounded-full px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                    libraryFilter === kind
                      ? "bg-white text-[#121212]"
                      : "border border-white/15 bg-white/[0.04] text-white/80 hover:text-white"
                  }`}
                >
                  {kind === "all"
                    ? `All (${assets.length})`
                    : kind === "image"
                      ? `Posters (${assets.filter((a) => a.kind === "image").length})`
                      : `Videos (${assets.filter((a) => a.kind === "video").length})`}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredAssets.map((item) => (
                <article
                  key={item.url}
                  className="flex flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#18181b]"
                >
                  <div className="relative h-48 w-full bg-[#0b0b0b]">
                    {item.kind === "video" ? (
                      <video
                        src={item.url}
                        controls
                        muted
                        playsInline
                        preload="metadata"
                        className="size-full object-contain"
                      />
                    ) : (
                      <img
                        src={item.url}
                        alt={item.name}
                        loading="lazy"
                        className="size-full object-contain"
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                    <div>
                      <p className="truncate text-sm font-semibold text-white">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#a1a1aa]">
                        {item.folder} · {formatBytes(item.sizeBytes)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-white/[0.07] px-2 py-1 text-[11px] font-medium text-white/80">
                        {item.deletable ? "Uploaded" : "Built-in"}
                      </span>
                      {item.deletable && (
                        <button
                          type="button"
                          onClick={() => handleDeleteUploadedAsset(item.url)}
                          className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-red-400/30 bg-red-500/10 px-3 text-xs font-medium text-red-200 hover:bg-red-500/25 cursor-pointer"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                          <span>Delete File</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
