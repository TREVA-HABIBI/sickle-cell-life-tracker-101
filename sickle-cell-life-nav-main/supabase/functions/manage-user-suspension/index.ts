import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Verify calling user is admin
    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data: { user: caller } } = await supabaseAdmin.auth.getUser(token);
    if (!caller) throw new Error("Unauthorized");

    const { data: isAdmin } = await supabaseAdmin.rpc("has_role", {
      _user_id: caller.id,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden: admin only");

    const { user_id, action } = await req.json();
    if (!user_id || !["suspend", "unsuspend"].includes(action)) {
      throw new Error("Invalid request: user_id and action (suspend/unsuspend) required");
    }

    // Ban or unban user
    if (action === "suspend") {
      await supabaseAdmin.auth.admin.updateUserById(user_id, {
        ban_duration: "876000h", // ~100 years
      });
    } else {
      await supabaseAdmin.auth.admin.updateUserById(user_id, {
        ban_duration: "none",
      });
    }

    // Update profiles table
    await supabaseAdmin
      .from("profiles")
      .update({ is_suspended: action === "suspend" })
      .eq("user_id", user_id);

    // Log the admin action
    await supabaseAdmin.from("activity_logs").insert({
      event_type: action === "suspend" ? "user_suspended" : "user_unsuspended",
      actor_id: caller.id,
      target_id: user_id,
      details: { action },
    });

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
