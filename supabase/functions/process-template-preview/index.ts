import { createClient } from "npm:@supabase/supabase-js@2";


const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type"
};

function jsonResponse(payload: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function buildWatermarkedSvg(base64DataUri: string | null): Uint8Array {
  const imageLayer = base64DataUri
    ? `<image href="${base64DataUri}" x="0" y="0" width="1280" height="720" preserveAspectRatio="xMidYMid slice" />`
    : `<rect width="1280" height="720" fill="#17171B" />`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
    ${imageLayer}
    <g transform="rotate(-24 640 360)" opacity="0.28">
      <text x="160" y="160" fill="#FFFFFF" font-family="sans-serif" font-weight="900" font-size="44" letter-spacing="6">NCS CLICKSTORM PREVIEW</text>
      <text x="520" y="340" fill="#FF6A1A" font-family="sans-serif" font-weight="900" font-size="48" letter-spacing="6">NCS CLICKSTORM PREVIEW</text>
      <text x="180" y="520" fill="#FFFFFF" font-family="sans-serif" font-weight="900" font-size="44" letter-spacing="6">NCS CLICKSTORM PREVIEW</text>
      <text x="540" y="700" fill="#FF6A1A" font-family="sans-serif" font-weight="900" font-size="44" letter-spacing="6">NCS CLICKSTORM PREVIEW</text>
    </g>
    <rect x="960" y="656" width="296" height="40" rx="8" fill="#0B0B0D" fill-opacity="0.78" />
    <text x="1108" y="682" dominant-baseline="middle" text-anchor="middle" fill="#FF6A1A" font-family="sans-serif" font-weight="800" font-size="14" letter-spacing="2">NCS CLICKSTORM · PREVIEW</text>
  </svg>`;

  return new TextEncoder().encode(svg);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";

    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return jsonResponse({ error: "Missing authorization token." }, 401);
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } }
    });
    const { data: authData, error: authErr } = await userClient.auth.getUser();
    if (authErr || !authData?.user) {
      return jsonResponse({ error: "Unauthorized." }, 401);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: profile } = await adminClient
      .from("profiles")
      .select("role")
      .eq("id", authData.user.id)
      .single();

    if (profile?.role !== "admin") {
      return jsonResponse({ error: "Admin access required." }, 403);
    }

    const body = await req.json();
    const rawPreviewPath = String(body.preview_path ?? "").trim().replace(/^\/+/, "");
    if (!rawPreviewPath) {
      return jsonResponse({ error: "preview_path is required." }, 400);
    }

    let dataUri: string | null = null;
    const { data: downloaded, error: dlErr } = await adminClient.storage
      .from("template-previews")
      .download(rawPreviewPath);

    if (!dlErr && downloaded && downloaded.size > 0 && downloaded.size < 8 * 1024 * 1024) {
      const buf = new Uint8Array(await downloaded.arrayBuffer());
      const mime = downloaded.type || "image/jpeg";
      dataUri = `data:${mime};base64,${bytesToBase64(buf)}`;
    }

    const watermarkedSvg = buildWatermarkedSvg(dataUri);
    const outPath = rawPreviewPath.replace(/\.(png|jpg|jpeg|webp)$/i, "") + "-watermarked.svg";

    const { error: uploadErr } = await adminClient.storage
      .from("template-previews")
      .upload(outPath, watermarkedSvg, {
        contentType: "image/svg+xml",
        upsert: true
      });

    if (uploadErr) {
      return jsonResponse({ error: uploadErr.message }, 500);
    }

    const { data: pub } = adminClient.storage.from("template-previews").getPublicUrl(outPath);

    return jsonResponse({
      ok: true,
      watermarked_path: outPath,
      public_url: pub.publicUrl
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected error";
    return jsonResponse({ error: message }, 500);
  }
});
declare namespace Deno {
  export const env: {
    get(key: string): string | undefined;
  };
  export function serve(
    handler: (req: Request) => Response | Promise<Response>
  ): void;
}
