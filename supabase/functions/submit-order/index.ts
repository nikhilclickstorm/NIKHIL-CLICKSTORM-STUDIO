import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const BUCKET = "order-references";
const MAX_FILES = 8;
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const EMAIL_TIMEOUT_MS = 8_000;

const ALLOWED_PACKAGES = new Set(["standard", "pro", "monthly", "custom", "template"]);
const ALLOWED_CURRENCIES = new Set(["USD", "INR"]);
const ALLOWED_ASPECT_RATIOS = new Set(["16:9", "4:3", "1:1", "9:16"]);
const ALLOWED_STYLES = new Set([
  "High Contrast",
  "Bold Typography",
  "Reaction / Face Focus",
  "Glow / Rim Light",
  "Split Comparison",
  "Clean Minimal",
]);
const ALLOWED_EXTENSIONS = new Set([
  "jpg",
  "jpeg",
  "png",
  "webp",
  "gif",
  "pdf",
  "zip",
  "psd",
  "ai",
  "mp4",
  "mov",
  "webm",
]);

const REQUIRED_FIELDS = [
  "customer_name",
  "customer_email",
  "customer_phone",
  "package_id",
  "currency",
  "video_title",
  "overlay_text",
  "creative_brief",
  "preferred_deadline",
] as const;

const MAX_LENGTH: Record<string, number> = {
  customer_name: 100,
  customer_email: 254,
  customer_phone: 25,
  youtube_channel: 200,
  video_title: 150,
  overlay_text: 40,
  creative_brief: 1500,
  color_preferences: 150,
  inspiration_links: 500,
  aspect_ratio: 10,
  resolution: 20,
  template_id: 100,
  template_slug: 120,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d\s()-]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const YOUTUBE_URL_RE = /^(https?:\/\/)?(www\.|m\.)?(youtube\.com|youtu\.be)\/\S+$/i;
const YOUTUBE_HANDLE_RE = /^@[A-Za-z0-9._-]{3,}$/;

