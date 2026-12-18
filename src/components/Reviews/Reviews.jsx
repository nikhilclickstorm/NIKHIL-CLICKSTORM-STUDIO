import React, { useEffect, useRef, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

const clamp = (v) => Math.max(-1, Math.min(1, v));

function ProfileSilhouetteAvatar({ size = "md" }) {
  const isLarge = size === "lg";

  return (
    <div
      className={`relative shrink-0 rounded-full p-[2px] bg-gradient-to-b from-white/30 via-ncs-orange/60 to-black shadow-[0_10px_22px_-6px_rgba(0,0,0,0.9),0_0_18px_-6px_rgba(249,115,22,0.45)] transition-transform duration-300 group-hover:scale-105 ${
        isLarge ? "w-13 h-13" : "w-12 h-12"
      }`}
    >
      <div className="w-full h-full rounded-full overflow-hidden bg-gradient-to-b from-[#d8dce3] via-[#b9bec7] to-[#8f96a3] flex items-end justify-center relative shadow-[inset_0_3px_7px_rgba(255,255,255,0.65),inset_0_-4px_8px_rgba(0,0,0,0.45)]">
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="32" cy="23" r="10.5" fill="#f7f9fc" />
          <path d="M11 60c1.5-12.5 10.5-20 21-20s19.5 7.5 21 20" fill="#f7f9fc" />
        </svg>
      </div>
    </div>
  );
}

function useTilt3D({ maxTiltX = 5.5, maxTiltY = 6.5, liftPx = 5, sheenMax = 0.13 } = {}) {
  const ref = useRef(null);
  const rafRef = useRef(0);
  const target = useRef({ x: 0, y: 0, hover: 0 });
  const current = useRef({ x: 0, y: 0, hover: 0 });

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const animate = () => {
    const c = current.current;
    const t = target.current;
    c.x += (t.x - c.x) * 0.12;
    c.y += (t.y - c.y) * 0.12;
    c.hover += (t.hover - c.hover) * 0.14;

    const el = ref.current;
    if (el) {
      const rx = (-c.y * maxTiltX).toFixed(3);
      const ry = (c.x * maxTiltY).toFixed(3);
      const lift = (-c.hover * liftPx).toFixed(2);
      const scale = (1 + c.hover * 0.012).toFixed(4);
      el.style.transform = `perspective(1100px) translate3d(0, ${lift}px, 0) rotateX(${rx}deg) rotateY(${ry}deg) scale(${scale})`;
      el.style.setProperty("--cx", `${(50 + c.x * 38).toFixed(1)}%`);
      el.style.setProperty("--cy", `${(50 + c.y * 38).toFixed(1)}%`);
      el.style.setProperty("--sheen", (c.hover * sheenMax).toFixed(3));
    }

    const done =
      Math.abs(t.x - c.x) < 0.001 &&
      Math.abs(t.y - c.y) < 0.001 &&
      Math.abs(t.hover - c.hover) < 0.002;
    rafRef.current = done ? 0 : requestAnimationFrame(animate);
  };

  const kick = () => {
    if (!rafRef.current) rafRef.current = requestAnimationFrame(animate);
  };

  const onPointerMove = (e) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    target.current = {
      x: clamp(((e.clientX - rect.left) / rect.width) * 2 - 1),
      y: clamp(((e.clientY - rect.top) / rect.height) * 2 - 1),
      hover: 1,
    };
    kick();
  };

  const onPointerLeave = () => {
    target.current = { x: 0, y: 0, hover: 0 };
    kick();
  };

  return {
    ref,
    onPointerMove,
    onPointerLeave,
    style: {
      willChange: "transform",
      transformStyle: "preserve-3d",
      "--cx": "50%",
      "--cy": "50%",
      "--sheen": "0",
    },
  };
}

function GoogleStyleRating({ rating = 5, interactive = false, onSelect }) {
  const [hovered, setHovered] = useState(0);
  const activeCount = interactive && hovered ? hovered : Math.min(5, Math.max(1, Number(rating) || 5));

  return (
    <div
      className="flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl bg-[#1a1715] border border-white/10 shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)]"
      role={interactive ? "radiogroup" : undefined}
      aria-label={`${activeCount} out of 5 stars`}
    >
      <div className="font-heading text-2xl font-extrabold text-white leading-none tracking-tight">
        {activeCount.toFixed(1)}
      </div>

      <div className="h-7 w-px bg-white/10" aria-hidden="true" />

      <div className="flex flex-col justify-center">
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => {
            const lit = star <= activeCount;
            return (
              <button
                key={star}
                type="button"
                disabled={!interactive}
                onMouseEnter={() => interactive && setHovered(star)}
                onMouseLeave={() => interactive && setHovered(0)}
                onClick={() => interactive && onSelect?.(star)}
                aria-label={interactive ? `Rate ${star} star${star > 1 ? "s" : ""}` : undefined}
                className={`leading-none transition-transform duration-150 ${
                  interactive
                    ? "cursor-pointer hover:scale-115 active:scale-95 text-xl"
                    : "cursor-default text-sm"
                }`}
              >
                <span className={lit ? "text-[#fbbc04]" : "text-white/15"}>★</span>
              </button>
            );
          })}
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-ncs-body mt-1">
          {interactive ? "Tap to rate" : "Verified Rating"}
        </span>
      </div>
    </div>
  );
}

