import React, { useEffect, useRef, useState } from "react";
import { SITE_CONFIG, formatPrice } from "../../data/siteConfig";
import { supabase, isSupabaseConfigured } from "../../lib/supabaseClient";

// ─── Options & limits ───────────────────────────────────────────────────────

const TEMPLATE_PACKAGE_ID = "template";
const TEMPLATE_LABEL = "Custom Single / Template Request";
const UNPRICED_TEMPLATE_NOTE = "Price confirmed after review";

const STYLE_TAGS = [
  "High Contrast",
  "Bold Typography",
  "Reaction / Face Focus",
  "Glow / Rim Light",
  "Split Comparison",
  "Clean Minimal",
];

// "Custom Quote" is no longer offered. Old "custom" values map to the template option.
const PACKAGE_OPTIONS = [
  { id: "standard", label: "Standard ($30 · ₹2,500)" },
  { id: "pro", label: "Pro Bundle - 5 ($135 · ₹11,000)" },
  { id: "monthly", label: "Monthly Partner - 15 ($375 · ₹31,000)" },
  { id: TEMPLATE_PACKAGE_ID, label: TEMPLATE_LABEL },
];
const LEGACY_PACKAGE_IDS = { custom: TEMPLATE_PACKAGE_ID };

const CURRENCY_OPTIONS = [
  { id: "USD", label: "USD ($)" },
  { id: "INR", label: "INR (₹)" },
];

const MAX_FILES = 8;
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_QUANTITY = 100;
const MAX_BRIEF_LENGTH = 1500;

// Keep in sync with the backend's allowed extensions.
const SUPPORTED_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "gif", "pdf", "psd", "ai", "zip"];
const SUPPORTED_FILE_RE = new RegExp(`\\.(${SUPPORTED_EXTENSIONS.join("|")})$`, "i");
const ACCEPTED_FILE_TYPES = SUPPORTED_EXTENSIONS.map((ext) => `.${ext}`).join(",");

const TEMPLATE_BRIEF_PREFIXES = ["Order for Template:", "Interested in template:"];

const YOUTUBE_URL_RE = /^(https?:\/\/)?(www\.|m\.)?(youtube\.com|youtu\.be)\/\S+$/i;
const YOUTUBE_HANDLE_RE = /^@[A-Za-z0-9._-]{3,}$/;

const RESULT_STYLES = {
  ok: "bg-green-950/40 border-green-500/40 text-green-200",
  warn: "bg-amber-950/40 border-amber-500/40 text-amber-200",
  err: "bg-red-950/40 border-red-500/40 text-red-200",
};

const labelClass = "block text-xs font-bold uppercase tracking-wider text-ncs-body mb-1.5";
const optionalTagClass = "ml-1.5 normal-case tracking-normal font-medium text-ncs-body/70";

const fieldClass = (hasError = false) =>
  `w-full px-4 py-3 rounded-xl bg-[#110e0c] border text-white text-sm placeholder:text-ncs-body/55 focus:outline-none focus:ring-1 transition-all duration-200 ${
    hasError
      ? "border-red-400/70 focus:border-red-400 focus:ring-red-400/60"
      : "border-white/10 hover:border-white/20 focus:border-ncs-orange focus:ring-ncs-orange/60"
  }`;

// ─── Helpers ────────────────────────────────────────────────────────────────

function normalizePackageId(id) {
  const mapped = LEGACY_PACKAGE_IDS[id] ?? id;
  return PACKAGE_OPTIONS.some((opt) => opt.id === mapped) ? mapped : "standard";
}

function defaultQuantityFor(id) {
  if (id === TEMPLATE_PACKAGE_ID) return "1";
  const pkg = SITE_CONFIG.packages.find((p) => p.id === id);
  return String(pkg?.quantity || 1);
}

// Shows a price only when the template has both USD and INR prices. Never invents one.
function getTemplatePriceLabel(tmpl) {
  if (!tmpl || tmpl.priceUsd === undefined || tmpl.priceInr === undefined) return "";
  return formatPrice(tmpl.priceUsd, tmpl.priceInr);
}

function templateSummary(tmpl) {
  const price = getTemplatePriceLabel(tmpl);
  return `Order for Template: "${tmpl.title}" (${tmpl.category}${price ? ` · ${price}` : ""}).`;
}

function isTemplateBrief(text) {
  return TEMPLATE_BRIEF_PREFIXES.some((prefix) => text.startsWith(prefix));
}

