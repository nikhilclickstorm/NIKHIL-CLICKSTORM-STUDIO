// src/components/Contact/Contact.jsx
import React, { useEffect, useRef, useState } from "react";
import { SITE_CONFIG } from "../../data/siteConfig";

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleCopy = async () => {
    const email = SITE_CONFIG.social.email;
    let didCopy = false;

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(email);
        didCopy = true;
      } catch (_err) {
        didCopy = false;
      }
    } else {
      const tempInput = document.createElement("textarea");
      tempInput.value = email;
      tempInput.setAttribute("readonly", "");
      tempInput.style.position = "fixed";
      tempInput.style.left = "-9999px";
      document.body.appendChild(tempInput);
      tempInput.select();
      try {
        didCopy = document.execCommand("copy") === true;
      } catch (_err) {
        didCopy = false;
      } finally {
        tempInput.remove();
      }
    }

    if (!didCopy) return;
    setCopied(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="contact" className="py-20 bg-ncs-bg scroll-margin-nav relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-ncs-card border border-ncs-border rounded-2xl p-8 sm:p-14 text-center max-w-4xl mx-auto relative overflow-hidden group hover:border-ncs-orange/50 transition-all duration-500 shadow-2xl">
          <div className="contact-orb-1 absolute -top-16 -right-16 w-64 h-64 bg-ncs-orange/20 blur-3xl pointer-events-none rounded-full" />
          <div className="contact-orb-2 absolute -bottom-16 -left-16 w-64 h-64 bg-ncs-orange/15 blur-3xl pointer-events-none rounded-full" />

          <p className="text-xs font-extrabold tracking-widest text-ncs-orange uppercase mb-2 animate-pulse">GET IN TOUCH</p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-heading tracking-tight mb-4">
            DIRECT CREATOR CONTACT
          </h2>
          <p className="text-ncs-body text-base max-w-lg mx-auto mb-10 leading-relaxed">
            Have custom questions or complex studio inquiries? Reach out directly via email or social platforms.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-8 relative z-10">
            <div className="relative group/copy">
              <a
                id="contact-email-link"
                href={`mailto:${SITE_CONFIG.social.email}`}
                className="contact-pill px-7 py-4 bg-ncs-secondary hover:bg-ncs-bg border border-ncs-border text-white text-sm font-semibold rounded-xl flex items-center gap-3.5 min-h-[48px]"
              >
                <svg className="contact-icon w-5 h-5 text-ncs-orange transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <span id="contact-email-text">{SITE_CONFIG.social.email}</span>
              </a>
              <button
                id="copy-email-btn"
                type="button"
                onClick={handleCopy}
                aria-label="Copy studio email address"
                className="absolute -top-3 -right-3 bg-ncs-orange text-white text-[10px] font-bold px-2 py-0.5 rounded-full opacity-0 group-hover/copy:opacity-100 group-focus-within/copy:opacity-100 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-opacity shadow-md"
              >
                Click to Copy
              </button>
            </div>

            <a
              id="contact-instagram-link"
              href={SITE_CONFIG.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-pill px-7 py-4 bg-ncs-secondary hover:bg-ncs-bg border border-ncs-border text-white text-sm font-semibold rounded-xl flex items-center gap-3.5 min-h-[48px]"
            >
              <svg className="contact-icon w-5 h-5 text-ncs-orange transition-transform duration-300" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
              </svg>
              @nikhilclickstorm
            </a>
          </div>

          <div
            id="copy-toast"
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-ncs-orange/20 border border-ncs-orange text-ncs-orange text-xs font-bold transition-opacity duration-300 ${
              copied ? "opacity-100" : "opacity-0"
            }`}
          >
            Copied to Clipboard! ✓
          </div>

          <p className="text-xs text-ncs-body/80 mt-3">
            For immediate thumbnail order requests, please use the{" "}
            <a href="#order" className="text-ncs-orange underline hover:text-white transition-colors">
              Order Form
            </a>{" "}
            above.
          </p>
        </div>
      </div>
    </section>
  );
}
