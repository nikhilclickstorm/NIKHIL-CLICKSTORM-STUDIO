// src/components/FAQ/FAQ.jsx
import React, { useState } from "react";
import { SITE_CONFIG } from "../../data/siteConfig";

export default function FAQ() {
  const [openId, setOpenId] = useState(null);

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="py-20 bg-ncs-secondary border-t border-b border-ncs-border scroll-margin-nav relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[350px] bg-ncs-orange/5 blur-[120px] pointer-events-none rounded-full" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <p className="text-xs font-extrabold tracking-widest text-ncs-orange uppercase mb-2">GOT QUESTIONS?</p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-heading tracking-tight">
            FREQUENTLY ASKED QUESTIONS
          </h2>
        </div>

        <div className="space-y-4" id="faq-accordion">
          {SITE_CONFIG.faqItems.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-ans-${item.id}`;
            return (
              <div
                key={item.id}
                className={`faq-item-card border border-ncs-border rounded-xl bg-ncs-card overflow-hidden ${
                  isOpen ? "active-item" : ""
                }`}
              >
                <button
                  type="button"
                  className="w-full p-6 text-left font-bold text-white flex justify-between items-center focus:outline-none group"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(item.id)}
                >
                  <span className="text-base sm:text-lg group-hover:text-ncs-orange transition-colors">
                    {item.question}
                  </span>
                  <span className="faq-icon-badge w-9 h-9 rounded-full bg-ncs-secondary border border-ncs-border flex items-center justify-center text-ncs-orange text-lg shrink-0 ml-4">
                    +
                  </span>
                </button>
                <div id={panelId} className={`faq-answer-wrapper ${isOpen ? "open" : ""}`}>
                  <div className="faq-answer-inner px-6 pb-6 text-ncs-body text-sm leading-relaxed border-t border-ncs-border/40 pt-4">
                    {item.answer}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
