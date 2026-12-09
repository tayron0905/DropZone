import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: { ...cors, "Content-Type": "application/json" } });
  try {
    const { name, email, message } = await req.json();
    if (typeof name !== "string" || typeof email !== "string" || typeof message !== "string" ||
        name.trim().length < 1 || name.length > 80 || email.length > 160 || message.trim().length < 1 || message.length > 3000) {
      return new Response(JSON.stringify({ error: "Invalid input" }), { status: 400, headers: { ...cors, "Content-Type": "application/json" } });
    }
    const apiKey = Deno.env.get("RESEND_API_KEY");
    const recipients = (Deno.env.get("CONTACT_EMAILS") ?? "").split(",").map((address) => address.trim()).filter(Boolean);
    const sender = Deno.env.get("CONTACT_FROM_EMAIL");
    if (!apiKey || recipients.length === 0 || !sender) {
      return new Response(JSON.stringify({ error: "Contact email is not configured yet" }), { status: 503, headers: { ...cors, "Content-Type": "application/json" } });
    }
    const result = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: sender, to: recipients, reply_to: email.trim(),
        subject: `DropZone Kontakt: ${name.trim().slice(0, 80)}`,
        text: `Name: ${name.trim()}\nE-Mail: ${email.trim()}\n\nNachricht:\n${message.trim()}`
      })
    });
    if (!result.ok) {
      const detail = await result.text();
      console.error("Resend error:", detail);
      return new Response(JSON.stringify({ error: "Email delivery failed" }), { status: 502, headers: { ...cors, "Content-Type": "application/json" } });
    }
    return new Response(JSON.stringify({ success: true }), { status: 200, headers: { ...cors, "Content-Type": "application/json" } });
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request" }), { status: 400, headers: { ...cors, "Content-Type": "application/json" } });
  }
});