const clampQuantity = (value) =>
  Math.min(MAX_QUANTITY, Math.max(1, Number.parseInt(value, 10) || 1));

const isValidPhone = (value) => {
  const digits = value.replace(/\D/g, "");
  return /^[+\d\s()-]+$/.test(value) && digits.length >= 7 && digits.length <= 15;
};

// Local calendar date as YYYY-MM-DD (avoids the UTC shift from toISOString)
const todayLocalISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

const formatSize = (bytes) =>
  bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

// Empty optional text is sent as null so the backend can treat it as "not provided"
const optionalText = (value) => {
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
};

const isSupportedFile = (file) => SUPPORTED_FILE_RE.test(file.name);

// Reads the real reason from a failed Edge Function call
async function extractFunctionErrorMessage(error, data) {
  if (data?.error) return data.error;
  if (data?.message) return data.message;

  if (error?.context && typeof error.context.json === "function") {
    try {
      const body = await error.context.json();
      if (body?.error) return body.error;
      if (body?.message) return body.message;
      if (Array.isArray(body?.missing) && body.missing.length > 0) {
        return `Missing required fields: ${body.missing.join(", ")}`;
      }
    } catch {
      // Fall back to the standard message below
    }
  }

  return error?.message || "Could not submit order.";
}

function FieldLabel({ htmlFor, optional = false, children }) {
  return (
    <label htmlFor={htmlFor} className={labelClass}>
      {children}
      {optional ? (
        <span className={optionalTagClass}>(Optional)</span>
      ) : (
        <span className="ml-0.5 text-ncs-orange" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
}

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-xs text-red-300">
      {message}
    </p>
  );
}

// ─── Component ──────────────────────────────────────────────────────────────

/**
 * Props:
 * - selectedPackageId: package chosen in the pricing section (optional)
 * - selectedTemplate: template chosen with "Get this template" (optional)
 * - requestId: optional value the parent changes on every button click,
 *   so repeating the same click still re-applies the selection
 */
export default function OrderForm({ selectedPackageId, selectedTemplate, requestId }) {
  const [minDate] = useState(todayLocalISO);

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [youtubeChannel, setYoutubeChannel] = useState("");
  const [packageId, setPackageId] = useState(() =>
    selectedTemplate ? TEMPLATE_PACKAGE_ID : normalizePackageId(selectedPackageId)
  );
  const [currency, setCurrency] = useState("USD");
  const [quantity, setQuantity] = useState(() =>
    selectedTemplate ? "1" : defaultQuantityFor(normalizePackageId(selectedPackageId))
  );
  const [videoTitle, setVideoTitle] = useState("");
  const [overlayText, setOverlayText] = useState("");
  const [colorPreferences, setColorPreferences] = useState("");
  const [preferredDeadline, setPreferredDeadline] = useState("");
  const [inspirationLinks, setInspirationLinks] = useState("");
  const [creativeBrief, setCreativeBrief] = useState("");
  const [selectedStyles, setSelectedStyles] = useState([]);
  const [files, setFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState("");
  const [errors, setErrors] = useState({});

  const [submitting, setSubmitting] = useState(false);
  const [resultBox, setResultBox] = useState(null);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef(null);
  const resultRef = useRef(null);

  const templateKey = selectedTemplate
    ? selectedTemplate.id ?? selectedTemplate.title ?? "template"
    : null;
  const templatePrice = getTemplatePriceLabel(selectedTemplate);

  // Remembers the last values seen, so the effect can tell what changed.
  const lastSeen = useRef({});

  // Keeps the package in sync with the pricing section and the template buttons.
  useEffect(() => {
    const prev = lastSeen.current;
    const templateChanged = templateKey !== prev.templateKey;
    const packageChanged = selectedPackageId !== prev.packageId;
    const requestChanged = requestId !== prev.requestId;
    lastSeen.current = { templateKey, packageId: selectedPackageId, requestId };

    if (!templateChanged && !packageChanged && !requestChanged) return;

    // A template click wins over any package value sent in the same update.
    if (templateKey && (templateChanged || requestChanged)) {
      setPackageId(TEMPLATE_PACKAGE_ID);
      setQuantity("1");
      const summary = templateSummary(selectedTemplate);
      setCreativeBrief((prevBrief) =>
        !prevBrief || isTemplateBrief(prevBrief) ? summary : prevBrief
      );
      return;
    }

    if (selectedPackageId && (packageChanged || requestChanged)) {
      const id = normalizePackageId(selectedPackageId);
      setPackageId(id);
      setQuantity(defaultQuantityFor(id));
      if (id !== TEMPLATE_PACKAGE_ID) {
        setCreativeBrief((prevBrief) => (isTemplateBrief(prevBrief) ? "" : prevBrief));
      }
    }
  }, [templateKey, selectedTemplate, selectedPackageId, requestId]);

  useEffect(() => {
    const urls = files.map((file) =>
      file.type && file.type.startsWith("image/") ? URL.createObjectURL(file) : null
    );
    setFilePreviews(urls);
    return () => {
      urls.forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, [files]);

  useEffect(() => {
    if (resultBox && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [resultBox]);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const clearError = (key) =>
    setErrors((prev) => (prev[key] ? { ...prev, [key]: "" } : prev));

  const handlePackageChange = (id) => {
    setPackageId(id);
    setQuantity(defaultQuantityFor(id));
    if (id !== TEMPLATE_PACKAGE_ID) {
      setCreativeBrief((prev) => (isTemplateBrief(prev) ? "" : prev));
    } else if (selectedTemplate) {
      setCreativeBrief((prev) => prev || templateSummary(selectedTemplate));
    }
  };

  const toggleStyle = (tag) => {
    setSelectedStyles((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  // Adds files to the current list, up to MAX_FILES, skipping unsupported, oversized and duplicate files.
  const addFiles = (incoming) => {
    const picked = Array.from(incoming || []);
    if (picked.length === 0) return;

    const notes = [];
    const toAdd = [];
    const room = MAX_FILES - files.length;

    for (const file of picked) {
      if (!isSupportedFile(file)) {
        notes.push(`Not a supported file type: ${file.name}.`);
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        notes.push(`Over 25 MB: ${file.name}.`);
        continue;
      }
      const duplicate = [...files, ...toAdd].some(
        (f) => f.name === file.name && f.size === file.size
      );
      if (duplicate) continue;
      if (toAdd.length >= room) {
        notes.push(`Only ${MAX_FILES} files can be attached.`);
        break;
      }
      toAdd.push(file);
    }

    if (toAdd.length > 0) setFiles([...files, ...toAdd]);
    setFileError(notes.join(" "));
  };

  const handleFileChange = (e) => {
    addFiles(e.target.files);
    e.target.value = "";
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget)) return;
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer?.files?.length) addFiles(e.dataTransfer.files);
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setFileError("");
  };

  const copyReference = async () => {
    if (!resultBox?.refCode) return;
    try {
      await navigator.clipboard.writeText(resultBox.refCode);
      setCopied(true);
    } catch {
      // Clipboard not available
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setResultBox(null);

    const nextErrors = {};
    const youtubeValue = youtubeChannel.trim();
    if (youtubeValue && !YOUTUBE_URL_RE.test(youtubeValue) && !YOUTUBE_HANDLE_RE.test(youtubeValue)) {
      nextErrors.youtube = "Use a youtube.com link or an @handle, for example @yourchannel.";
    }
    if (!isValidPhone(customerPhone.trim())) {
      nextErrors.phone = "Enter a valid phone number with 7 to 15 digits.";
    }
    if (preferredDeadline && preferredDeadline < minDate) {
      nextErrors.targetDate = "Target date cannot be in the past.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const focusMap = { youtube: "youtube-channel", phone: "customer-phone", targetDate: "target-date" };
      const firstKey = Object.keys(focusMap).find((k) => nextErrors[k]);
      if (firstKey) document.getElementById(focusMap[firstKey])?.focus();
      return;
    }
    setErrors({});

    if (!isSupabaseConfigured || !supabase) {
      setResultBox({
        type: "err",
        text: `Online submission is unavailable right now. Please email your brief directly to ${SITE_CONFIG.social.email}.`,
      });
      return;
    }

    const payload = {
      customer_name: customerName.trim(),
      customer_email: customerEmail.trim(),
      customer_phone: customerPhone.trim(),
      youtube_channel: optionalText(youtubeChannel),
      package_id: packageId,
      template_id: packageId === TEMPLATE_PACKAGE_ID ? selectedTemplate?.id ?? null : null,
      template_slug: packageId === TEMPLATE_PACKAGE_ID ? selectedTemplate?.slug ?? null : null,
      currency,
      quantity: clampQuantity(quantity),
      video_title: videoTitle.trim(),
      overlay_text: overlayText.trim(),
      creative_brief: creativeBrief.trim(),
      style_preferences: selectedStyles,
      color_preferences: optionalText(colorPreferences),
      preferred_deadline: preferredDeadline || null,
      inspiration_links: optionalText(inspirationLinks),
      files: files.map((f) => ({
        name: f.name,
        size: f.size,
        type: f.type || "application/octet-stream",
      })),
    };

    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("submit-order", { body: payload });

      if (error || !data?.ok) {
        const message = await extractFunctionErrorMessage(error, data);
        if (import.meta.env.DEV) {
          console.error("submit-order failed", { message, error, data, payload });
        }
        throw new Error(message);
      }

      const refCode = data?.order?.reference_code || "";
      const uploadTargets = Array.isArray(data.uploads) ? data.uploads : [];
      const failedUploads = [];

      for (let i = 0; i < files.length; i += 1) {
        const fileObj = files[i];
        const target = uploadTargets[i];

        if (!target?.path || !target?.token) {
          failedUploads.push(fileObj.name);
          continue;
        }

        const { error: upErr } = await supabase.storage
          .from("order-references")
          .uploadToSignedUrl(target.path, target.token, fileObj);

        if (upErr) failedUploads.push(fileObj.name);
      }

      if (failedUploads.length > 0) {
        setResultBox({
          type: "warn",
          refCode,
          text: `Your order ${refCode} was received, but these files did not upload: ${failedUploads.join(
            ", "
          )}. Please email them to ${SITE_CONFIG.social.email} with your reference code.`,
        });
      } else {
        setResultBox({
          type: "ok",
          refCode,
          text: `Order received! Your reference code is ${refCode}. We will review your brief and follow up via email.`,
        });
      }

      setCustomerName("");
      setCustomerEmail("");
      setCustomerPhone("");
      setYoutubeChannel("");
      setVideoTitle("");
      setOverlayText("");
      setColorPreferences("");
      setPreferredDeadline("");
      setInspirationLinks("");
      setCreativeBrief("");
      setSelectedStyles([]);
      setFiles([]);
      setFileError("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      const detail = err?.message || "";
      setResultBox({
        type: "err",
        text: detail.startsWith("Missing required fields")
          ? `Some details did not reach our server (${detail.replace("Missing required fields: ", "")}). Please check the form and try again.`
          : `We could not place your order: ${detail || "something went wrong"}. Please try again, or email ${SITE_CONFIG.social.email}.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const packageOptionLabel = (opt) =>
    opt.id === TEMPLATE_PACKAGE_ID && templatePrice ? `${opt.label} (${templatePrice})` : opt.label;

  return (
    <section id="order" className="py-24 bg-[#0d0b0a] scroll-margin-nav">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-extrabold tracking-widest text-ncs-orange uppercase mb-3">
            START A PROJECT
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white font-heading tracking-tight">
            Order Your Thumbnail
          </h2>
          <p className="text-ncs-body mt-4 text-base">
            Share your video topic, channel details, and creative brief. No payment is charged until
            your brief is reviewed.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-[#141210] border border-white/10 rounded-[22px] p-6 sm:p-10 space-y-6 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.9)]"
        >
          {packageId === TEMPLATE_PACKAGE_ID && selectedTemplate && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-4 py-3 rounded-xl bg-ncs-orange/10 border border-ncs-orange/40 text-xs sm:text-sm text-white">
              <div>
                <span className="font-extrabold uppercase tracking-wider text-ncs-orange mr-2">
                  Selected Template:
                </span>
                <span className="font-bold">{selectedTemplate.title}</span>
                <span className="text-ncs-body ml-2">({selectedTemplate.category})</span>
              </div>
              <div className="font-extrabold text-ncs-orange shrink-0">
                {templatePrice ? `Template Price: ${templatePrice}` : UNPRICED_TEMPLATE_NOTE}
              </div>
            </div>
          )}

          <p className="text-xs text-ncs-body">
            Fields marked <span className="text-ncs-orange">*</span> are required. Everything else is
            optional.
          </p>

          {/* Contact details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="customer-name">Your Name</FieldLabel>
              <input
                id="customer-name"
                type="text"
                required
                maxLength={100}
                autoComplete="name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Alex Rivera"
                className={fieldClass()}
              />
            </div>

            <div>
              <FieldLabel htmlFor="customer-email">Email Address</FieldLabel>
              <input
                id="customer-email"
                type="email"
                required
                maxLength={254}
                autoComplete="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="alex@channel.com"
                className={fieldClass()}
              />
            </div>

            <div>
              <FieldLabel htmlFor="youtube-channel" optional>
                YouTube Channel Link / Handle
              </FieldLabel>
              <input
                id="youtube-channel"
                type="text"
                maxLength={200}
                value={youtubeChannel}
                onChange={(e) => {
                  setYoutubeChannel(e.target.value);
                  clearError("youtube");
                }}
                placeholder="https://youtube.com/@yourchannel"
                aria-invalid={Boolean(errors.youtube)}
                aria-describedby={errors.youtube ? "youtube-channel-error" : undefined}
                className={fieldClass(Boolean(errors.youtube))}
              />
              <FieldError id="youtube-channel-error" message={errors.youtube} />
            </div>

            <div>
              <FieldLabel htmlFor="customer-phone">WhatsApp / Phone</FieldLabel>
              <input
                id="customer-phone"
                type="tel"
                required
                maxLength={25}
                inputMode="tel"
                autoComplete="tel"
                value={customerPhone}
                onChange={(e) => {
                  setCustomerPhone(e.target.value);
                  clearError("phone");
                }}
                placeholder="+91 98765 43210"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "customer-phone-error" : undefined}
                className={fieldClass(Boolean(errors.phone))}
              />
              <FieldError id="customer-phone-error" message={errors.phone} />
            </div>
          </div>

          {/* Order details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel htmlFor="package-select">Package</FieldLabel>
              <select
                id="package-select"
                required
                value={packageId}
                onChange={(e) => handlePackageChange(e.target.value)}
                aria-describedby="package-hint"
                className={fieldClass()}
              >
                {PACKAGE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {packageOptionLabel(opt)}
                  </option>
                ))}
              </select>
              {packageId === TEMPLATE_PACKAGE_ID && (
                <p id="package-hint" className="mt-1.5 text-xs text-ncs-body">
                  {selectedTemplate
                    ? templatePrice
                      ? `Template price: ${templatePrice}`
                      : UNPRICED_TEMPLATE_NOTE
                    : "Describe your idea below and we will quote it after review."}
                </p>
              )}
            </div>

            <div>
              <FieldLabel htmlFor="currency-select">Preferred Currency</FieldLabel>
              <select
                id="currency-select"
                required
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className={fieldClass()}
              >
                {CURRENCY_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <FieldLabel htmlFor="quantity">Quantity</FieldLabel>
              <input
                id="quantity"
                type="number"
                required
                min="1"
                max={MAX_QUANTITY}
                inputMode="numeric"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                onBlur={() => setQuantity(String(clampQuantity(quantity)))}
                className={fieldClass()}
              />
            </div>
          </div>

          {/* Video details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="video-title">Video Title / Topic</FieldLabel>
              <input
                id="video-title"
                type="text"
                required
                maxLength={150}
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                placeholder="I Survived 100 Days in Hardcore Mode"
                className={fieldClass()}
              />
            </div>

            <div>
              <FieldLabel htmlFor="overlay-text">Thumbnail Text (1–3 Short Words)</FieldLabel>
              <input
                id="overlay-text"
                type="text"
                required
                maxLength={40}
                value={overlayText}
                onChange={(e) => setOverlayText(e.target.value)}
                placeholder="100 DAYS!"
                className={fieldClass()}
              />
            </div>
          </div>

          {/* Visual style (optional) */}
          <div>
            <p className={labelClass}>
              Visual Style Preferences
              <span className={optionalTagClass}>(Optional)</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {STYLE_TAGS.map((tag) => {
                const active = selectedStyles.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleStyle(tag)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
                      active
                        ? "bg-ncs-orange text-white shadow-[0_6px_18px_-4px_rgba(249,115,22,0.55)]"
                        : "bg-[#110e0c] text-ncs-body border border-white/10 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Creative brief (required) */}
          <div>
            <FieldLabel htmlFor="creative-brief">Creative Brief &amp; Key Hook</FieldLabel>
            <textarea
              id="creative-brief"
              rows={4}
              required
              maxLength={MAX_BRIEF_LENGTH}
              value={creativeBrief}
              onChange={(e) => setCreativeBrief(e.target.value)}
              placeholder="Describe the focal subject, mood, curiosity hook, and any specific elements to include..."
              className={fieldClass()}
            />
            <p className="mt-1.5 text-right text-[11px] text-ncs-body/70">
              {creativeBrief.length}/{MAX_BRIEF_LENGTH}
            </p>
          </div>

          {/* Extra details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel htmlFor="color-prefs" optional>
                Color Palette Notes
              </FieldLabel>
              <input
                id="color-prefs"
                type="text"
                maxLength={150}
                value={colorPreferences}
                onChange={(e) => setColorPreferences(e.target.value)}
                placeholder="Orange, dark charcoal, cyan"
                className={fieldClass()}
              />
            </div>

            <div>
              <FieldLabel htmlFor="target-date">Target Date</FieldLabel>
              <input
                id="target-date"
                type="date"
                required
                min={minDate}
                value={preferredDeadline}
                onChange={(e) => {
                  setPreferredDeadline(e.target.value);
                  clearError("targetDate");
                }}
                aria-invalid={Boolean(errors.targetDate)}
                aria-describedby={errors.targetDate ? "target-date-error" : undefined}
                className={fieldClass(Boolean(errors.targetDate))}
              />
              <FieldError id="target-date-error" message={errors.targetDate} />
            </div>

            <div>
              <FieldLabel htmlFor="inspiration-links" optional>
                Inspiration Links
              </FieldLabel>
              <input
                id="inspiration-links"
                type="text"
                maxLength={500}
                value={inspirationLinks}
                onChange={(e) => setInspirationLinks(e.target.value)}
                placeholder="YouTube / drive links"
                className={fieldClass()}
              />
            </div>
          </div>

          {/* Reference files (optional) */}
          <div>
            <FieldLabel htmlFor="reference-files" optional>
              Reference Files (Up to {MAX_FILES}, max 25 MB each)
            </FieldLabel>

            <input
              id="reference-files"
              ref={fileInputRef}
              type="file"
              multiple
              accept={ACCEPTED_FILE_TYPES}
              onChange={handleFileChange}
              className="sr-only"
            />

            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`w-full rounded-xl border border-dashed px-6 py-9 text-center cursor-pointer transition-all duration-200 select-none ${
                isDragging
                  ? "border-ncs-orange bg-ncs-orange/10 shadow-[0_0_28px_-6px_rgba(249,115,22,0.45)]"
                  : "border-[#5a351e] bg-[#16100c] hover:border-ncs-orange/70 hover:bg-[#1a130e]"
              }`}
            >
              <div className="mx-auto mb-2.5 flex h-9 w-9 items-center justify-center rounded-lg text-ncs-body/80">
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              </div>
              <p className="text-xs font-medium text-ncs-body">
                Click to choose or drag &amp; drop files here
              </p>
              <p className="mt-1 text-[11px] text-ncs-body/70">
                JPG, PNG, WEBP, GIF, PDF, PSD, AI, ZIP
              </p>
            </div>

            {files.length > 0 && (
              <>
                <p className="text-xs text-ncs-body mt-3">
                  Selected ({files.length} of {MAX_FILES})
                </p>
                <ul className="mt-2 space-y-2">
                  {files.map((f, i) => (
                    <li
                      key={`${f.name}-${f.size}-${i}`}
                      className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-[#110e0c] border border-white/10 text-xs text-ncs-body"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {filePreviews[i] && (
                          <img
                            src={filePreviews[i]}
                            alt={f.name}
                            className="h-9 w-9 rounded-lg object-cover shrink-0 border border-white/10"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-white">{f.name}</p>
                          <p className="text-[11px] text-ncs-body/70">{formatSize(f.size)}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(i)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider text-ncs-body hover:text-red-300 hover:bg-white/5 transition-colors shrink-0"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {fileError && <p className="mt-2 text-xs text-red-300">{fileError}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 px-6 rounded-xl bg-ncs-orange hover:bg-ncs-orange-hover text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-[0_10px_28px_-4px_rgba(249,115,22,0.6)] hover:shadow-[0_14px_32px_-4px_rgba(249,115,22,0.8)] active:translate-y-0.5 transition-all disabled:opacity-50"
          >
            {submitting ? "Submitting Order..." : "Submit Order Brief →"}
          </button>

          {resultBox && (
            <div
              ref={resultRef}
              role="status"
              className={`p-4 rounded-xl border text-xs sm:text-sm leading-relaxed flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
                RESULT_STYLES[resultBox.type] || RESULT_STYLES.ok
              }`}
            >
              <span>{resultBox.text}</span>
              {resultBox.refCode && (
                <button
                  type="button"
                  onClick={copyReference}
                  className="shrink-0 px-3 py-1.5 rounded-lg bg-black/40 hover:bg-black/60 border border-white/15 text-[11px] font-extrabold uppercase tracking-wider text-white transition-colors"
                >
                  {copied ? "Copied ✓" : `Copy ${resultBox.refCode}`}
                </button>
              )}
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
