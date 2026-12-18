import React, { useEffect, useRef, useState } from "react";
import { useCardTilt } from "../../hooks/useCardTilt";

function CheckIcon() {
  return (
    <svg className="w-5 h-5 text-[#FF6B35] shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path className="check-path" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
    </svg>
  );
}

function PricingCard({
  cardClass,
  pricingIdx,
  visible,
  usdDisplay,
  inrDisplay,
  unitLabel,
  subnote,
  title,
  subtitle,
  badgePopular,
  badgeSave,
  features,
  ctaLabel,
  ctaClass,
  onSelectPackage
}) {
  const reflectionRef = useRef(null);
  const isPro = pricingIdx === 1;

  const { cardRef, tiltHandlers } = useCardTilt({
    maxTilt: 8,
    lift: isPro ? -8 : -6,
    onMove: (_card, { rect, localX, localY }) => {
      if (!reflectionRef.current) return;
      const moveX = (localX / rect.width) * 100;
      const moveY = (localY / rect.height) * 100;
      reflectionRef.current.style.background = `radial-gradient(circle at ${moveX}% ${moveY}%, rgba(255, 255, 255, 0.14) 0%, transparent 60%)`;
    },
    onReset: () => {
      if (reflectionRef.current) reflectionRef.current.style.background = "";
    }
  });

  const handleCtaClick = (event) => {
    const btn = event.currentTarget;
    const circle = document.createElement("span");
    const diameter = Math.max(btn.clientWidth, btn.clientHeight);
    const radius = diameter / 2;
    const rect = btn.getBoundingClientRect();
    circle.style.width = `${diameter}px`;
    circle.style.height = `${diameter}px`;
    circle.style.left = `${event.clientX - rect.left - radius}px`;
    circle.style.top = `${event.clientY - rect.top - radius}px`;
    circle.classList.add("btn-ripple-span");
    const existing = btn.getElementsByClassName("btn-ripple-span")[0];
    if (existing) existing.remove();
    btn.appendChild(circle);
    onSelectPackage();
  };

  return (
    <div
      ref={cardRef}
      {...tiltHandlers}
      className={`pricing-card-glass ${cardClass} pricing-reveal-item rounded-2xl p-8 flex flex-col justify-between group ${
        visible ? "is-visible" : ""
      }`}
      data-pricing-idx={pricingIdx}
    >
      <div ref={reflectionRef} className="pricing-card-reflection" />
      <div className="pricing-card-glass-inner flex flex-col h-full justify-between relative z-10">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-bold text-white font-heading tracking-tight">{title}</h3>
            {badgePopular && (
              <span className="px-3 py-1 bg-[#FF6B35] text-white text-[10px] font-extrabold uppercase tracking-widest rounded-full shadow-glow-orange animate-pulse">
                {badgePopular}
              </span>
            )}
          </div>

          {badgeSave ? (
            <div className="flex items-center gap-2 mb-6">
              <p className="text-xs text-ncs-body/80 font-medium">{subtitle}</p>
              <span className="px-2 py-0.5 bg-[#FF6B35]/20 border border-[#FF6B35]/40 text-[#FF6B35] text-[10px] font-bold rounded">
                {badgeSave}
              </span>
            </div>
          ) : (
            <p className="text-xs text-ncs-body/80 font-medium mb-6">{subtitle}</p>
          )}

          <div className="my-6">
            <div className="flex items-baseline gap-1">
              <span className="text-3xl sm:text-4xl font-extrabold text-white font-heading font-price-usd">{usdDisplay}</span>
              <span className="text-lg font-bold text-ncs-body"> · </span>
              <span className="text-xl sm:text-2xl font-bold text-ncs-body font-price-inr">{inrDisplay}</span>
              <span className="text-xs text-ncs-body/80 ml-1">{unitLabel}</span>
            </div>
            {subnote && <p className="text-xs text-[#FF6B35] font-semibold mt-1">{subnote}</p>}
          </div>

          <ul className="mt-8 space-y-3.5 text-sm text-ncs-body/90">
            {features.map((feat) => (
              <li key={feat} className="flex items-start gap-3">
                <CheckIcon />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 pt-6 border-t border-ncs-border/60">
          <a href="#order" onClick={handleCtaClick} className={ctaClass}>
            {ctaLabel}
          </a>
        </div>
      </div>
    </div>
  );
}

export default function Pricing({ onSelectPackage }) {
  const sectionRef = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const [animatedUsd, setAnimatedUsd] = useState([30, 135, 375]);
  const [animatedInr, setAnimatedInr] = useState([2500, 11000, 31000]);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !("IntersectionObserver" in window)) {
      setRevealed(true);
      return;
    }

    const el = sectionRef.current;
    if (!el) return;

    let timer;
    const observer = new IntersectionObserver(
      (entries, obs) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          if (!hasAnimatedRef.current) {
            hasAnimatedRef.current = true;
            const targetsUsd = [30, 135, 375];
            const targetsInr = [2500, 11000, 31000];
            let step = 0;
            const totalSteps = 20;
            timer = window.setInterval(() => {
              step += 1;
              if (step >= totalSteps) {
                setAnimatedUsd(targetsUsd);
                setAnimatedInr(targetsInr);
                window.clearInterval(timer);
              } else {
                const ratio = step / totalSteps;
                setAnimatedUsd(targetsUsd.map((t) => Math.min(t, Math.ceil(t * ratio))));
                setAnimatedInr(targetsInr.map((t) => Math.min(t, Math.ceil(t * ratio))));
              }
            }, 45);
          }
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  const visibleClass = revealed ? "is-visible" : "";

  return (
    <section
      ref={sectionRef}
      id="pricing"
      className="py-24 bg-[#080808] scroll-margin-nav relative overflow-hidden border-t border-b border-ncs-border"
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] bg-[#FF6B35]/10 blur-[160px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div id="pricing-header-block" className={`pricing-reveal-item text-center max-w-3xl mx-auto mb-16 ${visibleClass}`}>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#FF6B35]/30 bg-[#FF6B35]/10 text-[#FF6B35] text-xs font-extrabold tracking-widest uppercase mb-4 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#FF6B35] animate-pulse" />
            INVESTMENT
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white font-heading tracking-tight leading-tight">
            SIMPLE, TRANSPARENT <span className="text-[#FF6B35]">PRICING.</span>
          </h2>
          <p className="text-ncs-body mt-4 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Pick the plan that matches how often you publish. Every package includes our full viewer-psychology design process, no hidden fees.
          </p>
        </div>

        <div id="pricing-cards-container" className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          <PricingCard
            cardClass="pricing-card-standard-monthly order-1"
            pricingIdx={0}
            visible={revealed}
            title="STANDARD"
            subtitle="Perfect for a one-off video."
            usdDisplay={`$${animatedUsd[0].toLocaleString("en-US")}`}
            inrDisplay={`₹${animatedInr[0].toLocaleString("en-IN")}`}
            unitLabel="per thumbnail"
            features={[
              "Fully custom thumbnail design",
              "Clear subject and title hierarchy",
              "Crisp 1280×720 HD output",
              "1 revision round included",
              "48-hour standard delivery"
            ]}
            ctaLabel="Get Started"
            ctaClass="creator-pro-btn magnetic-btn sub-btn-shine w-full py-3.5 text-white font-bold text-sm rounded-xl text-center transition-all duration-300 min-h-[44px] flex items-center justify-center tracking-wide"
            onSelectPackage={() => onSelectPackage("standard")}
          />

          <PricingCard
            cardClass="pricing-card-pro order-first lg:order-2 lg:-translate-y-2"
            pricingIdx={1}
            visible={revealed}
            title="PRO BUNDLE"
            subtitle="Best value for growing channels."
            badgePopular="MOST POPULAR"
            badgeSave="Save 10%"
            usdDisplay={`$${animatedUsd[1].toLocaleString("en-US")}`}
            inrDisplay={`₹${animatedInr[1].toLocaleString("en-IN")}`}
            unitLabel="for 5 thumbnails"
            features={[
              "5 custom high-converting thumbnails",
              "Priority production slot",
              "Up to 3 revision rounds per thumbnail",
              "2 visual variations for A/B testing",
              "Editable source files (PSD/Layered)"
            ]}
            ctaLabel="Choose Pro Bundle"
            ctaClass="magnetic-btn sub-btn-shine w-full py-3.5 bg-[#FF6B35] hover:bg-ncs-orange-hover text-white font-bold text-sm rounded-xl text-center shadow-glow-orange transition-all duration-300 min-h-[44px] flex items-center justify-center tracking-wide"
            onSelectPackage={() => onSelectPackage("pro")}
          />

          <PricingCard
            cardClass="pricing-card-standard-monthly order-3"
            pricingIdx={2}
            visible={revealed}
            title="MONTHLY PARTNER"
            subtitle="For channels that publish every week."
            badgeSave="Save 17%"
            usdDisplay={`$${animatedUsd[2].toLocaleString("en-US")}`}
            inrDisplay={`₹${animatedInr[2].toLocaleString("en-IN")}`}
            unitLabel="per month"
            subnote="Just $25 per thumbnail."
            features={[
              "15 thumbnails every billing period",
              "Dedicated 1-on-1 Discord or WhatsApp support",
              "Thumbnail strategy and concept ideation",
              "Priority instant scheduling",
              "A/B testing variations included"
            ]}
            ctaLabel="Go Monthly"
            ctaClass="creator-pro-btn magnetic-btn sub-btn-shine w-full py-3.5 text-white font-bold text-sm rounded-xl text-center transition-all duration-300 min-h-[44px] flex items-center justify-center tracking-wide"
            onSelectPackage={() => onSelectPackage("monthly")}
          />
        </div>

        <div className={`pricing-reveal-item mt-14 text-center max-w-3xl mx-auto text-xs text-ncs-body/80 space-y-2 ${visibleClass}`}>
          <p>
            Prices shown in USD and INR. INR amounts are indicative and may change. Final amount confirmed by email before payment. Monthly partnerships renew each billing period and can be cancelled anytime. See our{" "}
            <a href="#refund" className="text-[#FF6B35] underline hover:text-white transition-colors">
              Refund Policy
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
