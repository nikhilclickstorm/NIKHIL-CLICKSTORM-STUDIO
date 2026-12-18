import React, { useEffect, useState } from "react";
import { createVisualFallbackSvg } from "../../data/siteConfig";

const NAV_LINKS = [
  { href: "#portfolio", label: "Portfolio" },
  { href: "#services", label: "Services" },
  { href: "#about", label: "About" },
  { href: "#process", label: "Process" },
  { href: "#pricing", label: "Pricing" },
  { href: "#templates", label: "Templates" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" }
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHash, setActiveHash] = useState("");
  const [logoError, setLogoError] = useState(false);

  const logoFallback = createVisualFallbackSvg("NCS CLICKSTORM", "");

  useEffect(() => {
    const header = document.querySelector("body > header.sticky");
    if (!header) return;

    const updateHeaderScrollHeight = () => {
      const measuredHeight = Math.ceil(header.getBoundingClientRect().height);
      if (measuredHeight > 0) {
        document.documentElement.style.setProperty(
          "--ncs-header-scroll-height",
          `${measuredHeight}px`
        );
      }
    };

    updateHeaderScrollHeight();
    let observer;
    if ("ResizeObserver" in window) {
      observer = new ResizeObserver(updateHeaderScrollHeight);
      observer.observe(header);
    } else {
      window.addEventListener("resize", updateHeaderScrollHeight, { passive: true });
      window.addEventListener("orientationchange", updateHeaderScrollHeight, { passive: true });
    }

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("resize", updateHeaderScrollHeight);
      window.removeEventListener("orientationchange", updateHeaderScrollHeight);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      return;
    }

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.paddingRight = scrollbarWidth > 0 ? `${scrollbarWidth}px` : "";
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
        document.getElementById("mobile-menu-btn")?.focus();
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 1280) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const targets = NAV_LINKS.map((item) => document.querySelector(item.href)).filter(Boolean);
    if (!targets.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveHash(`#${visible[0].target.id}`);
        }
      },
      {
        root: null,
        rootMargin: "-28% 0px -58% 0px",
        threshold: [0, 0.12, 0.28, 0.5, 0.72]
      }
    );

    targets.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  return (
    <header
      className="sticky top-0 z-40 w-full bg-ncs-bg/90 backdrop-blur-md border-b border-ncs-border transition-colors"
      onClick={(e) => {
        if (menuOpen && e.target === document.getElementById("mobile-menu")) {
          setMenuOpen(false);
        }
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-2">
        <a href="#" className="flex items-center gap-3 group" aria-label="NCS Home" onClick={handleLinkClick}>
          {!logoError ? (
            <img
              src="/images/ncs-logo.webp"
              alt="NCS Logo"
              className="h-10 w-auto object-contain transition-transform group-hover:scale-105"
              onError={() => setLogoError(true)}
            />
          ) : (
            <div
              id="logo-fallback"
              data-fallback-src={logoFallback}
              className="flex items-center gap-1 font-heading font-extrabold text-xl tracking-tight"
            >
              <span className="text-white">NCS</span>
              <span className="text-ncs-orange">CLICKSTORM</span>
            </div>
          )}
        </a>

        <nav className="hidden xl:flex items-center space-x-4 text-sm font-medium text-ncs-body">
          {NAV_LINKS.map((link) => {
            const isActive = activeHash === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                className={`hover:text-white transition-colors ${isActive ? "is-active" : ""}`}
                aria-current={isActive ? "location" : undefined}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <a
            href="#order"
            onClick={handleLinkClick}
            className="px-2 sm:px-5 py-2.5 bg-ncs-orange hover:bg-ncs-orange-hover text-white text-xs sm:text-sm font-semibold rounded-lg shadow-glow-orange transition-all duration-200 hover:-translate-y-0.5 min-h-[44px] flex items-center justify-center whitespace-nowrap"
          >
            Order Now
          </a>
        </div>

        <button
          id="mobile-menu-btn"
          type="button"
          className={`hamburger-btn xl:hidden flex items-center justify-center rounded-lg ${menuOpen ? "is-open" : ""}`}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className="hamburger-box" aria-hidden="true">
            <span className="hamburger-line hamburger-line--top" />
            <span className="hamburger-line hamburger-line--middle" />
            <span className="hamburger-line hamburger-line--bottom" />
          </span>
        </button>
      </div>

      <div
        id="mobile-menu"
        className={`mobile-menu-panel xl:hidden p-6 ${menuOpen ? "is-open" : ""}`}
        role="navigation"
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div className="flex flex-col space-y-4 text-lg font-medium text-white mb-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={handleLinkClick}
              className={`mobile-nav-link py-2 border-b border-ncs-border/50 ${activeHash === link.href ? "is-active" : ""}`}
            >
              {link.label}
            </a>
          ))}
        </div>
        <a
          href="#order"
          onClick={handleLinkClick}
          className="mobile-nav-link w-full py-3 bg-ncs-orange text-center text-white font-bold rounded-lg shadow-glow-orange min-h-[44px] flex items-center justify-center"
        >
          Order Your Thumbnail
        </a>
      </div>
    </header>
  );
}
