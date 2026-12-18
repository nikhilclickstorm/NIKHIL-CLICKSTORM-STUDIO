import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SITE_CONFIG, createVisualFallbackSvg, formatPrice } from "../../data/siteConfig";
import { supabase, isSupabaseConfigured } from "../../lib/supabaseClient";

const CATEGORIES = ["All", "Gaming", "Business", "Vlogs", "Lifestyle", "Entertainment"];

const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

const MODAL_KEYFRAMES = `
@keyframes tpm-fade-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes tpm-fade-out { from { opacity: 1; } to { opacity: 0; } }
@keyframes tpm-card-in {
  0%   { opacity: 0; transform: translate3d(0, 70px, -300px) rotateX(24deg) scale(0.86); }
  55%  { opacity: 1; }
  100% { opacity: 1; transform: translate3d(0, 0, 0) rotateX(0deg) scale(1); }
}
@keyframes tpm-card-out {
  0%   { opacity: 1; transform: translate3d(0, 0, 0) rotateX(0deg) scale(1); }
  100% { opacity: 0; transform: translate3d(0, 40px, -240px) rotateX(14deg) scale(0.9); }
}
@keyframes tpm-glow-pulse {
  0%, 100% { opacity: 0.45; }
  50%      { opacity: 0.85; }
}
`;

const clamp = (v) => Math.max(-1, Math.min(1, v));

const isSoldStatus = (status) => {
  const normalized = String(status || "").toLowerCase();
  return normalized === "sold_out" || normalized === "sold";
};

function mapDbTemplate(row) {
  let previewUrl = "";
  if (row.preview_path && isSupabaseConfigured && supabase) {
    const { data } = supabase.storage.from("template-previews").getPublicUrl(row.preview_path);
    previewUrl = data?.publicUrl || "";
  }
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    priceUsd: row.price_usd,
    priceInr: row.price_inr,
    image: previewUrl || `/images/template-1.jpg`,
    previewUrl,
    placeholderText: `Template: ${row.title}`,
    status: row.status,
    isExclusive: row.is_exclusive,
  };
}

