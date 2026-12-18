import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { token, client_name, channel_or_brand, rating, review_text } = await req.json();

    if (!token || !client_name?.trim() || !review_text?.trim()) {
      return new Response(JSON.stringify({ error: "Missing required fields." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 1. Verify token matches an existing, unreviewed order
    const { data: order, error: orderErr } = await supabaseAdmin
      .from("orders")
      .select("id, customer_name, review_submitted")
      .eq("review_token", token)
      .single();

    if (orderErr || !order) {
      return new Response(JSON.stringify({ error: "Invalid or expired review link." }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (order.review_submitted) {
      return new Response(JSON.stringify({ error: "A review has already been submitted for this order." }), {
        status: 409,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 2. Save verified review (set is_approved: true if you want instant publishing, or false for manual approval)
    const { error: insertErr } = await supabaseAdmin.from("reviews").insert({
      order_id: order.id,
      client_name: client_name.trim(),
      channel_or_brand: channel_or_brand?.trim() || null,
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      review_text: review_text.trim(),
      is_verified: true,
      is_approved: false,
    });

    if (insertErr) throw insertErr;

    // 3. Mark order token as used
    await supabaseAdmin
      .from("orders")
      .update({ review_submitted: true })
      .eq("id", order.id);

    // 4. Notify your official Gmail via Resend
    const resendKey = Deno.env.get("RESEND_API_KEY");
    const adminEmail = Deno.env.get("ADMIN_EMAIL");
    if (resendKey && adminEmail) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "NCS Clickstorm <onboarding@resend.dev>",
          to: [adminEmail],
          subject: `New Verified Review (${rating}/5) from ${client_name}`,
          html: `<p><strong>Client:</strong> ${client_name} (${channel_or_brand || "No channel"})</p>
                 <p><strong>Rating:</strong> ${"★".repeat(rating)}</p>
                 <p><strong>Review:</strong> ${review_text}</p>
                 <p>Approve it in Supabase Table Editor → <code>reviews</code> by setting <code>is_approved = true</code>.</p>`,
        }),
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message || "Server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
