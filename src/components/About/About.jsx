import React, { useEffect, useRef, useState } from "react";
import { SITE_CONFIG, createVisualFallbackSvg } from "../../data/siteConfig";

export default function About() {
  const sectionRef = useRef(null);
  const avatarRef = useRef(null);
  const reflectionRef = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const [avatarSrc, setAvatarSrc] = useState("/images/founder.jpg");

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
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleAvatarMove = (event) => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion || !avatarRef.current) return;

    const rect = avatarRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rotateX = -((y - rect.height / 2) / (rect.height / 2)) * 12;
    const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 12;

    avatarRef.current.style.transform = `perspective(1000px) scale(1.04) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;

    if (reflectionRef.current) {
      const moveX = (x / rect.width) * 100;
      const moveY = (y / rect.height) * 100;
      reflectionRef.current.style.background = `radial-gradient(circle at ${moveX}% ${moveY}%, rgba(255,255,255,0.2) 0%, transparent 60%)`;
    }
  };

  const handleAvatarLeave = () => {
    if (avatarRef.current) {
      avatarRef.current.style.transform = "perspective(1000px) scale(1) rotateX(0deg) rotateY(0deg)";
    }
  };

  const revealClass = revealed ? "is-visible" : "";

  return (
    <section ref={sectionRef} id="about" className="py-24 bg-[#080808] scroll-margin-nav relative overflow-hidden">
      <div className="particle-orb-1 absolute top-1/4 left-10 w-48 h-48 bg-[#FF6B35]/15 blur-3xl pointer-events-none rounded-full" />
      <div className="particle-orb-2 absolute bottom-1/4 right-12 w-64 h-64 bg-[#FF6B35]/10 blur-3xl pointer-events-none rounded-full" />
      <div className="particle-orb-3 absolute top-2/3 left-1/3 w-40 h-40 bg-[#FF812F]/10 blur-2xl pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div
              id="about-avatar-card"
              ref={avatarRef}
              onPointerMove={handleAvatarMove}
              onPointerLeave={handleAvatarLeave}
              onPointerCancel={handleAvatarLeave}
              className="relative group cursor-pointer transition-transform duration-300 preserve-3d"
              style={{ perspective: "1000px" }}
            >
              <div className="avatar-conic-ring relative w-60 h-60 sm:w-72 sm:h-72 rounded-full p-1.5 flex items-center justify-center">
                <div className="relative w-full h-full rounded-full overflow-hidden bg-ncs-card border border-ncs-border z-10">
                  <img
                    id="founder-avatar"
                    src={avatarSrc}
                    alt="Nikhil, founder of NCS"
                    draggable={false}
                    onContextMenu={(e) => e.preventDefault()}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 select-none"
                    onError={() => setAvatarSrc(createVisualFallbackSvg("NIKHIL", "FOUNDER NCS"))}
                  />
                </div>
              </div>
              <div
                id="avatar-reflection"
                ref={reflectionRef}
                className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-20"
              />
            </div>

            <div className={`about-reveal-item mt-6 text-center ${revealClass}`}>
              <h3 className="text-xl font-bold text-white font-heading">Nikhil</h3>
              <p className="text-xs text-ncs-body/80 mt-1 uppercase tracking-wider font-semibold">
                Founder &amp; Lead Designer, NCS
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="about-glass-card rounded-3xl p-8 sm:p-12 relative overflow-hidden">
              <div className={`about-reveal-item inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#FF6B35]/30 bg-[#FF6B35]/10 text-[#FF6B35] text-xs font-extrabold tracking-widest uppercase mb-6 shadow-sm ${revealClass}`}>
                <span className="w-2 h-2 rounded-full bg-[#FF6B35] animate-pulse" />
                THE DESIGNER BEHIND NCS
              </div>

              <h2 className={`about-reveal-item text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white font-heading tracking-tight leading-tight mb-6 ${revealClass}`}>
                HI, I&apos;M NIKHIL. <span className="text-[#FF6B35] block sm:inline">I MAKE VIDEOS CLICK.</span>
              </h2>

              <p className={`about-reveal-item text-lg sm:text-xl text-white font-medium leading-relaxed mb-6 border-l-2 border-[#FF6B35] pl-4 italic ${revealClass}`}>
                &ldquo;I design YouTube thumbnails with one clear visual idea, a strong hierarchy, and a moment that stops the scroll.&rdquo;
              </p>

              <p className={`about-reveal-item text-ncs-body text-base leading-relaxed mb-8 ${revealClass}`}>
                At Nikhil Clickstorm Studio, good design is about viewer psychology, not just bright colours. Every thumbnail is engineered to cut through the noise, land the video&apos;s core payoff in under a second, and earn the click.
              </p>

              <div className={`about-reveal-item flex flex-wrap items-center gap-4 ${revealClass}`}>
                <a
                  id="about-instagram-link"
                  href={SITE_CONFIG.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="magnetic-btn sub-btn-shine px-6 py-3.5 bg-[#FF6B35] hover:bg-ncs-orange-hover text-white text-sm font-bold rounded-xl shadow-glow-orange flex items-center gap-2.5 transition-all duration-200 min-h-[44px]"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                  Follow on Instagram
                </a>
                <a
                  id="about-facebook-link"
                  href={SITE_CONFIG.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="magnetic-btn sub-btn-shine px-6 py-3.5 bg-ncs-card hover:bg-ncs-secondary border border-ncs-border text-white text-sm font-semibold rounded-xl flex items-center gap-2.5 transition-all duration-200 min-h-[44px]"
                >
                  <svg className="w-4 h-4 text-[#FF6B35]" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                  Follow on Facebook
                </a>
              </div>

              <div className={`about-reveal-item mt-6 pt-4 border-t border-ncs-border/40 ${revealClass}`}>
                <a
                  href="#order"
                  className="inline-flex items-center gap-2 text-xs font-extrabold text-[#FF6B35] uppercase tracking-wider hover:underline group"
                >
                  Start your thumbnail project
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
