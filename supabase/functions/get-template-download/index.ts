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
      return jsonResponse({ error: "Please sign in to download your template." }, 401);
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } }
    });
    const { data: authData, error: authErr } = await userClient.auth.getUser();
    if (authErr || !authData?.user) {
      return jsonResponse({ error: "Invalid or expired session." }, 401);
    }

    const body = await req.json();
    const templateId = String(body.template_id ?? "").trim();
    if (!templateId) {
      return jsonResponse({ error: "template_id is required." }, 400);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const { data: purchase, error: purchaseErr } = await adminClient
      .from("template_purchases")
      .select("id, payment_status")
      .eq("template_id", templateId)
      .eq("buyer_id", authData.user.id)
      .eq("payment_status", "paid")
      .maybeSingle();

    if (purchaseErr || !purchase) {
      return jsonResponse({ error: "No completed purchase found for this template." }, 403);
    }

    const { data: tmpl, error: tmplErr } = await adminClient
      .from("templates")
      .select("original_path, original_filename, title")
      .eq("id", templateId)
      .single();

    if (tmplErr || !tmpl?.original_path) {
      return jsonResponse({ error: "Template master file not found." }, 404);
    }

    const { data: signed, error: signErr } = await adminClient.storage
      .from("template-originals")
      .createSignedUrl(tmpl.original_path, 120, {
        download: tmpl.original_filename || `${tmpl.title}-master`
      });

    if (signErr || !signed?.signedUrl) {
      return jsonResponse({ error: signErr?.message || "Could not create download link." }, 500);
    }

    return jsonResponse({
      ok: true,
      download_url: signed.signedUrl,
      filename: tmpl.original_filename || tmpl.title,
      expires_in_seconds: 120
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
