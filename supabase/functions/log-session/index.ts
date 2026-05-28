import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });

  try {
    // Real IP from edge headers
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";

    // Free geo lookup — no API key needed
    let geo: Record<string, string | null> = { country: null, regionName: null, city: null, isp: null, org: null };
    try {
      const geoRes = await fetch(`http://ip-api.com/json/${ip}?fields=country,regionName,city,isp,org`);
      if (geoRes.ok) geo = await geoRes.json();
    } catch (_) {}

    // Parse body from client
    const body = await req.json();
    const { user_email, event_type, description, device_name, browser, os, user_agent, metadata } = body;

    // Verify JWT — only real authenticated users can call this
    const authHeader = req.headers.get("authorization") || "";
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace("Bearer ", "")
    );
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...CORS, "Content-Type": "application/json" },
      });
    }

    const location = [geo.city, geo.regionName, geo.country].filter(Boolean).join(", ") || null;

    // Write audit log with real IP + geo in metadata
    const { error: logError } = await supabase.from("audit_logs").insert({
      user_email,
      event_type,
      description,
      ip_address: ip,
      user_agent,
      device_name,
      metadata: {
        ...metadata,
        geo: { city: geo.city, region: geo.regionName, country: geo.country, isp: geo.isp, org: geo.org },
      },
    });
    if (logError) throw logError;

    // Upsert device with IP + resolved location
    const { data: existing } = await supabase
      .from("user_devices")
      .select("id")
      .eq("user_email", user_email)
      .eq("device_name", device_name)
      .maybeSingle();

    const devicePayload = {
      user_email, device_name, os, browser,
      ip_address: ip, location,
      is_active: event_type === "login",
      last_seen: new Date().toISOString(),
    };

    if (existing) {
      await supabase.from("user_devices").update(devicePayload).eq("id", existing.id);
    } else {
      await supabase.from("user_devices").insert(devicePayload);
    }

    // Return active sessions for the Sessions tab
    const { data: activeSessions } = await supabase
      .from("sessions")
      .select("id, created_at, updated_at, user_id, aal")
      .eq("user_id", user.id);

    return new Response(
      JSON.stringify({ ok: true, ip, location, sessions: activeSessions || [] }),
      { headers: { ...CORS, "Content-Type": "application/json" } }
    );

  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500, headers: { ...CORS, "Content-Type": "application/json" },
    });
  }
});