/* ------------------------------------------------------------------ */
/*  Interactive 3D Template Card (matches original NCS frontend)       */
/* ------------------------------------------------------------------ */
function TemplateCard3D({ tmpl, src, onImgError, onOpenPreview, onSelectTemplate }) {
  const isSold = isSoldStatus(tmpl.status);
  const cardRef = useRef(null);
  const rafRef = useRef(0);
  const target = useRef({ x: 0, y: 0, hover: 0 });
  const current = useRef({ x: 0, y: 0, hover: 0 });

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const animate = () => {
    const c = current.current;
    const t = target.current;
    c.x += (t.x - c.x) * 0.12;
    c.y += (t.y - c.y) * 0.12;
    c.hover += (t.hover - c.hover) * 0.14;

    const el = cardRef.current;
    if (el) {
      const rx = (-c.y * 6.5).toFixed(3);
      const ry = (c.x * 7.5).toFixed(3);
      const lift = (-c.hover * 6).toFixed(2);
      const scale = (1 + c.hover * 0.015).toFixed(4);
      el.style.transform = `perspective(1100px) translate3d(0, ${lift}px, 0) rotateX(${rx}deg) rotateY(${ry}deg) scale(${scale})`;
      el.style.setProperty("--cx", `${(50 + c.x * 40).toFixed(1)}%`);
      el.style.setProperty("--cy", `${(50 + c.y * 40).toFixed(1)}%`);
      el.style.setProperty("--sheen", (c.hover * 0.14).toFixed(3));
    }

    const done =
      Math.abs(t.x - c.x) < 0.001 &&
      Math.abs(t.y - c.y) < 0.001 &&
      Math.abs(t.hover - c.hover) < 0.002;
    rafRef.current = done ? 0 : requestAnimationFrame(animate);
  };

  const kick = () => {
    if (!rafRef.current) rafRef.current = requestAnimationFrame(animate);
  };

  const handlePointerMove = (e) => {
    if (e.pointerType !== "mouse" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    target.current = {
      x: clamp(((e.clientX - rect.left) / rect.width) * 2 - 1),
      y: clamp(((e.clientY - rect.top) / rect.height) * 2 - 1),
      hover: 1,
    };
    kick();
  };

  const handlePointerLeave = () => {
    target.current = { x: 0, y: 0, hover: 0 };
    kick();
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        willChange: "transform",
        transformStyle: "preserve-3d",
        "--cx": "50%",
        "--cy": "50%",
        "--sheen": "0",
      }}
      className="relative bg-[#141210] border border-white/10 rounded-[20px] p-4 flex flex-col justify-between group hover:border-ncs-orange/50 transition-colors duration-300 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)]"
    >
      {/* Subtle 3D cursor light reflection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[20px] z-10"
        style={{
          background:
            "radial-gradient(circle at var(--cx) var(--cy), rgba(255,107,53,var(--sheen)), transparent 55%)",
        }}
      />

      <div>
        {/* 16:9 Thumbnail Stage with Top-Left Category Pill */}
        <button
          type="button"
          onClick={(e) => onOpenPreview(tmpl, e.currentTarget)}
          className="relative aspect-video w-full rounded-xl overflow-hidden block text-left border border-white/[0.07] bg-[#1a130e] focus:outline-none focus-visible:ring-2 focus-visible:ring-ncs-orange"
          aria-label={`Preview ${tmpl.title}`}
        >
          <img
            src={src}
            alt={tmpl.title}
            loading="lazy"
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
            onError={() => onImgError(tmpl.id)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out select-none"
          />

          {/* Top-left Category Badge (exact match to original HTML) */}
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/75 border border-white/10 backdrop-blur-sm text-[10px] font-extrabold uppercase tracking-wider text-ncs-orange">
            {tmpl.category}
          </span>

          {isSold && (
            <span className="absolute top-3 right-3 px-2.5 py-1 bg-black/85 border border-white/10 text-white text-[10px] font-extrabold uppercase rounded-md">
              Sold Out
            </span>
          )}
        </button>

        {/* Title & Dual Currency Price */}
        <div className="pt-5 pb-4 px-1">
          <h3 className="text-lg font-extrabold text-white font-heading tracking-tight leading-snug">
            {tmpl.title}
          </h3>
          <p className="text-sm font-extrabold text-white/95 mt-2.5">
            {formatPrice(tmpl.priceUsd, tmpl.priceInr)}
          </p>
        </div>
      </div>

      {/* Action Buttons: Primary GET THIS TEMPLATE → + Secondary Eye PREVIEW */}
      <div className="pt-1 px-1 pb-1 flex items-center gap-2.5">
        {isSold ? (
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="flex-1 py-3 px-4 text-center text-[11px] font-extrabold uppercase tracking-wider rounded-xl transition-all min-h-[44px] flex items-center justify-center gap-1.5 bg-ncs-secondary text-ncs-body opacity-50 cursor-not-allowed"
          >
            <span>SOLD OUT</span>
          </button>
        ) : (
          <a
            href="#order"
            onClick={(e) => onSelectTemplate(tmpl, e.currentTarget)}
            className="flex-1 py-3 px-4 text-center text-[11px] font-extrabold uppercase tracking-wider rounded-xl transition-all min-h-[44px] flex items-center justify-center gap-1.5 bg-ncs-orange hover:bg-ncs-orange-hover text-white shadow-[0_8px_24px_-4px_rgba(249,115,22,0.55)] hover:shadow-[0_12px_28px_-4px_rgba(249,115,22,0.75)] active:translate-y-0.5"
          >
            <span>GET THIS TEMPLATE</span>
            <span aria-hidden="true">→</span>
          </a>
        )}

        <button
          type="button"
          onClick={(e) => onOpenPreview(tmpl, e.currentTarget)}
          className="py-3 px-3.5 bg-[#1b1918] hover:bg-[#262321] border border-white/10 text-white/90 hover:text-white text-[11px] font-extrabold uppercase tracking-wider rounded-xl transition-colors min-h-[44px] inline-flex items-center justify-center gap-1.5 shrink-0"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-3.5 h-3.5 text-ncs-body"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          <span>PREVIEW</span>
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  3D Preview Modal (matches Image 4 layout & styling)                */
/* ------------------------------------------------------------------ */
function TemplatePreviewModal({ template, src, onImgError, onClose, onSelect }) {
  const isSold = isSoldStatus(template.status);

  const [motion] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) {
      return { reduce: false, fine: false };
    }
    return {
      reduce: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      fine: window.matchMedia("(pointer: fine)").matches,
    };
  });

  const [closing, setClosing] = useState(false);
  const closingRef = useRef(false);
  const closeTimerRef = useRef(0);
  const cardRef = useRef(null);
  const imgRef = useRef(null);
  const closeBtnRef = useRef(null);
  const rafRef = useRef(0);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    if (motion.reduce) {
      onClose();
      return;
    }
    closeTimerRef.current = window.setTimeout(onClose, 260);
  }, [motion.reduce, onClose]);

  useEffect(() => {
    const { body, documentElement } = document;
    const prevBody = body.style.overflow;
    const prevHtml = documentElement.style.overflow;
    body.style.overflow = "hidden";
    documentElement.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") requestClose();
    };
    window.addEventListener("keydown", onKeyDown);
    closeBtnRef.current?.focus({ preventScroll: true });

    return () => {
      body.style.overflow = prevBody;
      documentElement.style.overflow = prevHtml;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [requestClose]);

  useEffect(() => {
    return () => {
      window.clearTimeout(closeTimerRef.current);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (imgRef.current) {
      imgRef.current.style.transform = "translate3d(0, 0, 0) scale(1.03)";
    }
  }, [src]);

  const frame = () => {
    const c = current.current;
    const t = target.current;
    c.x += (t.x - c.x) * 0.09;
    c.y += (t.y - c.y) * 0.09;

    const card = cardRef.current;
    if (card) {
      card.style.transform = `rotateX(${(-c.y * 5.5).toFixed(3)}deg) rotateY(${(c.x * 7).toFixed(3)}deg)`;
      card.style.setProperty("--gx", `${(50 + c.x * 35).toFixed(2)}%`);
      card.style.setProperty("--gy", `${(50 + c.y * 35).toFixed(2)}%`);
    }
    if (imgRef.current) {
      imgRef.current.style.transform = `translate3d(${(-c.x * 10).toFixed(3)}px, ${(-c.y * 8).toFixed(3)}px, 0) scale(1.03)`;
    }

    const settled = Math.abs(t.x - c.x) < 0.0005 && Math.abs(t.y - c.y) < 0.0005;
    rafRef.current = settled ? 0 : requestAnimationFrame(frame);
  };

  const kick = () => {
    if (!rafRef.current) rafRef.current = requestAnimationFrame(frame);
  };

  const handlePointerMove = (e) => {
    if (!motion.fine || motion.reduce || closingRef.current) return;
    const card = cardRef.current;
    if (!card) return;
    const r = card.getBoundingClientRect();
    target.current = {
      x: clamp(((e.clientX - r.left) / r.width) * 2 - 1),
      y: clamp(((e.clientY - r.top) / r.height) * 2 - 1),
    };
    kick();
  };

  const handlePointerLeave = () => {
    target.current = { x: 0, y: 0 };
    kick();
  };

  const stageStyle = {
    perspective: "1400px",
    background: "rgba(6, 6, 8, 0.88)",
    animation: motion.reduce
      ? "none"
      : closing
      ? "tpm-fade-out 260ms ease forwards"
      : "tpm-fade-in 320ms ease both",
    pointerEvents: closing ? "none" : "auto",
  };

  const enterStyle = {
    perspective: "1400px",
    animation: motion.reduce
      ? "none"
      : closing
      ? "tpm-card-out 260ms cubic-bezier(0.4, 0, 0.2, 1) forwards"
      : `tpm-card-in 560ms ${EASE_OUT} both`,
  };

  const cardShadow =
    "0 50px 100px -25px rgba(0,0,0,0.95), 0 0 80px -20px rgba(249,115,22,0.28), inset 0 1px 0 rgba(255,255,255,0.08)";

  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      <style>{MODAL_KEYFRAMES}</style>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="template-preview-title"
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 backdrop-blur-md sm:p-6"
        style={stageStyle}
        onClick={requestClose}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <div
          className="relative w-full max-w-3xl"
          style={enterStyle}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Ambient glow under modal */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-16 -bottom-6 h-14 rounded-full bg-ncs-orange/35 blur-3xl"
            style={{
              animation: motion.reduce ? "none" : "tpm-glow-pulse 3.2s ease-in-out infinite",
            }}
          />

          <div
            ref={cardRef}
            className="relative flex max-h-[calc(100vh-2rem)] w-full flex-col overflow-hidden rounded-[22px] border border-white/10 bg-[#141312] sm:max-h-[calc(100vh-3rem)]"
            style={{
              willChange: "transform",
              boxShadow: cardShadow,
              "--gx": "50%",
              "--gy": "50%",
            }}
          >
            {/* Dynamic cursor light sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 rounded-[22px]"
              style={{
                background:
                  "radial-gradient(circle at var(--gx, 50%) var(--gy, 50%), rgba(255,255,255,0.09), transparent 45%)",
              }}
            />

            {/* Floating Circular Close Button (Top-Right inside preview stage, matching Image 4) */}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={requestClose}
              aria-label="Close preview"
              className="absolute top-4 right-4 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/65 hover:bg-black/90 border border-white/15 text-white/90 hover:text-white transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-ncs-orange"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>

            {/* Full-bleed 16:9 Preview Stage */}
            <div className="relative aspect-video w-full overflow-hidden bg-[#1a120d]">
              <img
                ref={imgRef}
                src={src}
                alt={template.title}
                draggable={false}
                onContextMenu={(e) => e.preventDefault()}
                onError={onImgError}
                className="h-full w-full select-none object-cover will-change-transform"
              />
            </div>

            {/* Bottom Info & Action Bar (exact match to Image 4) */}
            <footer className="flex flex-col gap-4 border-t border-white/10 bg-[#141312] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <span className="block text-[11px] font-extrabold uppercase tracking-widest text-ncs-orange">
                  {template.category}
                </span>
                <h3
                  id="template-preview-title"
                  className="mt-1 truncate font-heading text-xl font-extrabold text-white"
                >
                  {template.title}
                </h3>
                <p className="mt-1 text-sm font-bold text-ncs-body">
                  {formatPrice(template.priceUsd, template.priceInr)}
                </p>
              </div>

              <div className="flex w-full sm:w-auto shrink-0">
                {isSold ? (
                  <span className="flex w-full items-center justify-center rounded-xl bg-ncs-secondary px-6 py-3.5 text-xs font-extrabold uppercase tracking-wider text-ncs-body opacity-60 cursor-not-allowed sm:w-auto">
                    Sold Out
                  </span>
                ) : (
                  <a
                    href="#order"
                    onClick={(e) => onSelect(e.currentTarget)}
                    className="inline-flex w-full items-center justify-center rounded-xl bg-ncs-orange hover:bg-ncs-orange-hover px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-[0_8px_25px_-4px_rgba(249,115,22,0.6)] transition-all sm:w-auto"
                  >
                    GET THIS TEMPLATE
                  </a>
                )}
              </div>
            </footer>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}

/* ------------------------------------------------------------------ */
/*  Templates section                                                  */
/* ------------------------------------------------------------------ */
export default function Templates({ onOpenPreview, onSelectTemplateForOrder }) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [items, setItems] = useState(SITE_CONFIG.templates);
  const [imgErrors, setImgErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [activePreview, setActivePreview] = useState(null);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;

    supabase
      .from("templates")
      .select("id, title, category, price_usd, price_inr, preview_path, status, is_exclusive")
      .neq("status", "archived")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (!error && Array.isArray(data) && data.length > 0) {
          setItems(data.map(mapDbTemplate));
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const closePreview = useCallback(() => setActivePreview(null), []);

  const markImgError = useCallback((id) => {
    setImgErrors((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);

  const filtered =
    activeCategory === "All"
      ? items
      : items.filter((item) => item.category.toLowerCase() === activeCategory.toLowerCase());

  const getTemplateSrc = (tmpl) => {
    if (!tmpl) return "";
    if (imgErrors[tmpl.id]) {
      return createVisualFallbackSvg(tmpl.placeholderText || tmpl.title, tmpl.category);
    }
    return tmpl.image;
  };

  const handleOpenPreview = (tmpl, targetEl) => {
    if (typeof onOpenPreview === "function") {
      onOpenPreview(tmpl, targetEl);
    }
    setActivePreview(tmpl);
  };

  const selectTemplate = (tmpl, triggerEl) => {
    if (!tmpl || isSoldStatus(tmpl.status)) return;
    setNotice(`"${tmpl.title}" selected. Complete the order form below to continue.`);
    if (typeof onSelectTemplateForOrder === "function") {
      onSelectTemplateForOrder(tmpl, triggerEl || null);
    }
  };

  return (
    <section
      id="templates"
      className="py-24 bg-ncs-secondary border-t border-b border-ncs-border scroll-margin-nav"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-extrabold tracking-widest text-ncs-orange uppercase mb-3">
            READY-MADE ASSETS
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white font-heading tracking-tight">
            Thumbnail Templates
          </h2>
          <p className="text-ncs-body mt-4 text-base">
            High-CTR templates ready for your content. Click a preview to inspect before purchasing.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all min-h-[38px] ${
                  active
                    ? "bg-ncs-orange text-white shadow-glow-orange"
                    : "bg-ncs-card text-ncs-body hover:text-white border border-ncs-border"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {notice && (
          <div className="mb-8 p-4 rounded-xl bg-ncs-card border border-ncs-orange/40 text-xs sm:text-sm text-ncs-body">
            {notice}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((tmpl) => (
            <TemplateCard3D
              key={tmpl.id}
              tmpl={tmpl}
              src={getTemplateSrc(tmpl)}
              onImgError={markImgError}
              onOpenPreview={handleOpenPreview}
              onSelectTemplate={selectTemplate}
            />
          ))}
        </div>
      </div>

      {activePreview && (
        <TemplatePreviewModal
          template={activePreview}
          src={getTemplateSrc(activePreview)}
          onImgError={() => markImgError(activePreview.id)}
          onClose={closePreview}
          onSelect={(triggerEl) => {
            selectTemplate(activePreview, triggerEl);
            closePreview();
          }}
        />
      )}
    </section>
  );
}
