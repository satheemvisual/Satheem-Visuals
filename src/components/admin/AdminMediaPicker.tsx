"use client";

import React, { useId, useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import type { MediaAssetItem } from "@/lib/portfolioStore";

interface AdminMediaPickerProps {
  label: string;
  hint?: string;
  acceptKind: "poster" | "video";
  value: string;
  assets: MediaAssetItem[];
  onChange: (nextUrl: string) => void;
  onUploadFile: (
    file: File,
    kind: "poster" | "video"
  ) => Promise<string | null>;
}

export function AdminMediaPicker({
  label,
  hint,
  acceptKind,
  value,
  assets,
  onChange,
  onUploadFile,
}: AdminMediaPickerProps) {
  const selectId = useId();
  const hintId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const expectedAssetKind = acceptKind === "video" ? "video" : "image";
  const matchingAssets = assets.filter((item) => item.kind === expectedAssetKind);
  const hasCurrentInList =
    !value || matchingAssets.some((item) => item.url === value);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const uploadedUrl = await onUploadFile(file, acceptKind);
      if (uploadedUrl) {
        onChange(uploadedUrl);
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={selectId}
          className="text-sm font-medium text-white/90"
        >
          {label}
        </label>
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#b30219]/60 bg-[#b30219]/15 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#b30219] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
        >
          {uploading ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Upload className="size-4" aria-hidden="true" />
          )}
          <span>
            {uploading
              ? "Uploading..."
              : acceptKind === "video"
                ? "Upload Video"
                : "Upload Poster"}
          </span>
        </button>
      </div>

      {hint && (
        <p id={hintId} className="text-xs text-[#a1a1aa]">
          {hint}
        </p>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={
          acceptKind === "video"
            ? "video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v"
            : "image/jpeg,image/png,image/webp,image/gif,image/avif,.jpg,.jpeg,.png,.webp,.gif,.avif"
        }
        onChange={handleFileChange}
        className="visually-hidden"
        tabIndex={-1}
        aria-hidden="true"
      />

      <select
        id={selectId}
        value={value}
        aria-describedby={hint ? hintId : undefined}
        onChange={(e) => onChange(e.target.value)}
        className="admin-field w-full rounded-xl border border-white/15 bg-[#121212] px-3.5 py-2.5 text-white transition-colors focus:border-[#b30219] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <option value="">
          {acceptKind === "video"
            ? "Select a video or upload one..."
            : "Select a poster or upload one..."}
        </option>
        {!hasCurrentInList && value && (
          <option value={value}>{value} (Current)</option>
        )}
        {matchingAssets.map((item) => (
          <option key={item.url} value={item.url}>
            {item.name} ({item.folder})
          </option>
        ))}
      </select>

      {value ? (
        <div className="relative h-32 w-full overflow-hidden rounded-xl border border-white/10 bg-[#0b0b0b]">
          {acceptKind === "video" ? (
            <video
              key={value}
              src={value}
              controls
              muted
              playsInline
              preload="metadata"
              className="size-full object-contain"
            />
          ) : (
            <img
              src={value}
              alt={label}
              className="size-full object-contain"
            />
          )}
        </div>
      ) : (
        <div className="flex h-20 items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#121212]/60 text-xs text-[#969593]">
          No {acceptKind} selected yet
        </div>
      )}
    </div>
  );
}