function ReviewCard3D({ item }) {
  const tilt = useTilt3D({ maxTiltX: 6, maxTiltY: 7, liftPx: 6, sheenMax: 0.14 });

  return (
    <article
      ref={tilt.ref}
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
      style={tilt.style}
      className="group relative bg-[#141210] border border-white/10 hover:border-ncs-orange/50 rounded-[20px] p-6 flex flex-col justify-between transition-colors duration-300 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[20px] z-10"
        style={{
          background:
            "radial-gradient(circle at var(--cx) var(--cy), rgba(255,107,53,var(--sheen)), transparent 55%)",
        }}
      />

      <div className="relative z-20">
        {/* 1. Profile Silhouette + Name First (Displayed Reviews Only) */}
        <div className="flex items-start justify-between gap-3 pb-4 mb-4 border-b border-white/10">
          <div className="flex items-center gap-3.5 min-w-0">
            <ProfileSilhouetteAvatar />
            <div className="min-w-0">
              <h3 className="text-lg font-extrabold text-white font-heading tracking-tight leading-snug truncate">
                {item.client_name}
              </h3>
              {item.channel_or_brand && (
                <p className="text-xs text-ncs-body truncate mt-0.5">
                  {item.channel_or_brand}
                </p>
              )}
            </div>
          </div>

          {item.is_verified && (
            <span className="shrink-0 px-2.5 py-1 rounded-md bg-black/75 border border-emerald-400/25 text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">
              ✓ Verified Buyer
            </span>
          )}
        </div>

        {/* 2. Google-Style Rating */}
        <div className="mb-4">
          <GoogleStyleRating rating={item.rating} />
        </div>

        {/* 3. Highlighted Buyer Review */}
        <div className="rounded-xl bg-[#1b1714] border-l-2 border-ncs-orange px-4 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
          <p className="text-sm font-medium text-white/95 leading-relaxed">
            “{item.review_text}”
          </p>
        </div>
      </div>

      {/* Buyer Conversion Action */}
      <div className="relative z-20 mt-6 pt-3.5 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-white/45">
        <span>Verified Commission</span>
        <a
          href="#order"
          className="text-ncs-orange hover:text-ncs-orange-hover transition-colors inline-flex items-center gap-1"
        >
          <span>Order Similar</span>
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  );
}

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [reviewToken, setReviewToken] = useState("");
  const [clientName, setClientName] = useState("");
  const [channelOrBrand, setChannelOrBrand] = useState("");
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const formTilt = useTilt3D({ maxTiltX: 3.5, maxTiltY: 4, liftPx: 3, sheenMax: 0.08 });

  async function loadReviews() {
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("is_approved", true)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Failed to load reviews:", error.message);
      return;
    }
    if (data) setReviews(data);
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("review_token");
    if (token) setReviewToken(token.trim());

    loadReviews();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!reviewToken || !clientName.trim() || !reviewText.trim()) return;

    setSubmitting(true);
    setStatusMsg(null);

    const { data, error } = await supabase.functions.invoke("submit-review", {
      body: {
        token: reviewToken,
        client_name: clientName,
        channel_or_brand: channelOrBrand,
        rating,
        review_text: reviewText,
      },
    });

    setSubmitting(false);

    if (error || data?.error) {
      let detailedError = data?.error || error?.message || "Failed to submit review.";
      if (error?.context && typeof error.context.json === "function") {
        try {
          const errBody = await error.context.json();
          if (errBody?.error) detailedError = errBody.error;
          else if (errBody?.message) detailedError = errBody.message;
        } catch {
          // keep fallback error message
        }
      }
      setStatusMsg({ type: "error", text: detailedError });
      return;
    }

    setStatusMsg({
      type: "success",
      text: "Thank you! Your verified buyer review has been submitted.",
    });
    setReviewToken("");
    setClientName("");
    setChannelOrBrand("");
    setRating(5);
    setReviewText("");
    window.history.replaceState({}, "", window.location.pathname + "#reviews");
    await loadReviews();
  }

  return (
    <section
      id="reviews"
      className="py-24 bg-ncs-secondary border-t border-b border-ncs-border scroll-margin-nav"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-extrabold tracking-widest text-ncs-orange uppercase mb-3">
            VERIFIED CLIENT RESULTS
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white font-heading tracking-tight">
            Trusted by Creators
          </h2>
          <p className="text-ncs-body mt-4 text-base">
            Real feedback from creators who commissioned high-CTR thumbnails built to convert.
          </p>
        </div>

        {/* ONLY visible when opened via a buyer's private ?review_token= link */}
        {reviewToken && (
          <form
            ref={formTilt.ref}
            onPointerMove={formTilt.onPointerMove}
            onPointerLeave={formTilt.onPointerLeave}
            style={formTilt.style}
            onSubmit={handleSubmit}
            className="group relative mb-14 bg-[#141210] border border-ncs-orange/40 rounded-[20px] p-6 sm:p-8 max-w-xl mx-auto space-y-5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9),0_0_50px_-25px_rgba(249,115,22,0.3)]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[20px] z-10"
              style={{
                background:
                  "radial-gradient(circle at var(--cx) var(--cy), rgba(255,107,53,var(--sheen)), transparent 55%)",
              }}
            />

            <div className="relative z-20 flex items-center justify-between gap-3 pb-4 border-b border-white/10">
              <div className="min-w-0">
                <h3 className="text-lg font-extrabold text-white font-heading tracking-tight leading-snug truncate">
                  {clientName.trim() || "Verified Buyer Review"}
                </h3>
                <p className="text-xs text-ncs-body truncate mt-0.5">
                  {channelOrBrand.trim() || "Share how the thumbnail performed on your video"}
                </p>
              </div>

              <span className="shrink-0 px-2.5 py-1 rounded-md bg-black/75 border border-emerald-400/30 text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">
                ✓ Verified Purchase
              </span>
            </div>

            <div className="relative z-20 space-y-4">
              <input
                type="text"
                required
                placeholder="Your Name"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#1b1918] border border-white/10 focus:border-ncs-orange focus:outline-none text-white text-sm placeholder:text-white/35 shadow-[inset_0_2px_6px_rgba(0,0,0,0.75)]"
              />

              <input
                type="text"
                placeholder="YouTube Channel or Brand (Optional)"
                value={channelOrBrand}
                onChange={(e) => setChannelOrBrand(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#1b1918] border border-white/10 focus:border-ncs-orange focus:outline-none text-white text-sm placeholder:text-white/35 shadow-[inset_0_2px_6px_rgba(0,0,0,0.75)]"
              />

              <div className="space-y-2 pt-1">
                <span className="block text-xs font-extrabold uppercase tracking-wider text-ncs-body">
                  Star Rating
                </span>
                <GoogleStyleRating rating={rating} interactive onSelect={setRating} />
              </div>

              <div className="rounded-xl bg-[#1b1714] border border-ncs-orange/35 p-2 shadow-[inset_0_2px_6px_rgba(0,0,0,0.75)]">
                <textarea
                  rows={4}
                  required
                  placeholder="Write your review — how did the thumbnail boost your clicks or video performance?"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-transparent focus:outline-none text-white text-sm font-medium placeholder:text-white/35 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-5 text-center text-xs font-extrabold uppercase tracking-wider rounded-xl transition-all min-h-[44px] bg-ncs-orange hover:bg-ncs-orange-hover text-white shadow-[0_8px_24px_-4px_rgba(249,115,22,0.55)] hover:shadow-[0_12px_28px_-4px_rgba(249,115,22,0.75)] active:translate-y-0.5 disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit Verified Review →"}
              </button>
            </div>
          </form>
        )}

        {statusMsg && (
          <div
            className={`mb-10 p-4 rounded-xl text-center text-xs sm:text-sm font-semibold max-w-xl mx-auto border ${
              statusMsg.type === "success"
                ? "bg-[#141210] text-emerald-300 border-emerald-500/40"
                : "bg-[#141210] text-red-300 border-red-500/40"
            }`}
          >
            {statusMsg.text}
          </div>
        )}

        {/* Stationary 3D Verified Reviews Grid */}
        {reviews.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {reviews.map((item) => (
              <ReviewCard3D key={item.id} item={item} />
            ))}
          </div>
        ) : (
          !reviewToken && (
            <div className="bg-[#141210] border border-white/10 rounded-[20px] p-8 text-center max-w-lg mx-auto shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)]">
              <p className="text-sm text-ncs-body">
                Verified creator reviews will appear here soon.
              </p>
            </div>
          )
        )}

        {/* Buyer Conversion CTA */}
        <div className="mt-14 bg-[#141210] border border-white/10 rounded-[20px] px-6 py-6 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)]">
          <div className="text-center sm:text-left">
            <h3 className="text-base sm:text-lg font-extrabold text-white font-heading tracking-tight">
              Want thumbnails that turn browsers into clicks?
            </h3>
            <p className="text-xs sm:text-sm text-ncs-body mt-1">
              Order a custom thumbnail or grab a ready-made template and start growing your CTR.
            </p>
          </div>
          <a
            href="#order"
            className="shrink-0 py-3 px-6 rounded-xl bg-ncs-orange hover:bg-ncs-orange-hover text-white text-xs font-extrabold uppercase tracking-wider shadow-[0_8px_24px_-4px_rgba(249,115,22,0.55)] hover:shadow-[0_12px_28px_-4px_rgba(249,115,22,0.75)] active:translate-y-0.5 transition-all inline-flex items-center justify-center gap-1.5"
          >
            <span>Order Your Thumbnail</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
