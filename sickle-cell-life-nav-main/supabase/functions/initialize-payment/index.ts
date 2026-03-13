import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const FLUTTERWAVE_SECRET_KEY = Deno.env.get("FLUTTERWAVE_SECRET_KEY");
    if (!FLUTTERWAVE_SECRET_KEY) {
      throw new Error("FLUTTERWAVE_SECRET_KEY is not configured");
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { commission_ids, redirect_url } = await req.json();

    if (!commission_ids || !Array.isArray(commission_ids) || commission_ids.length === 0) {
      return new Response(JSON.stringify({ error: "commission_ids required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Verify the user owns the hospital for these commissions
    const { data: hospital } = await supabase
      .from("hospitals")
      .select("id, name, contact_email")
      .eq("submitted_by", user.id)
      .maybeSingle();

    if (!hospital) {
      return new Response(JSON.stringify({ error: "No hospital found for user" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch the pending commissions
    const { data: commissions, error: commError } = await supabase
      .from("hospital_commissions")
      .select("id, commission_amount, currency")
      .eq("hospital_id", hospital.id)
      .eq("status", "pending")
      .in("id", commission_ids);

    if (commError || !commissions || commissions.length === 0) {
      return new Response(JSON.stringify({ error: "No pending commissions found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const totalAmount = commissions.reduce((sum, c) => sum + c.commission_amount, 0);
    const txRef = `SCLT-COMM-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

    // Initialize Flutterwave payment
    const flwResponse = await fetch("https://api.flutterwave.com/v3/payments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${FLUTTERWAVE_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tx_ref: txRef,
        amount: totalAmount,
        currency: "UGX",
        redirect_url: redirect_url || `${Deno.env.get("SUPABASE_URL")?.replace('.supabase.co', '.lovable.app') || "https://id-preview--1a165837-7bfc-47d8-960f-026e541b00dc.lovable.app"}/payment/verify`,
        meta: {
          hospital_id: hospital.id,
          commission_ids: commission_ids,
          payment_type: "hospital_commission",
        },
        customer: {
          email: hospital.contact_email || user.email || "hospital@sicklecelltool.com",
          name: hospital.name,
        },
        customizations: {
          title: "Sickle Cell Tool - Commission Payment",
          description: `Commission payment for ${commissions.length} referral(s)`,
        },
        payment_options: "card, mobilemoneyuganda",
      }),
    });

    const flwData = await flwResponse.json();

    if (flwData.status !== "success") {
      console.error("Flutterwave error:", JSON.stringify(flwData));
      throw new Error(`Flutterwave payment init failed: ${flwData.message || "Unknown error"}`);
    }

    return new Response(
      JSON.stringify({
        payment_link: flwData.data.link,
        tx_ref: txRef,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Payment initialization error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
