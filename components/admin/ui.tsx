"use client";

import { useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { ImagePlus, Search, Trash2, Upload, X } from "lucide-react";
import { statusBadgeClass } from "./types";

export const inputClass =
  "w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-brand";

export const primaryBtnClass =
  "inline-flex items-center justify-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-hover disabled:opacity-60";

export const secondaryBtnClass =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-brand disabled:opacity-60";

export const dangerBtnClass =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-brand transition-colors hover:bg-cream-alt disabled:opacity-60";

export function AdminPageHeader({
  title,
  count,
  subtitle,
  actions,
}: {
  title: string;
  count?: number;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="font-serif text-2xl font-bold text-ink">
          {title}
          {typeof count === "number" ? ` (${count})` : ""}
        </h2>
        {subtitle && <p className="mt-0.5 text-xs text-ink-soft">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function AdminCard({
  children,
  tone = "white",
  className = "",
}: {
  children: ReactNode;
  tone?: "white" | "muted";
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-border p-5 ${
        tone === "muted" ? "bg-cream-alt" : "bg-white"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function AdminStatCard({
  label,
  value,
  hint,
  tone = "white",
  onClick,
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: "white" | "brand";
  onClick?: () => void;
}) {
  const isBrand = tone === "brand";
  const classes = `w-full rounded-2xl border border-border p-5 text-left transition-colors ${
    isBrand
      ? "bg-brand text-white hover:opacity-95"
      : "bg-white text-ink hover:border-brand"
  }`;

  const content = (
    <>
      <p
        className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${
          isBrand ? "text-white/80" : "text-ink-soft"
        }`}
      >
        {label}
      </p>
      <p className="mt-2 font-serif text-3xl font-bold">{value}</p>
      {hint && (
        <p
          className={`mt-1 text-xs ${
            isBrand ? "text-white/80" : "text-ink-soft"
          }`}
        >
          {hint}
        </p>
      )}
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={classes}>
        {content}
      </button>
    );
  }
  return <div className={classes}>{content}</div>;
}

export function AdminStatusBadge({
  status,
  label,
}: {
  status: string;
  label?: string;
}) {
  return (
    <span
      className={`inline-flex shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${statusBadgeClass(
        status
      )}`}
    >
      {label || status.replace(/_/g, " ")}
    </span>
  );
}

export function AdminEmptyState({ message }: { message: string }) {
  return (
    <p className="rounded-xl border border-border bg-cream px-4 py-8 text-center text-sm text-ink-soft">
      {message}
    </p>
  );
}

export function AdminSearchInput({
  value,
  onChange,
  placeholder,
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-border bg-white py-2.5 pl-10 pr-4 text-sm text-ink outline-none focus:border-brand"
      />
    </div>
  );
}

export function AdminFormPanel({
  title,
  onClose,
  onSubmit,
  children,
}: {
  title: string;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  children: ReactNode;
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 rounded-2xl border border-border bg-cream-alt p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-serif text-lg font-bold text-ink">{title}</h3>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-soft hover:bg-white hover:text-ink"
          aria-label="Close form"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      {children}
    </form>
  );
}

export function AdminDrawer({
  open,
  onClose,
  eyebrow,
  title,
  meta,
  children,
}: {
  open: boolean;
  onClose: () => void;
  eyebrow?: string;
  title: string;
  meta?: ReactNode;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-brand-deep/40"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col overflow-y-auto bg-white p-6 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
          <div className="min-w-0">
            {eyebrow && (
              <p className="text-xs font-semibold uppercase tracking-wider text-brand">
                {eyebrow}
              </p>
            )}
            <h3 className="mt-1 truncate font-serif text-2xl font-bold text-ink">
              {title}
            </h3>
            {meta && <div className="mt-2 flex flex-wrap gap-2">{meta}</div>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-ink-soft hover:border-brand hover:text-ink"
            aria-label="Close drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-5 space-y-5">{children}</div>
      </div>
    </div>
  );
}

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_IMAGE_EXTS = new Set([
  "jpg",
  "jpeg",
  "png",
  "webp",
  "gif",
  "heic",
  "heif",
]);

export function AdminImageUpload({
  label = "Photo",
  folder,
  value,
  onChange,
  onError,
}: {
  label?: string;
  folder: "products" | "services" | "staff";
  value: string;
  onChange: (url: string) => void;
  onError?: (msg: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  function reportError(msg: string) {
    setError(msg);
    onError?.(msg);
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");

    if (file.size > MAX_UPLOAD_BYTES) {
      reportError("Image is too large. Max size is 10 MB.");
      return;
    }

    const ext = (file.name.split(".").pop() || "").toLowerCase();
    const isImageMime = file.type.startsWith("image/");
    if (!isImageMime && !ALLOWED_IMAGE_EXTS.has(ext)) {
      reportError("Use JPG, PNG, WebP, GIF, or iPhone HEIC/HEIF.");
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const body = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !body.url) {
        reportError(body.error || "Upload failed. Please try again.");
        return;
      }
      onChange(body.url);
    } catch {
      reportError("Network error while uploading photo.");
    } finally {
      setUploading(false);
    }
  }

  const isHeicUrl = /\.(heic|heif)(\?|$)/i.test(value);

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-ink">{label}</p>
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-white p-3">
        {value ? (
          isHeicUrl ? (
            <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl border border-border bg-cream-alt text-center text-[10px] font-semibold text-brand">
              <ImagePlus className="mb-0.5 h-4 w-4" />
              HEIC
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt={label}
              className="h-16 w-16 shrink-0 rounded-xl border border-border object-cover object-center"
            />
          )
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-dashed border-border bg-cream text-ink-soft">
            <ImagePlus className="h-5 w-5" />
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/*,.heic,.heif"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className={secondaryBtnClass}
            >
              <Upload className="h-3.5 w-3.5 text-brand" />
              {uploading ? "Uploading..." : value ? "Change photo" : "Upload photo"}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-ink-soft hover:bg-cream-alt hover:text-brand"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>
          <p className="text-[11px] text-ink-soft">
            JPG, PNG, WebP, GIF, or iPhone HEIC/HEIF · Max 10 MB
          </p>
        </div>
      </div>

      {error && (
        <p className="text-xs font-medium text-brand">{error}</p>
      )}

      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Or paste an image URL (optional)"
        className={inputClass}
      />
    </div>
  );
}
