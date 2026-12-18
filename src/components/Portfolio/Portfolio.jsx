import React, { useEffect, useRef, useState } from "react";
import { createVisualFallbackSvg } from "../../data/siteConfig";
import { useCardTilt } from "../../hooks/useCardTilt";

const CATEGORIES = ["all", "Gaming", "Business", "Vlogs", "Lifestyle", "Entertainment"];

function PortfolioCard({ item, index, isVisible, onOpenLightbox }) {
  const innerRef = useRef(null);
  const [imgSrc, setImgSrc] = useState(item.image);
  const hasBefore = Boolean(item.before || item.beforeImage);

  useEffect(() => {
    setImgSrc(item.image);
  }, [item.image]);

  const { cardRef, tiltHandlers } = useCardTilt({
    maxTilt: 8,
    lift: -6,
    onMove: () => {
      if (innerRef.current) innerRef.current.style.setProperty("--ncs-content-depth", "15px");
    },
    onReset: () => {
      if (innerRef.current) innerRef.current.style.removeProperty("--ncs-content-depth");
    },
  });

  const fallbackSvg = createVisualFallbackSvg(item.placeholderText || item.title);

  return (
    <div
      ref={cardRef}
      {...tiltHandlers}
      className={`portfolio-card-glass portfolio-reveal-item rounded-2xl p-4 flex flex-col justify-between group cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FF6A1A] focus-visible:outline-offset-4 ${
        isVisible ? "is-visible" : ""
      }`}
      data-portfolio-index={index}
      role="button"
      tabIndex={0}
      aria-label={`Open ${item.title} portfolio preview`}
      onClick={() => onOpenLightbox(index)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpenLightbox(index);
        }
      }}
    >
      <div ref={innerRef} className="portfolio-card-glass-inner flex flex-col h-full justify-between">
        <div
          className="relative aspect-video rounded-xl overflow-hidden bg-ncs-secondary border border-ncs-border/60"
          onContextMenu={(e) => e.preventDefault()}
        >
          <img
            src={imgSrc}
            alt={item.title}
            draggable={false}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 select-none pointer-events-none"
            onError={() => setImgSrc(fallbackSvg)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ncs-bg via-ncs-bg/30 to-transparent opacity-60 group-hover:opacity-85 transition-opacity duration-300" />
          <span className="absolute top-3 left-3 px-3 py-1 bg-[#080808]/80 backdrop-blur-md text-[#FF6B35] text-[10px] font-extrabold uppercase tracking-wider rounded-full border border-[#FF6B35]/30">
            {item.category}
          </span>
          {hasBefore && (
            <span className="absolute top-3 right-3 px-2.5 py-1 bg-[#080808]/85 backdrop-blur-md text-white text-[10px] font-extrabold uppercase tracking-wider rounded-full border border-white/20">
              Before / After
            </span>
          )}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            <span className="px-4 py-2 bg-[#FF6B35] text-white text-xs font-extrabold uppercase tracking-wider rounded-full shadow-glow-orange transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300 flex items-center gap-2">
              {hasBefore ? "COMPARE PREVIEW" : "VIEW PROJECT"}
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </span>
          </div>
        </div>

        <div className="mt-4 px-1 flex flex-col justify-between flex-grow">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white font-heading group-hover:text-[#FF6B35] transition-colors leading-snug">
              {item.title}
            </h3>
            <p className="text-xs text-ncs-body/80 mt-1.5 line-clamp-2 leading-relaxed">
              {item.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Portfolio({ items, activeFilter, onFilterChange, onOpenLightbox }) {
  const sectionRef = useRef(null);
  const [revealed, setRevealed] = useState(false);

  const filteredItems =
    activeFilter === "all" ? items : items.filter((item) => item.category === activeFilter);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !("IntersectionObserver" in window)) {
      setRevealed(true);
      return;
    }

    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries, obs) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          obs.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [activeFilter]);

  return (
    <section
      ref={sectionRef}
      id="portfolio"
      className="py-24 bg-[#080808] border-t border-b border-ncs-border scroll-margin-nav relative overflow-hidden"
    >
      <div className="portfolio-radial-glow absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] bg-[#FF6B35]/10 blur-[160px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div
          id="portfolio-heading-block"
          className={`portfolio-reveal-item text-center max-w-3xl mx-auto mb-16 ${revealed ? "is-visible" : ""}`}
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#FF6B35]/30 bg-[#FF6B35]/10 text-[#FF6B35] text-xs font-extrabold tracking-widest uppercase mb-4 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#FF6B35] animate-pulse" />
            OUR CREATIVE PORTFOLIO
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white font-heading tracking-tight leading-tight">
            DESIGNS THAT <span className="text-[#FF6B35]">STOP THE SCROLL.</span>
          </h2>
          <p className="text-ncs-body mt-4 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Explore our collection of bold, high-impact thumbnails crafted to make every click count.
          </p>
        </div>

        <div className={`portfolio-reveal-item flex items-center justify-center mb-12 ${revealed ? "is-visible" : ""}`}>
          <div
            className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto pb-3 pt-1 px-2 no-scrollbar max-w-full justify-start md:justify-center"
            role="tablist"
            aria-label="Portfolio Category Filters"
          >
            {CATEGORIES.map((category) => {
              const isSelected = activeFilter === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  data-filter={category}
                  onClick={() => onFilterChange(category)}
                  className={`filter-btn px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold tracking-wide uppercase border transition-all min-h-[44px] shrink-0 ${
                    isSelected
                      ? "active border-[#FF6B35] bg-[#FF6B35] text-white shadow-glow-orange"
                      : "border-ncs-border/80 bg-ncs-card/80 backdrop-blur-md text-ncs-body hover:text-white hover:border-[#FF6B35]"
                  }`}
                >
                  {category === "all" ? "All" : category}
                </button>
              );
            })}
          </div>
        </div>

        <div id="portfolio-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredItems.length === 0 ? (
            <div className="col-span-full text-center py-16 bg-ncs-card/50 rounded-2xl border border-ncs-border">
              <p className="text-white font-bold text-lg">No items found in this category.</p>
              <p className="text-ncs-body text-sm mt-1">Try selecting another filter tab.</p>
            </div>
          ) : (
            filteredItems.map((item, idx) => (
              <PortfolioCard
                key={item.id}
                item={item}
                index={idx}
                isVisible={revealed}
                onOpenLightbox={(i) => onOpenLightbox(filteredItems, i)}
              />
            ))
          )}
        </div>
      </div>
    </section>
  );
}
