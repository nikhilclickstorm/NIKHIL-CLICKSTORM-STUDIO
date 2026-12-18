import React from "react";
import { SITE_CONFIG } from "../../data/siteConfig";

export default function Statistics() {
  if (!SITE_CONFIG.showStats || !Array.isArray(SITE_CONFIG.stats) || SITE_CONFIG.stats.length === 0) {
    return (
      <section id="stats-section" className="py-16 bg-ncs-secondary border-t border-b border-ncs-border hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            id="stats-container"
            className="grid grid-cols-2 md:grid-cols-4 gap-px bg-ncs-border rounded-xl overflow-hidden border border-ncs-border"
          />
        </div>
      </section>
    );
  }

  return (
    <section id="stats-section" className="py-16 bg-ncs-secondary border-t border-b border-ncs-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          id="stats-container"
          className="grid grid-cols-2 md:grid-cols-4 gap-px bg-ncs-border rounded-xl overflow-hidden border border-ncs-border"
        >
          {SITE_CONFIG.stats.map((stat) => (
            <div key={stat.label} className="bg-ncs-card p-8 text-center">
              <div className="text-3xl sm:text-4xl font-extrabold text-ncs-orange font-heading">{stat.value}</div>
              <div className="text-xs text-ncs-body mt-2 font-medium uppercase tracking-wider">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
