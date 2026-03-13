import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, verif-hash, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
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

    const body = await req.json();
    const { event, data } = body;

    // Only process successful charges
    if (event !== "charge.completed" || data?.status !== "successful") {
      return new Response(JSON.stringify({ status: "ignored" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Verify the transaction with Flutterwave
    const verifyRes = await fetch(
      `https://api.flutterwave.com/v3/transactions/${data.id}/verify`,
      {
        headers: { Authorization: `Bearer ${FLUTTERWAVE_SECRET_KEY}` },
      }
    );
    const verifyData = await verifyRes.json();

    if (verifyData.status !== "success" || verifyData.data.status !== "successful") {
      console.error("Transaction verification failed:", JSON.stringify(verifyData));
      return new Response(JSON.stringify({ error: "Verification failed" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const meta = verifyData.data.meta;
    if (!meta || meta.payment_type !== "hospital_commission") {
      return new Response(JSON.stringify({ status: "not_commission_payment" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const commissionIds: string[] = typeof meta.commission_ids === "string"
      ? JSON.parse(meta.commission_ids)
      : meta.commission_ids;

    // Use service role to update commissions
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { error: updateError } = await supabase
      .from("hospital_commissions")
      .update({
        status: "paid",
        paid_at: new Date().toISOString(),
      })
      .in("id", commissionIds)
      .eq("hospital_id", meta.hospital_id);

    if (updateError) {
      console.error("Failed to update commissions:", updateError);
      throw new Error("Failed to update commission status");
    }

    // Log the activity
    await supabase.from("activity_logs").insert({
      event_type: "commission_paid",
      target_id: meta.hospital_id,
      details: {
        commission_ids: commissionIds,
        amount: verifyData.data.amount,
        currency: verifyData.data.currency,
        tx_ref: verifyData.data.tx_ref,
        flw_ref: verifyData.data.flw_ref,
      },
    });

    return new Response(JSON.stringify({ status: "success" }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Webhook error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
