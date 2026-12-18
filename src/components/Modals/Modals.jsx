import React, { useEffect, useState } from "react";
import { createVisualFallbackSvg, formatPrice } from "../../data/siteConfig";

export function PortfolioLightbox({ items, index, onClose, onNavigate }) {
  const [mainSrc, setMainSrc] = useState("");
  const [beforeSrc, setBeforeSrc] = useState("");

  const isOpen = index !== null && Array.isArray(items) && items.length > 0 && Boolean(items[index]);
  const item = isOpen ? items[index] : null;

  useEffect(() => {
    if (!item) return;
    setMainSrc(item.image);
    setBeforeSrc(item.before || "");
  }, [item]);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";

    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onNavigate((index - 1 + items.length) % items.length);
      if (e.key === "ArrowRight") onNavigate((index + 1) % items.length);
    };

    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, index, items, onClose, onNavigate]);

  if (!item) return null;

  const fallbackSvg = createVisualFallbackSvg(item.placeholderText || item.title);

  return (
    <div
      id="lightbox-modal"
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio Image Lightbox"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-w-4xl w-full bg-ncs-card border border-ncs-border rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        <button
          id="lightbox-close-btn"
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-ncs-bg/80 hover:bg-ncs-orange text-white rounded-full transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label="Close Lightbox"
        >
          ✕
        </button>

        <div
          id="lightbox-media-container"
          className="relative aspect-video bg-ncs-bg flex items-center justify-center overflow-hidden"
          onContextMenu={(e) => e.preventDefault()}
        >
          {item.before ? (
            <div className="relative w-full h-full flex flex-col md:flex-row">
              <div className="w-full md:w-1/2 relative h-1/2 md:h-full border-r border-ncs-border">
                <span className="absolute top-2 left-2 z-10 px-2 py-1 bg-black/80 text-white text-[10px] font-bold rounded uppercase">
                  Before
                </span>
                <img
                  src={beforeSrc || item.before}
                  alt="Before"
                  draggable={false}
                  className="w-full h-full object-cover select-none pointer-events-none"
                  onError={() => setBeforeSrc(fallbackSvg)}
                />
              </div>
              <div className="w-full md:w-1/2 relative h-1/2 md:h-full">
                <span className="absolute top-2 left-2 z-10 px-2 py-1 bg-[#FF6B35] text-white text-[10px] font-bold rounded uppercase">
                  After (NCS Design)
                </span>
                <img
                  src={mainSrc || item.image}
                  alt="After"
                  draggable={false}
                  className="w-full h-full object-cover select-none pointer-events-none"
                  onError={() => setMainSrc(fallbackSvg)}
                />
              </div>
            </div>
          ) : (
            <img
              src={mainSrc || item.image}
              alt={item.title}
              draggable={false}
              className="w-full h-full object-contain select-none pointer-events-none"
              onError={() => setMainSrc(fallbackSvg)}
            />
          )}
        </div>

        <div className="p-6 bg-ncs-secondary flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span id="lightbox-category" className="text-xs font-bold text-ncs-orange uppercase tracking-wider">
              {item.category}
            </span>
            <h3 id="lightbox-title" className="text-xl font-bold text-white">
              {item.title}
            </h3>
            <p id="lightbox-desc" className="text-sm text-ncs-body mt-1">
              {item.description}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              id="lightbox-prev-btn"
              type="button"
              onClick={() => onNavigate((index - 1 + items.length) % items.length)}
              className="px-4 py-2 bg-ncs-card hover:bg-ncs-border text-white text-sm font-semibold rounded-lg transition-colors min-h-[44px]"
            >
              Prev
            </button>
            <button
              id="lightbox-next-btn"
              type="button"
              onClick={() => onNavigate((index + 1) % items.length)}
              className="px-4 py-2 bg-ncs-card hover:bg-ncs-border text-white text-sm font-semibold rounded-lg transition-colors min-h-[44px]"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TemplatePreviewModal({ template, triggerEl, onClose, onGetTemplate }) {
  const [imgSrc, setImgSrc] = useState("");

  useEffect(() => {
    if (!template) return;
    setImgSrc(template.previewUrl || template.image);
    document.body.style.overflow = "hidden";

    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
      if (triggerEl && typeof triggerEl.focus === "function") {
        triggerEl.focus();
      }
    };
  }, [template, triggerEl, onClose]);

  if (!template) return null;

  const fallbackSvg = createVisualFallbackSvg(template.title);

  return (
    <div
      id="tmpl-modal"
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Template Preview Lightbox"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-w-3xl w-full bg-ncs-card border border-ncs-border rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        <button
          id="tmpl-modal-close"
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 bg-ncs-bg/80 hover:bg-ncs-orange text-white rounded-full transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label="Close Preview"
        >
          ✕
        </button>
        <div
          className="relative aspect-video bg-ncs-bg flex items-center justify-center overflow-hidden"
          onContextMenu={(e) => e.preventDefault()}
        >
          <img
            id="tmpl-preview-image"
            src={imgSrc || fallbackSvg}
            alt={`${template.title} thumbnail template preview`}
            draggable={false}
            className="w-full h-full object-contain select-none pointer-events-none"
            onError={() => setImgSrc(fallbackSvg)}
          />
        </div>
        <div className="p-6 bg-ncs-secondary flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-ncs-border">
          <div>
            <span id="tmpl-modal-cat" className="text-xs font-bold text-ncs-orange uppercase tracking-wider">
              {template.category.toUpperCase()}
            </span>
            <h3 id="tmpl-modal-title" className="text-xl font-bold text-white mt-0.5">
              {template.title}
            </h3>
            <p id="tmpl-modal-price" className="text-sm font-semibold text-ncs-body mt-1">
              {formatPrice(template.priceUsd, template.priceInr)}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a
              id="tmpl-modal-cta"
              href="#order"
              onClick={() => {
                onGetTemplate(template);
                onClose();
              }}
              className="px-6 py-3 bg-[#FF6B35] hover:bg-ncs-orange-hover text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-glow-orange transition-all flex items-center justify-center min-h-[44px]"
            >
              Get This Template
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      id="back-to-top"
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`fixed bottom-6 right-6 z-40 p-3 bg-ncs-orange text-white rounded-full shadow-glow-orange transition-all duration-300 hover:bg-ncs-orange-hover min-h-[44px] min-w-[44px] flex items-center justify-center ${
        visible ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
      aria-label="Back to Top"
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 10l7-7m0 0l7 7m-7-7v18" />
      </svg>
    </button>
  );
}