function jsonResponse(payload: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function cleanText(value: unknown): string {
  if (value === undefined || value === null) return "";
  return String(value).trim();
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isValidPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  return PHONE_RE.test(value) && digits.length >= 7 && digits.length <= 15;
}

function isRealDate(value: string) {
  if (!DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

function earliestAllowedDate() {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

function fileExtension(name: string) {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
}

function isAllowedFile(name: string, mime: string) {
  if (ALLOWED_EXTENSIONS.has(fileExtension(name))) return true;
  return mime.startsWith("image/") || mime.startsWith("video/");
}

function sanitizeFileName(name: string, index: number) {
  const cleaned = name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
  return cleaned || `ref-${index + 1}`;
}

function makeReferenceCode() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomPart = crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase();
  return `NCS-${datePart}-${randomPart}`;
}

async function sendAdminOrderEmail(details: {
  referenceCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  youtubeChannel: string;
  packageId: string;
  templateSlug: string;
  currency: string;
  quantity: number;
  videoTitle: string;
  overlayText: string;
  creativeBrief: string;
  stylePreferences: string[];
  colorPreferences: string;
  aspectRatio: string;
  resolution: string;
  preferredDeadline: string;
  inspirationLinks: string;
  fileCount: number;
}) {
  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  const adminEmail = Deno.env.get("ADMIN_EMAIL");
  const fromEmail = Deno.env.get("FROM_EMAIL") || "NCS Clickstorm Studio <onboarding@resend.dev>";

  if (!resendApiKey || !adminEmail) {
    console.warn("Skipping admin email: RESEND_API_KEY or ADMIN_EMAIL is not configured.");
    return;
  }

  const stylesText =
    details.stylePreferences.length > 0 ? details.stylePreferences.join(", ") : "None selected";

  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.5;color:#111827;max-width:640px;">
      <h2 style="margin:0 0 12px;">New Thumbnail Order: ${escapeHtml(details.referenceCode)}</h2>
      <p><strong>Customer:</strong> ${escapeHtml(details.customerName)} (${escapeHtml(details.customerEmail)})</p>
      <p><strong>Phone / WhatsApp:</strong> ${escapeHtml(details.customerPhone)}</p>
      <p><strong>YouTube Channel:</strong> ${escapeHtml(details.youtubeChannel || "Not provided")}</p>
      <p><strong>Package &amp; Qty:</strong> ${escapeHtml(details.packageId)} &times; ${escapeHtml(details.quantity)} (${escapeHtml(details.currency)})</p>
      ${details.templateSlug ? `<p><strong>Template Slug:</strong> ${escapeHtml(details.templateSlug)}</p>` : ""}
      <p><strong>Video Title:</strong> ${escapeHtml(details.videoTitle)}</p>
      <p><strong>Overlay Text:</strong> ${escapeHtml(details.overlayText)}</p>
      <p><strong>Aspect Ratio / Resolution:</strong> ${escapeHtml(details.aspectRatio)} (${escapeHtml(details.resolution)})</p>
      <p><strong>Visual Styles:</strong> ${escapeHtml(stylesText)}</p>
      <p><strong>Target Date:</strong> ${escapeHtml(details.preferredDeadline)}</p>
      <p><strong>Color Notes:</strong> ${escapeHtml(details.colorPreferences || "Not set")}</p>
      <p><strong>Inspiration Links:</strong> ${escapeHtml(details.inspirationLinks || "Not set")}</p>
      <p><strong>Reference Files:</strong> ${escapeHtml(details.fileCount)}</p>
      <p><strong>Creative Brief:</strong></p>
      <div style="padding:12px;background:#f3f4f6;border-radius:8px;white-space:pre-wrap;">${escapeHtml(details.creativeBrief)}</div>
    </div>
  `;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [adminEmail],
      reply_to: details.customerEmail,
      subject: `New Order ${details.referenceCode} — ${details.videoTitle}`,
      html,
    }),
    signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Resend email send failed:", response.status, errorText);
  }
}

async function sendCustomerReviewLinkEmail(details: {
  referenceCode: string;
  customerName: string;
  customerEmail: string;
  videoTitle: string;
  reviewUrl: string | null;
}) {
  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  const fromEmail = Deno.env.get("FROM_EMAIL") || "NCS Clickstorm Studio <onboarding@resend.dev>";

  if (!resendApiKey || !details.reviewUrl) {
    return;
  }

  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.5;color:#111827;max-width:600px;">
      <h2 style="margin:0 0 12px;">Order Confirmed: ${escapeHtml(details.referenceCode)}</h2>
      <p>Hi ${escapeHtml(details.customerName)},</p>
      <p>We received your order for <strong>${escapeHtml(details.videoTitle)}</strong>. Once your thumbnail is delivered and you're ready to share feedback, use your private verified buyer review link below:</p>
      <p style="margin:20px 0;">
        <a href="${escapeHtml(details.reviewUrl)}" style="display:inline-block;padding:10px 18px;background:#ff5a1f;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:bold;">
          Leave a Verified Review
        </a>
      </p>
      <p style="font-size:12px;color:#6b7280;">This single-use link is tied to order ${escapeHtml(details.referenceCode)}.</p>
    </div>
  `;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [details.customerEmail],
      subject: `Your Verified Review Link · Order ${details.referenceCode}`,
      html,
    }),
    signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Resend customer review email failed:", response.status, errorText);
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ ok: false, error: "Method not allowed" }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";

    if (!supabaseUrl || !serviceRoleKey || !anonKey) {
      console.error("Missing Supabase environment variables");
      return jsonResponse({ ok: false, error: "Server configuration is incomplete." }, 500);
    }

    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ ok: false, error: "Request body must be valid JSON." }, 400);
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonResponse({ ok: false, error: "Request body must be an object." }, 400);
    }

    const rawAspect = cleanText(body.aspect_ratio);
    const aspectRatio = ALLOWED_ASPECT_RATIOS.has(rawAspect) ? rawAspect : "16:9";
    const resolution = cleanText(body.resolution) || "1280 x 720";

    const fields: Record<string, string> = {
      customer_name: cleanText(body.customer_name),
      customer_email: cleanText(body.customer_email).toLowerCase(),
      customer_phone: cleanText(body.customer_phone),
      youtube_channel: cleanText(body.youtube_channel),
      package_id: cleanText(body.package_id).toLowerCase(),
      template_id: cleanText(body.template_id),
      template_slug: cleanText(body.template_slug),
      currency: cleanText(body.currency).toUpperCase(),
      video_title: cleanText(body.video_title),
      overlay_text: cleanText(body.overlay_text),
      creative_brief: cleanText(body.creative_brief),
      color_preferences: cleanText(body.color_preferences),
      inspiration_links: cleanText(body.inspiration_links),
      preferred_deadline: cleanText(body.preferred_deadline),
      aspect_ratio: aspectRatio,
      resolution,
    };

    // 1) Missing required fields
    const missing: string[] = REQUIRED_FIELDS.filter((field) => !fields[field]);
    const quantity = Number.parseInt(String(body.quantity ?? ""), 10);
    if (Number.isNaN(quantity)) missing.push("quantity");

    if (missing.length > 0) {
      return jsonResponse(
        {
          ok: false,
          error: `Missing required fields: ${missing.join(", ")}`,
          missing,
        },
        400
      );
    }

    // 2) Format and length checks
    const problems: string[] = [];

    if (quantity < 1 || quantity > 100) {
      problems.push("Quantity must be between 1 and 100.");
    }
    if (!ALLOWED_PACKAGES.has(fields.package_id)) {
      problems.push("Invalid package selection.");
    }
    if (!ALLOWED_CURRENCIES.has(fields.currency)) {
      problems.push("Currency must be USD or INR.");
    }
    if (!EMAIL_RE.test(fields.customer_email)) {
      problems.push("Please provide a valid email address.");
    }
    if (!isValidPhone(fields.customer_phone)) {
      problems.push("Please provide a valid phone number with 7 to 15 digits.");
    }
    if (
      fields.youtube_channel &&
      !YOUTUBE_URL_RE.test(fields.youtube_channel) &&
      !YOUTUBE_HANDLE_RE.test(fields.youtube_channel)
    ) {
      problems.push("YouTube channel must be a youtube.com link or an @handle.");
    }
    if (!isRealDate(fields.preferred_deadline)) {
      problems.push("Target date must be a valid date.");
    } else if (fields.preferred_deadline < earliestAllowedDate()) {
      problems.push("Target date cannot be in the past.");
    }

    for (const [key, max] of Object.entries(MAX_LENGTH)) {
      if (fields[key].length > max) {
        problems.push(`${key.replace(/_/g, " ")} is too long (max ${max} characters).`);
      }
    }

    // 3) Style tags
    const stylePreferences: string[] = Array.isArray(body.style_preferences)
      ? body.style_preferences
          .map((s: unknown) => cleanText(s))
          .filter((s: string) => ALLOWED_STYLES.has(s))
      : [];

    // 4) Reference files
    const rawFiles: unknown[] = Array.isArray(body.files) ? body.files : [];
    if (rawFiles.length > MAX_FILES) {
      problems.push(`You can upload up to ${MAX_FILES} files.`);
    }

    const files = rawFiles.slice(0, MAX_FILES).map((item, i) => {
      const f = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
      const original = cleanText(f.name) || `ref-${i + 1}`;
      const size = Number(f.size ?? 0);
      const type = cleanText(f.type) || "application/octet-stream";

      if (!Number.isFinite(size) || size <= 0 || size > MAX_FILE_BYTES) {
        problems.push(`"${original}" must be 25 MB or smaller.`);
      }
      if (!isAllowedFile(original, type)) {
        problems.push(`"${original}" is not a supported file type.`);
      }

      return {
        name: sanitizeFileName(original, i),
        original,
        size,
        type,
      };
    });

    if (problems.length > 0) {
      return jsonResponse({ ok: false, error: problems.join(" ") }, 400);
    }

    // 5) Optional sign-in
    let userId: string | null = null;
    const authHeader = req.headers.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
      try {
        const userClient = createClient(supabaseUrl, anonKey, {
          global: { headers: { Authorization: authHeader } },
        });
        const { data } = await userClient.auth.getUser();
        userId = data?.user?.id ?? null;
      } catch {
        userId = null;
      }
    }

    // 6) Create order and signed upload URLs
    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const referenceCode = makeReferenceCode();

    const uploadTargets: Array<{ name: string; path: string; signedUrl: string; token: string }> = [];
    const referenceRecords: Array<{ name: string; path: string; size: number; type: string }> = [];

    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      const objectPath = `${referenceCode}/${Date.now()}-${i}-${file.name}`;

      const { data: signed, error: signedErr } = await adminClient.storage
        .from(BUCKET)
        .createSignedUploadUrl(objectPath);

      if (signedErr || !signed) {
        console.error("createSignedUploadUrl failed", signedErr);
        return jsonResponse(
          { ok: false, error: `Could not prepare the upload for "${file.original}". Please try again.` },
          500
        );
      }

      uploadTargets.push({
        name: file.name,
        path: objectPath,
        signedUrl: signed.signedUrl,
        token: signed.token,
      });

      referenceRecords.push({
        name: file.name,
        path: objectPath,
        size: file.size,
        type: file.type,
      });
    }

    const { data: insertedOrder, error: insertError } = await adminClient
      .from("orders")
      .insert({
        reference_code: referenceCode,
        user_id: userId,
        customer_name: fields.customer_name,
        customer_email: fields.customer_email,
        customer_phone: fields.customer_phone,
        youtube_channel: fields.youtube_channel || null,
        package_id: fields.package_id,
        currency: fields.currency,
        quantity,
        video_title: fields.video_title,
        creative_brief: fields.creative_brief,
        style_preferences: stylePreferences,
        color_preferences: fields.color_preferences || null,
        overlay_text: fields.overlay_text,
        aspect_ratio: aspectRatio,
        resolution,
        preferred_deadline: fields.preferred_deadline,
        inspiration_links: fields.inspiration_links || null,
        reference_files: referenceRecords,
        status: "pending_review",
      })
      .select("id, reference_code, status, created_at, review_token")
      .single();

    if (insertError) {
      console.error("orders insert failed", insertError);
      return jsonResponse(
        { ok: false, error: "Could not save your order. Please try again." },
        500
      );
    }

    const rawSiteUrl =
      Deno.env.get("SITE_URL") ||
      req.headers.get("origin") ||
      "https://ncsclickstorm.com";
    const baseSiteUrl = rawSiteUrl.replace(/\/+$/, "");
    const reviewUrl = insertedOrder?.review_token
      ? `${baseSiteUrl}/?review_token=${insertedOrder.review_token}#reviews`
      : null;

    // 7) Send studio & customer emails without blocking order creation
    try {
      await Promise.all([
        sendAdminOrderEmail({
          referenceCode,
          customerName: fields.customer_name,
          customerEmail: fields.customer_email,
          customerPhone: fields.customer_phone,
          youtubeChannel: fields.youtube_channel,
          packageId: fields.package_id,
          templateSlug: fields.template_slug,
          currency: fields.currency,
          quantity,
          videoTitle: fields.video_title,
          overlayText: fields.overlay_text,
          creativeBrief: fields.creative_brief,
          stylePreferences,
          colorPreferences: fields.color_preferences,
          aspectRatio,
          resolution,
          preferredDeadline: fields.preferred_deadline,
          inspirationLinks: fields.inspiration_links,
          fileCount: files.length,
        }),
        sendCustomerReviewLinkEmail({
          referenceCode,
          customerName: fields.customer_name,
          customerEmail: fields.customer_email,
          videoTitle: fields.video_title,
          reviewUrl,
        }),
      ]);
    } catch (emailErr) {
      console.error("Email send error:", emailErr);
    }

    return jsonResponse(
      {
        ok: true,
        order: {
          id: insertedOrder.id,
          reference_code: insertedOrder.reference_code,
          status: insertedOrder.status,
          created_at: insertedOrder.created_at,
          review_url: reviewUrl,
        },
        uploads: uploadTargets,
      },
      201
    );
  } catch (err) {
    console.error("submit-order crashed", err);
    return jsonResponse(
      { ok: false, error: "Something went wrong on our side. Please try again." },
      500
    );
  }
});
