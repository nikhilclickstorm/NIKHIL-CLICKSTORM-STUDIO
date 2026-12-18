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

const PACKAGE_PRICING = {
  standard: { usd: 30, inr: 2500, quantity: 1 },
  pro: { usd: 135, inr: 11000, quantity: 5 },
  monthly: { usd: 375, inr: 31000, quantity: 15 },
};

const SERVICE_OPTIONS = [
  {
    id: "service-single",
    title: "Single YouTube Thumbnail",
    code: "01 / SINGLE",
    basePackageId: "standard",
    quantity: 1,
    turnaroundHours: 48,
    turnaroundLabel: "48 Hours",
  },
  {
    id: "service-gaming",
    title: "Gaming Thumbnail Design",
    code: "02 / GAMING",
    basePackageId: "standard",
    quantity: 1,
    turnaroundHours: 48,
    turnaroundLabel: "48 Hours",
  },
  {
    id: "service-business",
    title: "Business & Finance",
    code: "03 / BUSINESS",
    basePackageId: "standard",
    quantity: 1,
    turnaroundHours: 48,
    turnaroundLabel: "48 Hours",
  },
  {
    id: "service-vlog",
    title: "Vlog Thumbnail Design",
    code: "04 / VLOGS",
    basePackageId: "standard",
    quantity: 1,
    turnaroundHours: 48,
    turnaroundLabel: "48 Hours",
  },
  {
    id: "service-bulk",
    title: "Bulk Thumbnail Packages",
    code: "05 / BUNDLE",
    basePackageId: "pro",
    quantity: 5,
    turnaroundHours: 120,
    turnaroundLabel: "Priority Delivery (5 Days)",
  },
  {
    id: "service-partner",
    title: "Monthly Creator Partner",
    code: "06 / PARTNER",
    basePackageId: "monthly",
    quantity: 15,
    turnaroundHours: 720,
    turnaroundLabel: "30-Day Monthly Cycle",
  },
];

