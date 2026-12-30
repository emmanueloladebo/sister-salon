"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  Bold,
  Copy,
  Download,
  Eye,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  Mail,
  PenLine,
  Plus,
  RefreshCw,
  Send,
  Trash2,
  Users,
} from "lucide-react";
import { formatLagosDate, formatLagosTime } from "@/lib/format";
import {
  NEWSLETTER_FONTS,
  NEWSLETTER_STYLES,
  renderNewsletterHtml,
  type NewsletterCampaignRecord,
  type NewsletterStyle,
} from "@/lib/newsletter";
import type { TabProps } from "./types";
import {
  AdminCard,
  AdminEmptyState,
  AdminPageHeader,
  AdminSearchInput,
  AdminStatusBadge,
  inputClass,
  primaryBtnClass,
  secondaryBtnClass,
} from "./ui";

type ResendSegment = { id: string; name: string; created_at?: string };
type SubView = "compose" | "campaigns" | "audience";

export function NewsletterStudio({ data, refresh, showToast }: TabProps) {
  const [view, setView] = useState<SubView>("compose");

  // Remote studio state
  const [campaigns, setCampaigns] = useState<NewsletterCampaignRecord[]>([]);
  const [segments, setSegments] = useState<ResendSegment[]>([]);
  const [groqConfigured, setGroqConfigured] = useState(false);
  const [resendConfigured, setResendConfigured] = useState(false);
  const [storageReady, setStorageReady] = useState(true);
  const [loadingStudio, setLoadingStudio] = useState(false);

  // Composer state
  const [draftId, setDraftId] = useState<string | null>(null);
  const [aiConcept, setAiConcept] = useState("");
  const [generating, setGenerating] = useState(false);
  const [style, setStyle] = useState<NewsletterStyle>("editorial");
  const [subject, setSubject] = useState("");
  const [preheader, setPreheader] = useState("");
  const [body, setBody] = useState("");
  const [ctaLabel, setCtaLabel] = useState("Book an appointment");
  const [ctaUrl, setCtaUrl] = useState("https://sister-salon.vercel.app/book");
  const [segmentId, setSegmentId] = useState("");
  const [testEmail, setTestEmail] = useState(data.session.email || "");
  const [showPreview, setShowPreview] = useState(true);
  const [savingDraft, setSavingDraft] = useState(false);
  const [sending, setSending] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [textColor, setTextColor] = useState("#6b2737");
  const [fontMenuOpen, setFontMenuOpen] = useState(false);
  const [editorMode, setEditorMode] = useState<"visual" | "html">("visual");
  const bodyRef = useRef<HTMLTextAreaElement | null>(null);
  const imgInputRef = useRef<HTMLInputElement | null>(null);

  function insertAtCursor(before: string, after = "", placeholder = "") {
    const el = bodyRef.current;
    if (!el) {
      setBody((prev) => `${prev}${prev ? "\n\n" : ""}${before}${placeholder}${after}`);
      return;
    }
    const start = el.selectionStart ?? body.length;
    const end = el.selectionEnd ?? body.length;
    const selected = body.slice(start, end) || placeholder;
    const next = `${body.slice(0, start)}${before}${selected}${after}${body.slice(end)}`;
    setBody(next);
    setShowPreview(true);
    setTimeout(() => {
      el.focus();
      const cursor = start + before.length + selected.length + after.length;
      el.setSelectionRange(cursor, cursor);
    }, 0);
  }

  async function handleInsertImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      showToast("Image is too large. Max size is 10 MB.");
      return;
    }
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "newsletter");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        showToast(json.error || "Could not upload image");
        return;
      }
      const alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
      setBody((prev) => `${prev}${prev.trim() ? "\n\n" : ""}![${alt}](${json.url})\n\n`);
      setShowPreview(true);
      showToast("Image added to email");
    } catch {
      showToast("Network error while uploading image");
    } finally {
      setUploadingImg(false);
    }
  }

  // Audience & Segment state
  const [newSegName, setNewSegName] = useState("");
  const [creatingSeg, setCreatingSeg] = useState(false);
  const [syncingSegId, setSyncingSegId] = useState<string | null>(null);
  const [subSearch, setSubSearch] = useState("");
  const [subFilter, setSubFilter] = useState<"all" | "subscribed" | "unsubscribed">("all");

  const loadStudio = useCallback(async () => {
    setLoadingStudio(true);
    try {
      const res = await fetch("/api/admin/newsletter/campaigns");
      if (!res.ok) return;
      const json = (await res.json()) as {
        campaigns: NewsletterCampaignRecord[];
        segments: ResendSegment[];
        groqConfigured: boolean;
        resendConfigured: boolean;
        storageReady: boolean;
      };
      setCampaigns(json.campaigns || []);
      setSegments(json.segments || []);
      setGroqConfigured(Boolean(json.groqConfigured));
      setResendConfigured(Boolean(json.resendConfigured));
      setStorageReady(Boolean(json.storageReady));
      if (json.segments?.length && !segmentId) {
        setSegmentId(json.segments[0].id);
      }
    } finally {
      setLoadingStudio(false);
    }
  }, [segmentId]);

  useEffect(() => {
    loadStudio();
    const id = "tss-newsletter-fonts";
    if (typeof document !== "undefined" && !document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Lato:wght@400;700&family=Lora:wght@400;700&family=Montserrat:wght@400;600;700&family=Open+Sans:wght@400;600;700&family=Playfair+Display:wght@400;700&display=swap";
      document.head.appendChild(link);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const previewHtml = useMemo(
    () =>
      renderNewsletterHtml({
        subject: subject || "Your newsletter subject",
        preheader,
        body,
        ctaLabel,
        ctaUrl,
        style,
      }),
    [subject, preheader, body, ctaLabel, ctaUrl, style]
  );

  const filteredSubs = useMemo(() => {
    const q = subSearch.trim().toLowerCase();
    return data.subscribers.filter((s) => {
      if (subFilter !== "all" && s.status !== subFilter) return false;
      if (!q) return true;
      return (
        s.email.toLowerCase().includes(q) || s.source.toLowerCase().includes(q)
      );
    });
  }, [data.subscribers, subSearch, subFilter]);

  async function handleGenerateAi() {
    if (!aiConcept.trim()) {
      showToast("Write a short note about what you want to send");
      return;
    }
    setGenerating(true);
    try {
      const res = await fetch("/api/admin/newsletter/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ concept: aiConcept, style }),
      });
      const json = (await res.json()) as {
        subject?: string;
        preheader?: string;
        body?: string;
        cta_label?: string;
        cta_url?: string;
        error?: string;
      };
      if (!res.ok) {
        showToast(json.error || "Could not draft newsletter");
        return;
      }
      if (json.subject) setSubject(json.subject);
      if (json.preheader) setPreheader(json.preheader);
      if (json.body) setBody(json.body);
      if (json.cta_label) setCtaLabel(json.cta_label);
      if (json.cta_url) setCtaUrl(json.cta_url);
      showToast("Draft ready — review before sending");
    } finally {
      setGenerating(false);
    }
  }

  async function handleSaveDraft() {
    if (!subject.trim()) {
      showToast("Add a subject line first");
      return;
    }
    setSavingDraft(true);
    try {
      const seg = segments.find((s) => s.id === segmentId);
      const res = await fetch("/api/admin/newsletter/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_draft",
          campaign: {
            id: draftId || undefined,
            subject,
            preheader,
            body,
            cta_label: ctaLabel,
            cta_url: ctaUrl,
            style,
            segment_id: segmentId || null,
            segment_name: seg?.name || null,
            status: "draft",
          },
        }),
      });
      const json = (await res.json()) as {
        campaign?: NewsletterCampaignRecord;
        error?: string;
      };
      if (!res.ok || !json.campaign) {
        showToast(json.error || "Could not save draft");
        return;
      }
      setDraftId(json.campaign.id);
      showToast("Draft saved");
      await loadStudio();
    } finally {
      setSavingDraft(false);
    }
  }

  async function handleSend(mode: "test" | "send") {
    if (!subject.trim() || !body.trim()) {
      showToast("Add a subject and message first");
      return;
    }
    if (mode === "send") {
      if (!segmentId) {
        showToast("Choose or create a Resend segment first");
        return;
      }
      const segName =
        segments.find((s) => s.id === segmentId)?.name || segmentId;
      if (
        !window.confirm(
          `Send "${subject}" to everyone in segment "${segName}"?`
        )
      ) {
        return;
      }
    }

    setSending(true);
    try {
      const seg = segments.find((s) => s.id === segmentId);
      const res = await fetch("/api/admin/newsletter/campaigns", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          to: testEmail,
          campaign: {
            id: draftId || undefined,
            subject,
            preheader,
            body,
            cta_label: ctaLabel,
            cta_url: ctaUrl,
            style,
            segment_id: segmentId || null,
            segment_name: seg?.name || null,
          },
        }),
      });
      const json = (await res.json()) as { error?: string; sentTo?: string };
      if (!res.ok) {
        showToast(json.error || "Send failed");
        return;
      }
      if (mode === "test") {
        showToast(`Test sent to ${json.sentTo || testEmail}`);
      } else {
        showToast("Newsletter sent via Resend");
        setDraftId(null);
        await loadStudio();
        setView("campaigns");
      }
    } finally {
      setSending(false);
    }
  }

  async function handleCreateSegment(e: FormEvent) {
    e.preventDefault();
    if (!newSegName.trim()) return;
    setCreatingSeg(true);
    try {
      const res = await fetch("/api/admin/newsletter/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create_segment", name: newSegName }),
      });
      const json = (await res.json()) as {
        segment?: ResendSegment;
        error?: string;
      };
      if (!res.ok || !json.segment) {
        showToast(json.error || "Could not create segment");
        return;
      }
      setNewSegName("");
      setSegmentId(json.segment.id);
      showToast(`Segment "${json.segment.name}" created`);
      await loadStudio();
    } finally {
      setCreatingSeg(false);
    }
  }

  async function handleSyncSegment(id: string) {
    setSyncingSegId(id);
    try {
      const res = await fetch("/api/admin/newsletter/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync_subscribers", segment_id: id }),
      });
      const json = (await res.json()) as {
        synced?: number;
        total?: number;
        error?: string;
      };
      if (!res.ok) {
        showToast(json.error || "Could not sync subscribers");
        return;
      }
      showToast(`Synced ${json.synced}/${json.total} subscribers`);
    } finally {
      setSyncingSegId(null);
    }
  }

  async function handleDeleteCampaign(id: string) {
    if (!window.confirm("Delete this saved newsletter?")) return;
    const res = await fetch(
      `/api/admin/newsletter/campaigns?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      if (draftId === id) setDraftId(null);
      showToast("Newsletter deleted");
      await loadStudio();
    }
  }

  function loadIntoEditor(c: NewsletterCampaignRecord) {
    setDraftId(c.status === "draft" ? c.id : null);
    setSubject(c.subject);
    setPreheader(c.preheader);
    setBody(c.body);
    setCtaLabel(c.cta_label);
    setCtaUrl(c.cta_url);
    setStyle(c.style);
    if (c.segment_id) setSegmentId(c.segment_id);
    setView("compose");
    showToast(c.status === "draft" ? "Draft loaded" : "Loaded as new draft");
  }

  async function removeSubscriber(id: string) {
    if (!window.confirm("Remove this subscriber?")) return;
    await fetch(`/api/admin/newsletter?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    showToast("Subscriber removed");
    await refresh();
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Newsletter"
        count={data.subscribers.filter((s) => s.status === "subscribed").length}
        subtitle="Write with AI (Groq), save drafts, manage Resend segments, and send emails."
        actions={
          <button
            type="button"
            onClick={loadStudio}
            disabled={loadingStudio}
            className={secondaryBtnClass}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loadingStudio ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        }
      />

      {/* Setup Pills */}
      <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
        <span
          className={`rounded-full border px-3 py-1 ${
            groqConfigured
              ? "border-brand/25 bg-cream-alt text-brand"
              : "border-border bg-white text-ink-soft"
          }`}
        >
          {groqConfigured ? "Groq AI ready" : "Add GROQ_API_KEY for AI drafts"}
        </span>
        <span
          className={`rounded-full border px-3 py-1 ${
            resendConfigured
              ? "border-brand/25 bg-cream-alt text-brand"
              : "border-border bg-white text-ink-soft"
          }`}
        >
          {resendConfigured
            ? "Resend connected"
            : "Add RESEND_API_KEY to send"}
        </span>
        {!storageReady && (
          <span className="rounded-full border border-border bg-cream px-3 py-1 text-ink">
            Run supabase/newsletters.sql to save drafts in Supabase
          </span>
        )}
      </div>

      {/* Studio Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "compose", label: "Write & send", icon: PenLine },
            {
              id: "campaigns",
              label: `Saved (${campaigns.length})`,
              icon: Mail,
            },
            {
              id: "audience",
              label: `Segments & list (${data.subscribers.length})`,
              icon: Users,
            },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                active
                  ? "border-brand bg-brand text-white"
                  : "border-border bg-white text-ink hover:border-brand"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* 1. COMPOSE & AI WRITER */}
      {view === "compose" && (
        <div className="space-y-5">
          {/* AI Assistant Box */}
          <AdminCard tone="muted" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-serif text-lg font-bold text-ink">
                  Draft with AI (Groq)
                </h3>
                <p className="text-xs text-ink-soft">
                  Write your idea in plain words. AI will draft the subject and
                  email body in our tone.
                </p>
              </div>
              <button
                type="button"
                disabled={generating}
                onClick={handleGenerateAi}
                className={primaryBtnClass}
              >
                <PenLine className="h-3.5 w-3.5" />
                {generating ? "Writing..." : "Draft newsletter"}
              </button>
            </div>
            <textarea
              rows={2}
              value={aiConcept}
              onChange={(e) => setAiConcept(e.target.value)}
              placeholder="e.g. We are open this weekend for braids and wig installs. Remind clients to book early and stop by TSS Café while they wait."
              className={inputClass}
            />
          </AdminCard>

          {/* Template Style Picker */}
          <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
            {NEWSLETTER_STYLES.map((s) => {
              const active = style === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setStyle(s.id);
                    setShowPreview(true);
                  }}
                  className={`rounded-2xl border p-3.5 text-left transition-colors ${
                    active
                      ? "border-brand bg-brand text-white"
                      : "border-border bg-white text-ink hover:border-brand/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={`text-[10px] font-semibold uppercase tracking-wider ${
                        active ? "text-cream-alt" : "text-brand"
                      }`}
                    >
                      {s.badge}
                    </p>
                    {active && (
                      <span className="rounded-full bg-white px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-brand">
                        Selected
                      </span>
                    )}
                  </div>
                  <p
                    className={`mt-1 text-sm font-bold ${
                      active ? "text-white" : "text-ink"
                    }`}
                  >
                    {s.label}
                  </p>
                  <p
                    className={`mt-0.5 text-xs ${
                      active ? "text-cream-alt" : "text-ink-soft"
                    }`}
                  >
                    {s.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Editor Fields */}
          <AdminCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif text-lg font-bold text-ink">
                {draftId ? "Editing saved draft" : "Email content"}
              </h3>
              <button
                type="button"
                onClick={() => setShowPreview((v) => !v)}
                className={secondaryBtnClass}
              >
                <Eye className="h-3.5 w-3.5" />
                {showPreview ? "Hide preview" : "Preview email"}
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-ink">
                Subject line *
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Weekend hair slots are open"
                  className={`mt-1 font-normal ${inputClass}`}
                />
              </label>
              <label className="block text-xs font-semibold text-ink">
                Preview text (preheader)
                <input
                  value={preheader}
                  onChange={(e) => setPreheader(e.target.value)}
                  placeholder="Book your chair before Friday fills up."
                  className={`mt-1 font-normal ${inputClass}`}
                />
              </label>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold text-ink">
                  Message body *
                </label>
                <div className="flex items-center gap-1 rounded-full border border-border bg-cream p-0.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setEditorMode("visual")}
                    className={`rounded-full px-3 py-1 transition-colors ${
                      editorMode === "visual"
                        ? "bg-brand text-white"
                        : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    Visual editor
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorMode("html")}
                    className={`rounded-full px-3 py-1 transition-colors ${
                      editorMode === "html"
                        ? "bg-brand text-white"
                        : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    Custom HTML
                  </button>
                </div>
              </div>

              {editorMode === "visual" ? (
                <>
                  {/* Rich Formatting Toolbar */}
                  <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-cream p-1.5">
                    <button
                      type="button"
                      title="Bold"
                      onClick={() => insertAtCursor("**", "**", "bold text")}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-white text-ink hover:border-brand hover:text-brand"
                    >
                      <Bold className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Italic"
                      onClick={() => insertAtCursor("*", "*", "italic text")}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-white text-ink hover:border-brand hover:text-brand"
                    >
                      <Italic className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Heading"
                      onClick={() =>
                        insertAtCursor("\n\n## ", "\n\n", "Section heading")
                      }
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-white px-2 text-[11px] font-semibold text-ink hover:border-brand hover:text-brand"
                    >
                      <Heading2 className="h-3.5 w-3.5" />
                      H2
                    </button>
                    <button
                      type="button"
                      title="Subheading"
                      onClick={() =>
                        insertAtCursor("\n\n### ", "\n\n", "Subheading")
                      }
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-white px-2 text-[11px] font-semibold text-ink hover:border-brand hover:text-brand"
                    >
                      <Heading3 className="h-3.5 w-3.5" />
                      H3
                    </button>
                    <button
                      type="button"
                      title="Bullet list"
                      onClick={() =>
                        insertAtCursor(
                          "\n\n- ",
                          "\n- Second item\n\n",
                          "First item"
                        )
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-white text-ink hover:border-brand hover:text-brand"
                    >
                      <List className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Insert link"
                      onClick={() =>
                        insertAtCursor(
                          "[",
                          "](https://sister-salon.vercel.app/book)",
                          "link text"
                        )
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-white text-ink hover:border-brand hover:text-brand"
                    >
                      <Link2 className="h-3.5 w-3.5" />
                    </button>

                    {/* Text Color Control */}
                    <div className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-white px-1.5">
                      <input
                        type="color"
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
                        title="Pick text color"
                        className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          insertAtCursor(
                            `{color:${textColor}}`,
                            "{/color}",
                            "colored text"
                          )
                        }
                        className="text-[11px] font-semibold text-ink hover:text-brand"
                      >
                        Color
                      </button>
                    </div>

                    {/* Font Control (each font rendered in its own typeface) */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setFontMenuOpen((v) => !v)}
                        title="Apply font to selected text"
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-white px-2.5 text-[11px] font-semibold text-ink hover:border-brand hover:text-brand"
                      >
                        Font
                      </button>
                      {fontMenuOpen && (
                        <>
                          <button
                            type="button"
                            aria-label="Close font menu"
                            onClick={() => setFontMenuOpen(false)}
                            className="fixed inset-0 z-20 cursor-default"
                          />
                          <div className="absolute left-0 top-9 z-30 w-48 overflow-hidden rounded-xl border border-border bg-white py-1 shadow-lg">
                            {NEWSLETTER_FONTS.map((f) => (
                              <button
                                key={f.id}
                                type="button"
                                onClick={() => {
                                  insertAtCursor(
                                    `{font:${f.id}}`,
                                    "{/font}",
                                    "styled text"
                                  );
                                  setFontMenuOpen(false);
                                }}
                                style={{ fontFamily: f.family }}
                                className="block w-full px-3 py-2 text-left text-sm text-ink hover:bg-cream-alt hover:text-brand"
                              >
                                {f.label}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Upload Image or GIF */}
                    <input
                      ref={imgInputRef}
                      type="file"
                      accept="image/*,.gif,.heic,.heif"
                      onChange={handleInsertImage}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingImg}
                      onClick={() => imgInputRef.current?.click()}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-white px-2.5 text-[11px] font-semibold text-brand hover:bg-cream-alt disabled:opacity-60"
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      {uploadingImg ? "Uploading..." : "Add image"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const url = window.prompt(
                          "Paste a GIF URL (e.g. from Giphy or Tenor ending in .gif):"
                        );
                        if (!url?.trim()) return;
                        setBody(
                          (prev) =>
                            `${prev}${prev.trim() ? "\n\n" : ""}![GIF](${url.trim()})\n\n`
                        );
                        setShowPreview(true);
                        showToast("GIF added to email");
                      }}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-white px-2.5 text-[11px] font-semibold text-ink hover:border-brand hover:text-brand"
                    >
                      GIF
                    </button>
                  </div>

                  <textarea
                    ref={bodyRef}
                    rows={10}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Write your message here. Leave a blank line between paragraphs."
                    className={`font-normal ${inputClass}`}
                  />
                </>
              ) : (
                <div className="space-y-2">
                  <p className="text-[11px] text-ink-soft">
                    Paste a complete HTML/CSS email template starting with{" "}
                    <code className="rounded bg-cream-alt px-1 py-0.5 text-brand">
                      &lt;!doctype html&gt;
                    </code>{" "}
                    or{" "}
                    <code className="rounded bg-cream-alt px-1 py-0.5 text-brand">
                      &lt;html&gt;
                    </code>
                    . It will preview and send exactly as pasted.
                  </p>
                  <textarea
                    rows={12}
                    value={body}
                    onChange={(e) => {
                      setBody(e.target.value);
                      setShowPreview(true);
                    }}
                    placeholder="<!doctype html><html><body>...</body></html>"
                    className={`font-mono text-xs ${inputClass}`}
                  />
                </div>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-ink">
                Button label
                <input
                  value={ctaLabel}
                  onChange={(e) => setCtaLabel(e.target.value)}
                  className={`mt-1 font-normal ${inputClass}`}
                />
              </label>
              <label className="block text-xs font-semibold text-ink">
                Button link
                <input
                  value={ctaUrl}
                  onChange={(e) => setCtaUrl(e.target.value)}
                  className={`mt-1 font-normal ${inputClass}`}
                />
              </label>
            </div>

            {showPreview && (
              <div className="overflow-hidden rounded-2xl border border-border bg-cream">
                <iframe
                  title="Newsletter email preview"
                  srcDoc={previewHtml}
                  className="h-[460px] w-full bg-cream"
                  sandbox=""
                />
              </div>
            )}

            {/* Send Controls */}
            <div className="space-y-3 border-t border-border pt-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-ink">
                  Resend segment
                  <select
                    value={segmentId}
                    onChange={(e) => setSegmentId(e.target.value)}
                    className={`mt-1 font-normal ${inputClass}`}
                  >
                    <option value="">Select a segment...</option>
                    {segments.map((seg) => (
                      <option key={seg.id} value={seg.id}>
                        {seg.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs font-semibold text-ink">
                  Test email address
                  <input
                    type="email"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={`mt-1 font-normal ${inputClass}`}
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={savingDraft}
                  onClick={handleSaveDraft}
                  className={secondaryBtnClass}
                >
                  {savingDraft ? "Saving..." : "Save draft"}
                </button>
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => handleSend("test")}
                  className={secondaryBtnClass}
                >
                  <Mail className="h-3.5 w-3.5" />
                  Send test email
                </button>
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => handleSend("send")}
                  className={primaryBtnClass}
                >
                  <Send className="h-3.5 w-3.5" />
                  {sending ? "Sending..." : "Send to segment"}
                </button>
                {draftId && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftId(null);
                      setSubject("");
                      setPreheader("");
                      setBody("");
                    }}
                    className="rounded-full px-3 py-2 text-xs font-semibold text-ink-soft hover:text-brand"
                  >
                    Start fresh
                  </button>
                )}
              </div>
            </div>
          </AdminCard>
        </div>
      )}

      {/* 2. SAVED CAMPAIGNS */}
      {view === "campaigns" && (
        <div className="space-y-3">
          {campaigns.length === 0 ? (
            <AdminEmptyState message="No saved newsletters yet. Draft one in Write & send." />
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2">
              {campaigns.map((c) => (
                <AdminCard key={c.id} className="flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-cream-alt px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand">
                        {NEWSLETTER_STYLES.find((s) => s.id === c.style)?.label ||
                          c.style}
                      </span>
                      <AdminStatusBadge
                        status={c.status === "sent" ? "confirmed" : "pending"}
                        label={c.status}
                      />
                    </div>
                    <h3 className="font-serif text-lg font-bold text-ink">
                      {c.subject}
                    </h3>
                    {c.body && (
                      <p className="line-clamp-2 text-xs text-ink-soft">
                        {c.body}
                      </p>
                    )}
                    <p className="text-[11px] text-ink-soft">
                      {c.status === "sent" && c.sent_at
                        ? `Sent ${formatLagosDate(c.sent_at)} · ${formatLagosTime(c.sent_at)}`
                        : `Updated ${formatLagosDate(c.updated_at)}`}
                      {c.segment_name ? ` · ${c.segment_name}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-3">
                    <button
                      type="button"
                      onClick={() => loadIntoEditor(c)}
                      className={secondaryBtnClass}
                    >
                      {c.status === "draft" ? "Edit draft" : "Use as template"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCampaign(c.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-soft hover:bg-cream-alt hover:text-brand"
                      aria-label="Delete newsletter"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </AdminCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. RESEND SEGMENTS & SUBSCRIBERS */}
      {view === "audience" && (
        <div className="space-y-5">
          {/* Resend Segments */}
          <AdminCard className="space-y-4">
            <div>
              <h3 className="font-serif text-xl font-bold text-ink">
                Resend segments
              </h3>
              <p className="text-xs text-ink-soft">
                Create a segment in Resend, then sync your website subscribers
                into it before sending.
              </p>
            </div>

            <form
              onSubmit={handleCreateSegment}
              className="flex flex-col gap-2 sm:flex-row"
            >
              <input
                value={newSegName}
                onChange={(e) => setNewSegName(e.target.value)}
                placeholder="New segment name (e.g. Lekki Clients)"
                className={inputClass}
              />
              <button
                type="submit"
                disabled={creatingSeg}
                className={`shrink-0 ${primaryBtnClass}`}
              >
                <Plus className="h-3.5 w-3.5" />
                {creatingSeg ? "Creating..." : "Create segment"}
              </button>
            </form>

            {segments.length === 0 ? (
              <AdminEmptyState message="No Resend segments found yet. Create one above." />
            ) : (
              <div className="divide-y divide-border rounded-xl border border-border bg-cream">
                {segments.map((seg) => (
                  <div
                    key={seg.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">{seg.name}</p>
                      <p className="truncate font-mono text-[11px] text-ink-soft">
                        {seg.id}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard.writeText(seg.id);
                          showToast("Segment ID copied");
                        }}
                        className={secondaryBtnClass}
                      >
                        <Copy className="h-3.5 w-3.5" />
                        Copy ID
                      </button>
                      <button
                        type="button"
                        disabled={syncingSegId === seg.id}
                        onClick={() => handleSyncSegment(seg.id)}
                        className={primaryBtnClass}
                      >
                        {syncingSegId === seg.id
                          ? "Syncing..."
                          : "Sync list"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>

          {/* Website Subscribers */}
          <AdminCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif text-xl font-bold text-ink">
                Subscribers ({filteredSubs.length})
              </h3>
              <a
                href="/api/admin/newsletter?format=csv"
                className={secondaryBtnClass}
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </a>
            </div>

            <div className="flex flex-wrap gap-2">
              {(["all", "subscribed", "unsubscribed"] as const).map((st) => {
                const count =
                  st === "all"
                    ? data.subscribers.length
                    : data.subscribers.filter((s) => s.status === st).length;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setSubFilter(st)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize ${
                      subFilter === st
                        ? "border-brand bg-brand text-white"
                        : "border-border bg-white text-ink hover:border-brand"
                    }`}
                  >
                    {st} ({count})
                  </button>
                );
              })}
            </div>

            <AdminSearchInput
              value={subSearch}
              onChange={setSubSearch}
              placeholder="Search subscriber email..."
            />

            {filteredSubs.length === 0 ? (
              <AdminEmptyState message="No subscribers match your filter." />
            ) : (
              <div className="divide-y divide-border rounded-xl border border-border bg-white">
                {filteredSubs.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {s.email}
                      </p>
                      <p className="text-xs text-ink-soft">
                        {s.source} · {formatLagosDate(s.consent_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <AdminStatusBadge
                        status={s.status === "subscribed" ? "confirmed" : "cancelled"}
                        label={s.status}
                      />
                      <button
                        type="button"
                        onClick={() => removeSubscriber(s.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-soft hover:bg-cream-alt hover:text-brand"
                        aria-label="Remove subscriber"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>
        </div>
      )}
    </div>
  );
}
