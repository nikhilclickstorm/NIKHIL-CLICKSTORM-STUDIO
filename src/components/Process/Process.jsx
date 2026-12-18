import React, { useEffect, useRef, useState } from "react";

const PROCESS_STEPS = [
  {
    step: "1",
    num: "01",
    title: "Choose Your Package",
    description: "Select the plan and thumbnail quantity that best fits your channel's upload schedule.",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
      />
    )
  },
  {
    step: "2",
    num: "02",
    title: "Place Your Order",
    description: "Fill in the order form with your channel info, topic details, and preferred deadline.",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    )
  },
  {
    step: "3",
    num: "03",
    title: "Share Creative Brief",
    description: "Provide video title ideas, inspiration links, style preferences, and reference images.",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
      />
    )
  },
  {
    step: "4",
    num: "04",
    title: "Receive Your Thumbnail",
    description: "Delivered strictly within your turnaround time, ready for YouTube upload.",
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
    )
  }
];

export default function Process() {
  const sectionRef = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const [lineWidth, setLineWidth] = useState("0%");

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !("IntersectionObserver" in window)) {
      setRevealed(true);
      setLineWidth("100%");
      return;
    }

    const el = sectionRef.current;
    if (!el) return;

    let lineTimer;
    const observer = new IntersectionObserver(
      (entries, obs) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          lineTimer = window.setTimeout(() => setLineWidth("100%"), 400);
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearTimeout(lineTimer);
    };
  }, []);

  const visibleClass = revealed ? "is-visible" : "";

  return (
    <section
      ref={sectionRef}
      id="process"
      className="py-24 bg-ncs-secondary border-t border-b border-ncs-border scroll-margin-nav relative overflow-hidden"
    >
      <div className="process-radial-glow absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[450px] bg-ncs-orange/10 blur-[150px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div id="process-heading-block" className={`process-reveal-item text-center max-w-3xl mx-auto mb-20 ${visibleClass}`}>
          <p className="text-xs font-extrabold tracking-widest text-ncs-orange uppercase mb-4">HOW IT WORKS</p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white font-heading tracking-tight leading-tight space-y-2">
            <span className="block tracking-wide">YOUR THUMBNAIL JOURNEY.</span>
            <span className="inline-block text-ncs-orange mt-2">Made Simple.</span>
          </h2>
          <p className="text-ncs-body mt-6 text-base max-w-xl mx-auto">
            From initial package selection to final YouTube upload-ready graphics in 4 effortless steps.
          </p>
        </div>

        <div id="process-grid-wrapper" className="relative">
          <div className="hidden lg:block process-progress-line-bg">
            <div id="process-line-fill" className="process-progress-line-fill" style={{ width: lineWidth }} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className={`process-card process-reveal-item bg-ncs-card border border-ncs-border rounded-xl p-8 relative flex flex-col justify-between group ${visibleClass}`}
                data-step={item.step}
              >
                <div className="process-card-3d-inner">
                  <div className="flex items-center justify-between mb-6">
                    <span className="step-num text-3xl font-black text-ncs-orange/40 font-heading transition-all duration-300">
                      {item.num}
                    </span>
                    <div className="step-icon w-12 h-12 rounded-xl bg-ncs-secondary border border-ncs-border flex items-center justify-center text-ncs-orange transition-all duration-300 shadow-md">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {item.icon}
                      </svg>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3 font-heading group-hover:text-ncs-orange transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-ncs-body text-sm leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          className={`process-reveal-item mt-16 text-center bg-ncs-card border border-ncs-border rounded-2xl p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl hover:border-ncs-orange/50 transition-all ${visibleClass}`}
        >
          <div className="text-left">
            <h4 className="text-xl font-bold text-white font-heading">Ready to boost your channel&apos;s CTR?</h4>
            <p className="text-ncs-body text-sm mt-1">Choose your package and tell us what you need.</p>
          </div>
          <a
            href="#order"
            className="px-7 py-3.5 bg-ncs-orange hover:bg-ncs-orange-hover text-white font-bold text-sm rounded-lg shadow-glow-orange transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap min-h-[44px] flex items-center justify-center"
          >
            Start Your Order
          </a>
        </div>
      </div>
    </section>
  );
}
