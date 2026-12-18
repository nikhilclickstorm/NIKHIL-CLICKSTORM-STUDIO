import React, { useState } from "react";

const SERVICES_DATA = [
  {
    code: "01 / SINGLE",
    title: "Single YouTube Thumbnail",
    orderLabel: "Single YouTube Thumbnail",
    turnaroundHours: 48,
    turnaroundLabel: "48 Hours",
    description: "Get a polished, attention-grabbing thumbnail designed around your video’s strongest hook and ideal audience.",
    bullets: [
      "1 High-resolution 1280x720 thumbnail",
      "1 Round of revisions",
      "Turnaround: 48 Hours"
    ],
    iconPath: (
      <>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </>
    )
  },
  {
    code: "02 / GAMING",
    title: "Gaming Thumbnail Design",
    orderLabel: "Gaming Thumbnail Design",
    turnaroundHours: 48,
    turnaroundLabel: "48 Hours",
    description: "High energy, vibrant contrast, skin cutouts, and intense game action framing.",
    bullets: [
      "Esports & gameplay focus",
      "Custom light effects & glows",
      "Turnaround: 48 Hours"
    ],
    iconPath: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
    )
  },
  {
    code: "03 / BUSINESS",
    title: "Business & Finance",
    orderLabel: "Business & Finance Thumbnail",
    turnaroundHours: 48,
    turnaroundLabel: "48 Hours",
    description: "Authority-building layouts, clean typography, chart visualisations, and sleek graphics.",
    bullets: [
      "Professional authority styling",
      "Clear visual hierarchy",
      "Turnaround: 48 Hours"
    ],
    iconPath: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    )
  },
  {
    code: "04 / VLOGS",
    title: "Vlog Thumbnail Design",
    orderLabel: "Vlog Thumbnail Design",
    turnaroundHours: 48,
    turnaroundLabel: "48 Hours",
    description: "Storytelling focus capturing authentic emotion and key focal moments.",
    bullets: [
      "High-emotion subject highlights",
      "Cinematic colour grading",
      "Turnaround: 48 Hours"
    ],
    iconPath: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
    )
  },
  {
    code: "05 / BUNDLE",
    title: "Bulk Thumbnail Packages",
    orderLabel: "Bulk Thumbnail Packages",
    turnaroundHours: 120,
    turnaroundLabel: "Priority Delivery (5 Days)",
    description: "Designed for creators releasing multiple videos or series needing consistency.",
    bullets: [
      "5 Custom thumbnails",
      "A/B Test variations",
      "Priority delivery window"
    ],
    iconPath: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
    )
  },
  {
    code: "06 / PARTNER",
    title: "Monthly Creator Partner",
    orderLabel: "Monthly Creator Partnership",
    turnaroundHours: 720,
    turnaroundLabel: "30-Day Monthly Cycle",
    description: "End-to-end visual thumbnail production for active channels publishing regularly.",
    bullets: [
      "Up to 15 thumbnails per month",
      "Dedicated communication channel",
      "Strategy & ideation support"
    ],
    iconPath: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    )
  }
];

export default function Services({ onSelectService }) {
  const [selectedCode, setSelectedCode] = useState("");

  const handleOrderClick = (service) => {
    setSelectedCode(service.code);
    window.setTimeout(() => {
      setSelectedCode((prev) => (prev === service.code ? "" : prev));
    }, 1200);
    onSelectService(service);
  };

  return (
    <section id="services" className="py-20 bg-ncs-bg scroll-margin-nav relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-ncs-orange/5 blur-[140px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-xs font-extrabold tracking-widest text-ncs-orange uppercase mb-2">Capabilities</p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-heading tracking-tight">
            TAILORED DESIGN SERVICES
          </h2>
          <p className="text-ncs-body mt-4 text-base">
            Crafted specifically for content creators aiming to maximise Click-Through Rates (CTR).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {SERVICES_DATA.map((service) => (
            <div
              key={service.code}
              className={`service-card-v2 border border-ncs-border rounded-xl p-8 flex flex-col justify-between group ${
                selectedCode === service.code ? "service-card-selected" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="icon-container w-14 h-14 rounded-xl bg-ncs-secondary border border-ncs-orange/30 flex items-center justify-center text-ncs-orange shadow-lg">
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {service.iconPath}
                    </svg>
                  </div>
                  <span className="text-xs font-mono font-bold text-ncs-orange/50 group-hover:text-ncs-orange transition-colors">
                    {service.code}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white mb-3 font-heading group-hover:text-ncs-orange transition-colors">
                  {service.title}
                </h3>
                <p className="text-ncs-body text-sm mb-6 leading-relaxed">{service.description}</p>
                <ul className="text-sm space-y-3 text-ncs-body/90 mb-8">
                  {service.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-center gap-3">
                      <span className="check-icon text-ncs-orange transition-transform duration-300">✓</span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href="#order"
                onClick={() => handleOrderClick(service)}
                className="w-full py-3.5 bg-ncs-secondary hover:bg-ncs-orange text-white text-center font-bold text-sm rounded-lg border border-ncs-border hover:border-ncs-orange hover:shadow-glow-orange transition-all block min-h-[44px] flex items-center justify-center"
              >
                Order This
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
