import React, { useEffect, useState } from "react";
import { SITE_CONFIG, createVisualFallbackSvg } from "../../data/siteConfig";
import { useCardTilt } from "../../hooks/useCardTilt";

function HeroShowcaseCard({ card, index, visible, onCardClick }) {
  const { cardRef, tiltHandlers } = useCardTilt({ maxTilt: 7, lift: -4 });
  const [imgSrc, setImgSrc] = useState(card.image);

  useEffect(() => {
    setImgSrc(card.image);
  }, [card.image]);

  const fallbackSvg = createVisualFallbackSvg(card.label, "NCS SHOWCASE");

  return (
    <div
      ref={cardRef}
      {...tiltHandlers}
      role="button"
      tabIndex={0}
      aria-label={`Open ${card.label} in portfolio preview`}
      onClick={() => onCardClick(card.image)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onCardClick(card.image);
        }
      }}
      className={`hero-showcase-card hero-reveal-right rounded-2xl p-3 sm:p-4 group cursor-pointer ${
        card.featured ? "hero-showcase-featured lg:-ml-4 z-20" : ""
      } ${visible ? "is-in" : ""}`}
      data-card-idx={index + 1}
    >
      <div
        className={`relative aspect-video rounded-xl overflow-hidden ${
          card.featured
            ? "bg-ncs-card border border-[#FF6B35]/40 shadow-glow-orange"
            : "bg-ncs-secondary border border-ncs-border/60"
        }`}
      >
        <img
          src={imgSrc}
          alt={card.label}
          draggable={false}
          onContextMenu={(e) => e.preventDefault()}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 select-none pointer-events-none"
          onError={() => setImgSrc(fallbackSvg)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ncs-bg/90 via-transparent to-transparent" />
        {card.badge && (
          <span className="absolute top-3 right-3 px-2.5 py-0.5 bg-[#FF6B35] text-white text-[10px] font-extrabold uppercase tracking-wider rounded-full shadow-md">
            {card.badge}
          </span>
        )}
      </div>
      <div className="mt-3 px-1 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-extrabold text-[#FF6B35] uppercase tracking-wider block">
            {card.cardNumber}
          </span>
          <h3 className="text-sm font-bold text-white font-heading group-hover:text-[#FF6B35] transition-colors">
            {card.label}
          </h3>
        </div>
        <p className="text-xs text-ncs-body/80 text-right hidden sm:block">{card.subtext}</p>
      </div>
    </div>
  );
}

export default function Hero({ onOpenPortfolioImage }) {
  const [logoSrc, setLogoSrc] = useState("/images/ncs-logo.webp");
  const [leftRevealed, setLeftRevealed] = useState([false, false, false, false, false]);
  const [cardsRevealed, setCardsRevealed] = useState([false, false, false]);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setLeftRevealed([true, true, true, true, true]);
      setCardsRevealed([true, true, true]);
      return;
    }

    const timers = [];
    for (let i = 0; i < 5; i += 1) {
      timers.push(
        window.setTimeout(() => {
          setLeftRevealed((prev) => {
            const copy = [...prev];
            copy[i] = true;
            return copy;
          });
        }, 120 + i * 130)
      );
    }

    for (let j = 0; j < 3; j += 1) {
      timers.push(
        window.setTimeout(() => {
          setCardsRevealed((prev) => {
            const copy = [...prev];
            copy[j] = true;
            return copy;
          });
        }, 320 + j * 140)
      );
    }

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  return (
    <section id="hero-section" className="relative pt-12 pb-20 lg:py-28 overflow-hidden bg-[#080808]">
      <div className="hero-radial-glow absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] bg-[#FF6B35]/10 blur-[160px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="hero-left-col lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="hero-logo-wrap">
              <img
                src={logoSrc}
                alt="NCS Clickstorm Studio logo"
                width="688"
                height="281"
                loading="eager"
                decoding="async"
                fetchPriority="high"
                draggable={false}
                onContextMenu={(e) => e.preventDefault()}
                onError={() => setLogoSrc(createVisualFallbackSvg("NCS CLICKSTORM STUDIO", ""))}
                className="hero-logo-img select-none"
              />
            </div>

            <div
              id="hero-label"
              className={`hero-reveal inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-ncs-border bg-ncs-secondary/70 backdrop-blur-md text-[#FF6B35] text-xs font-bold tracking-widest uppercase shadow-sm ${
                leftRevealed[0] ? "is-in" : ""
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF6B35] animate-pulse shadow-glow-orange" />
              YOUTUBE THUMBNAIL DESIGN STUDIO
            </div>

            <h1
              id="hero-heading"
              className={`hero-reveal text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-extrabold text-white font-heading tracking-tight leading-[1.08] sm:leading-[1.08] ${
                leftRevealed[1] ? "is-in" : ""
              }`}
            >
              THUMBNAILS THAT <span className="text-[#FF6B35] block sm:inline">GET CLICKS.</span>
            </h1>

            <p
              id="hero-desc"
              className={`hero-reveal text-ncs-body text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed ${
                leftRevealed[2] ? "is-in" : ""
              }`}
            >
              High-impact YouTube thumbnails crafted with bold visuals, powerful storytelling, and scroll-stopping creativity to turn viewers into clicks.
            </p>

            <div
              id="hero-buttons"
              className={`hero-reveal pt-3 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start ${
                leftRevealed[3] ? "is-in" : ""
              }`}
            >
              <a
                href="#order"
                className="hero-btn-primary px-8 py-4 text-white font-bold text-base rounded-xl shadow-glow-orange transition-all duration-300 transform hover:scale-[1.03] active:scale-[0.98] text-center min-h-[48px] flex items-center justify-center tracking-wide"
              >
                ORDER YOUR THUMBNAIL
              </a>
              <a
                href="#portfolio"
                className="px-8 py-4 bg-ncs-card/80 hover:bg-ncs-secondary text-white font-semibold text-base rounded-xl border border-ncs-border hover:border-[#FF6B35] transition-all duration-300 transform hover:scale-[1.03] active:scale-[0.98] text-center min-h-[48px] flex items-center justify-center backdrop-blur-md"
              >
                EXPLORE OUR WORK
              </a>
            </div>

            <p
              id="hero-trust"
              className={`hero-reveal pt-2 text-xs tracking-widest text-ncs-body/80 font-extrabold uppercase ${
                leftRevealed[4] ? "is-in" : ""
              }`}
            >
              CREATIVE DESIGN. BOLD VISUALS. MORE ATTENTION.
            </p>
          </div>

          <div className="lg:col-span-5 relative flex justify-center">
            <div id="hero-showcase-container" className="relative w-full max-w-md lg:max-w-none space-y-4">
              {SITE_CONFIG.heroCards.map((card, idx) => (
                <HeroShowcaseCard
                  key={card.cardNumber}
                  card={card}
                  index={idx}
                  visible={cardsRevealed[idx]}
                  onCardClick={onOpenPortfolioImage}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