// "Custom Quote" is no longer offered. Old "custom" values map to the template option.
const PACKAGE_OPTIONS = [
  { id: "standard", label: "Standard ($30 · ₹2,500)" },
  { id: "pro", label: "Pro Bundle - 5 ($135 · ₹11,000)" },
  { id: "monthly", label: "Monthly Partner - 15 ($375 · ₹31,000)" },
  ...SERVICE_OPTIONS.map((svc) => ({
    id: svc.id,
    label: `Service: ${svc.title} (${formatPrice(
      PACKAGE_PRICING[svc.basePackageId].usd,
      PACKAGE_PRICING[svc.basePackageId].inr
    )})`,
  })),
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
const SERVICE_BRIEF_PREFIX = "Order for Service:";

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

function findServiceOption(serviceOrId) {
  if (!serviceOrId) return null;
  if (typeof serviceOrId === "object") {
    return (
      SERVICE_OPTIONS.find(
        (s) =>
          s.id === serviceOrId.id ||
          s.code === serviceOrId.code ||
          s.title === serviceOrId.title ||
          s.title === serviceOrId.orderLabel
      ) || {
        id: serviceOrId.id || `service-${serviceOrId.code || serviceOrId.title}`,
        title: serviceOrId.title || serviceOrId.orderLabel || "Design Service",
        code: serviceOrId.code || "",
        basePackageId: "standard",
        quantity: 1,
        turnaroundHours: serviceOrId.turnaroundHours ?? null,
        turnaroundLabel: serviceOrId.turnaroundLabel ?? "",
        bullets: serviceOrId.bullets,
      }
    );
  }
  return SERVICE_OPTIONS.find((s) => s.id === serviceOrId) || null;
}

function normalizePackageId(id) {
  const mapped = LEGACY_PACKAGE_IDS[id] ?? id;
  return PACKAGE_OPTIONS.some((opt) => opt.id === mapped) ? mapped : "standard";
}

function resolveBackendPackageId(id) {
  const svc = findServiceOption(id);
  if (svc?.basePackageId) return svc.basePackageId;
  return id === TEMPLATE_PACKAGE_ID ? TEMPLATE_PACKAGE_ID : normalizePackageId(id);
}

function defaultQuantityFor(id) {
  if (id === TEMPLATE_PACKAGE_ID) return "1";
  const svc = findServiceOption(id);
  if (svc?.quantity) return String(svc.quantity);
  const pkg = SITE_CONFIG.packages.find((p) => p.id === id);
  return String(pkg?.quantity || 1);
}

// Shows a price only when the template has both USD and INR prices. Never invents one.
function getTemplatePriceLabel(tmpl) {
  if (!tmpl || tmpl.priceUsd === undefined || tmpl.priceInr === undefined) return "";
  return formatPrice(tmpl.priceUsd, tmpl.priceInr);
}

function computeEstimatedAmounts(packageId, selectedTemplate, activeService, quantity) {
  const qty = Math.min(MAX_QUANTITY, Math.max(1, Number.parseInt(quantity, 10) || 1));

  if (packageId === TEMPLATE_PACKAGE_ID) {
    if (
      selectedTemplate &&
      typeof selectedTemplate.priceUsd === "number" &&
      typeof selectedTemplate.priceInr === "number"
    ) {
      return {
        usd: selectedTemplate.priceUsd * qty,
        inr: selectedTemplate.priceInr * qty,
        isQuoted: true,
      };
    }
    return { usd: null, inr: null, isQuoted: false };
  }

  const svc = findServiceOption(packageId) || activeService;
  const baseId = svc?.basePackageId || packageId;
  const tier = PACKAGE_PRICING[baseId];
  if (!tier) return { usd: null, inr: null, isQuoted: false };

  const baseQty = tier.quantity || 1;
  const usd = qty === baseQty ? tier.usd : (tier.usd / baseQty) * qty;
  const inr = qty === baseQty ? tier.inr : (tier.inr / baseQty) * qty;
  return { usd, inr, isQuoted: true };
}

function formatNumberValue(amount, currency) {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return "";
  if (currency === "INR") {
    return String(Math.round(amount));
  }
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
}

function templateSummary(tmpl) {
  const price = getTemplatePriceLabel(tmpl);
  return `Order for Template: "${tmpl.title}" (${tmpl.category}${price ? ` · ${price}` : ""}).`;
}

function serviceSummary(service) {
  const title = service.title || service.orderLabel || "Design Service";
  const turnaround = getServiceTurnaroundLabel(service);
  return `${SERVICE_BRIEF_PREFIX} "${title}"${turnaround ? ` (Turnaround: ${turnaround})` : ""}.`;
}

function isAutoFilledBrief(text) {
  return (
    TEMPLATE_BRIEF_PREFIXES.some((prefix) => text.startsWith(prefix)) ||
    text.startsWith(SERVICE_BRIEF_PREFIX)
  );
}

function getServiceTurnaroundHours(service) {
  if (!service) return null;
  if (typeof service.turnaroundHours === "number" && service.turnaroundHours > 0) {
    return service.turnaroundHours;
  }
  if (Array.isArray(service.bullets)) {
    for (const bullet of service.bullets) {
      const match = String(bullet).match(/turnaround:\s*(\d+)\s*hours?/i);
      if (match) return Number.parseInt(match[1], 10);
    }
  }
  return null;
}

function getServiceTurnaroundLabel(service) {
  if (!service) return "";
  if (service.turnaroundLabel) return service.turnaroundLabel;
  const hours = getServiceTurnaroundHours(service);
  return hours ? `${hours} Hours` : "";
}

function formatCurrencyAmount(amount, currency) {
  if (currency === "INR") {
    return `₹${Math.round(amount).toLocaleString("en-IN")}`;
  }
  return `$${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;
}

// Local calendar date as YYYY-MM-DD (avoids the UTC shift from toISOString)
const localDateISOAfterHours = (hoursToAdd = 0) => {
  const d = new Date();
  if (hoursToAdd > 0) {
    d.setTime(d.getTime() + hoursToAdd * 60 * 60 * 1000);
  }
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

const todayLocalISO = () => localDateISOAfterHours(0);

const clampQuantity = (value) =>
  Math.min(MAX_QUANTITY, Math.max(1, Number.parseInt(value, 10) || 1));

const isValidPhone = (value) => {
  const digits = value.replace(/\D/g, "");
  return /^[+\d\s()-]+$/.test(value) && digits.length >= 7 && digits.length <= 15;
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
 * - selectedService: service chosen with "Order This" in Services (optional)
 * - requestId: optional value the parent changes on every button click,
 *   so repeating the same click still re-applies the selection
 */
export default function OrderForm({
  selectedPackageId,
  selectedTemplate,
  selectedService,
  requestId,
}) {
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
  const [preferredDeadline, setPreferredDeadline] = useState(() => {
    const hours = getServiceTurnaroundHours(selectedService);
    return hours ? localDateISOAfterHours(hours) : "";
  });
  const [inspirationLinks, setInspirationLinks] = useState("");
  const [creativeBrief, setCreativeBrief] = useState("");
  const [selectedStyles, setSelectedStyles] = useState([]);
  const [files, setFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState("");
  const [errors, setErrors] = useState({});
  const [activeService, setActiveService] = useState(() => findServiceOption(selectedService));

  const [submitting, setSubmitting] = useState(false);
  const [resultBox, setResultBox] = useState(null);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef(null);
  const resultRef = useRef(null);

  const templateKey = selectedTemplate
    ? selectedTemplate.id ?? selectedTemplate.title ?? "template"
    : null;
  const serviceKey = selectedService
    ? selectedService.code ?? selectedService.title ?? "service"
    : null;
  const templatePrice = getTemplatePriceLabel(selectedTemplate);
  const activeServiceTurnaround = getServiceTurnaroundLabel(activeService);

  // Remembers the last values seen, so the effect can tell what changed.
  const lastSeen = useRef({});

  // Keeps the package, service, and deadline in sync with pricing, services, and template buttons.
  useEffect(() => {
    const prev = lastSeen.current;
    const templateChanged = templateKey !== prev.templateKey;
    const serviceChanged = serviceKey !== prev.serviceKey;
    const packageChanged = selectedPackageId !== prev.packageId;
    const requestChanged = requestId !== prev.requestId;
    lastSeen.current = { templateKey, serviceKey, packageId: selectedPackageId, requestId };

    if (!templateChanged && !serviceChanged && !packageChanged && !requestChanged) return;

    // A template click wins over any package value sent in the same update.
    if (templateKey && (templateChanged || requestChanged)) {
      setActiveService(null);
      setPackageId(TEMPLATE_PACKAGE_ID);
      setQuantity("1");
      const summary = templateSummary(selectedTemplate);
      setCreativeBrief((prevBrief) =>
        !prevBrief || isAutoFilledBrief(prevBrief) ? summary : prevBrief
      );
      return;
    }

    // A service click sets the service banner, dropdown option, brief, and turnaround date.
    if (serviceKey && (serviceChanged || requestChanged)) {
      const svc = findServiceOption(selectedService);
      setActiveService(svc);
      const nextPkgId = svc?.id ? normalizePackageId(svc.id) : normalizePackageId(selectedPackageId);
      setPackageId(nextPkgId);
      setQuantity(defaultQuantityFor(nextPkgId));

      const hours = getServiceTurnaroundHours(svc);
      if (hours) {
        setPreferredDeadline(localDateISOAfterHours(hours));
        setErrors((prevErrors) =>
          prevErrors.targetDate ? { ...prevErrors, targetDate: "" } : prevErrors
        );
      }
      const summary = serviceSummary(svc);
      setCreativeBrief((prevBrief) =>
        !prevBrief || isAutoFilledBrief(prevBrief) ? summary : prevBrief
      );
      return;
    }

    if (selectedPackageId && (packageChanged || requestChanged)) {
      const svc = findServiceOption(selectedPackageId);
      setActiveService(svc);
      const id = normalizePackageId(selectedPackageId);
      setPackageId(id);
      setQuantity(defaultQuantityFor(id));
      if (id !== TEMPLATE_PACKAGE_ID) {
        setCreativeBrief((prevBrief) => (isAutoFilledBrief(prevBrief) ? "" : prevBrief));
      }
    }
  }, [templateKey, selectedTemplate, serviceKey, selectedService, selectedPackageId, requestId]);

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
    const svc = findServiceOption(id);
    setActiveService(svc);
    setPackageId(id);
    setQuantity(defaultQuantityFor(id));

    if (svc) {
      const hours = getServiceTurnaroundHours(svc);
      if (hours) {
        setPreferredDeadline(localDateISOAfterHours(hours));
        setErrors((prevErrors) =>
          prevErrors.targetDate ? { ...prevErrors, targetDate: "" } : prevErrors
        );
      }
      setCreativeBrief((prev) => (!prev || isAutoFilledBrief(prev) ? serviceSummary(svc) : prev));
    } else if (id !== TEMPLATE_PACKAGE_ID) {
      setCreativeBrief((prev) => (isAutoFilledBrief(prev) ? "" : prev));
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

    const backendPackageId = resolveBackendPackageId(packageId);
    const computedAmounts = computeEstimatedAmounts(
      packageId,
      selectedTemplate,
      activeService,
      quantity
    );
    const payload = {
      customer_name: customerName.trim(),
      customer_email: customerEmail.trim(),
      customer_phone: customerPhone.trim(),
      youtube_channel: optionalText(youtubeChannel),
      package_id: backendPackageId,
      template_id: backendPackageId === TEMPLATE_PACKAGE_ID ? selectedTemplate?.id ?? null : null,
      template_slug: backendPackageId === TEMPLATE_PACKAGE_ID ? selectedTemplate?.slug ?? null : null,
      currency,
      estimated_amount_usd: computedAmounts.usd,
      estimated_amount_inr: computedAmounts.inr,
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
      setActiveService(null);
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

  const currentQty = clampQuantity(quantity);
  const estimatedAmounts = computeEstimatedAmounts(
    packageId,
    selectedTemplate,
    activeService,
    currentQty
  );
  const usdFieldValue = formatNumberValue(estimatedAmounts.usd, "USD");
  const inrFieldValue = formatNumberValue(estimatedAmounts.inr, "INR");

  const pricingHint = (() => {
    if (packageId === TEMPLATE_PACKAGE_ID) {
      if (selectedTemplate) {
        return templatePrice
          ? `Template price: ${templatePrice}${currentQty > 1 ? ` · Qty ${currentQty}` : ""}`
          : UNPRICED_TEMPLATE_NOTE;
      }
      return "Price depends on your custom brief & template requirements.";
    }

    const svc = findServiceOption(packageId) || activeService;
    const baseId = svc?.basePackageId || packageId;
    const tier = PACKAGE_PRICING[baseId];
    if (!tier) return "Price confirmed after reviewing your requirements.";

    const labelPrefix = svc ? `${svc.title}` : "Package";
    const totalLabel =
      currency === "INR"
        ? formatCurrencyAmount(estimatedAmounts.inr, "INR")
        : formatCurrencyAmount(estimatedAmounts.usd, "USD");
    return `${labelPrefix} estimate: ${totalLabel} (${currentQty} ${
      currentQty === 1 ? "item" : "items"
    }, final quote based on requirements).`;
  })();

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

          {activeService && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-4 py-3 rounded-xl bg-ncs-orange/10 border border-ncs-orange/40 text-xs sm:text-sm text-white">
              <div>
                <span className="font-extrabold uppercase tracking-wider text-ncs-orange mr-2">
                  Selected Service:
                </span>
                <span className="font-bold">{activeService.title}</span>
                {activeService.code && (
                  <span className="text-ncs-body ml-2">({activeService.code})</span>
                )}
              </div>
              {activeServiceTurnaround && (
                <div className="font-extrabold text-ncs-orange shrink-0">
                  Turnaround: {activeServiceTurnaround}
                </div>
              )}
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
              <p id="package-hint" className="mt-1.5 text-xs text-ncs-body">
                {pricingHint}
              </p>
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

          {/* Auto-filled USD & INR estimate */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="estimated-usd" className={labelClass}>
                Estimated USD ($)
                <span className={optionalTagClass}>(Auto-filled)</span>
              </label>
              <input
                id="estimated-usd"
                type="text"
                readOnly
                value={usdFieldValue ? `$${usdFieldValue}` : "TBD after review"}
                className={`${fieldClass()} opacity-90 cursor-default`}
              />
            </div>

            <div>
              <label htmlFor="estimated-inr" className={labelClass}>
                Estimated INR (₹)
                <span className={optionalTagClass}>(Auto-filled)</span>
              </label>
              <input
                id="estimated-inr"
                type="text"
                readOnly
                value={inrFieldValue ? `₹${Number(inrFieldValue).toLocaleString("en-IN")}` : "TBD after review"}
                className={`${fieldClass()} opacity-90 cursor-default`}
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
                      <div className="flex items-center gap-2.5 min-w-0">
                        {filePreviews[i] ? (
                          <img
                            src={filePreviews[i]}
                            alt=""
                            className="h-8 w-8 rounded-lg object-cover shrink-0 border border-white/10"
                          />
                        ) : (
                          <span className="h-8 w-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-bold uppercase text-ncs-orange shrink-0">
                            {f.name.split(".").pop()}
                          </span>
                        )}
                        <span className="truncate text-white font-medium">{f.name}</span>
                        <span className="text-ncs-body/70 shrink-0">({formatSize(f.size)})</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(i)}
                        className="text-xs font-semibold text-red-300 hover:text-red-200 shrink-0"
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

          {resultBox && (
            <div
              ref={resultRef}
              role="status"
              className={`rounded-xl border px-4 py-3.5 text-xs sm:text-sm ${
                RESULT_STYLES[resultBox.type] || RESULT_STYLES.ok
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <p>{resultBox.text}</p>
                {resultBox.refCode && (
                  <button
                    type="button"
                    onClick={copyReference}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold shrink-0 transition-colors"
                  >
                    {copied ? "Copied!" : "Copy Ref"}
                  </button>
                )}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-xl bg-ncs-orange hover:bg-ncs-orange/90 disabled:opacity-60 disabled:cursor-not-allowed text-white font-extrabold text-sm uppercase tracking-wider shadow-[0_14px_34px_-10px_rgba(249,115,22,0.75)] transition-all duration-200"
          >
            {submitting ? "Submitting Order..." : "Submit Thumbnail Order"}
          </button>
        </form>
      </div>
    </section>
  );
}
