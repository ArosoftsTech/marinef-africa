import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

// ============================================================
// PAYPAL EDGE FUNCTION — Orders v2 (init, capture, webhook)
// ============================================================
// Déploie : supabase functions deploy paypal --project-ref <ref>
// Secrets requis : PAYPAL_CLIENT_ID, PAYPAL_SECRET, PAYPAL_WEBHOOK_ID, PAYPAL_MODE (sandbox|production)
// ============================================================

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface Env {
  PAYPAL_CLIENT_ID: string;
  PAYPAL_SECRET: string;
  PAYPAL_WEBHOOK_ID?: string;
  PAYPAL_MODE: "sandbox" | "production";
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  FRONTEND_URL: string;
}

function getEnv(): Env {
  const required = [
    "PAYPAL_CLIENT_ID",
    "PAYPAL_SECRET",
    "PAYPAL_MODE",
    "SUPABASE_URL",
    "SUPABASE_SERVICE_ROLE_KEY",
    "FRONTEND_URL",
  ];
  for (const key of required) {
    if (!Deno.env.get(key)) {
      throw new Error(`Variable d'environnement manquante : ${key}`);
    }
  }
  return {
    PAYPAL_CLIENT_ID: Deno.env.get("PAYPAL_CLIENT_ID")!,
    PAYPAL_SECRET: Deno.env.get("PAYPAL_SECRET")!,
    PAYPAL_WEBHOOK_ID: Deno.env.get("PAYPAL_WEBHOOK_ID"),
    PAYPAL_MODE: (Deno.env.get("PAYPAL_MODE") as "sandbox" | "production") || "sandbox",
    SUPABASE_URL: Deno.env.get("SUPABASE_URL")!,
    SUPABASE_SERVICE_ROLE_KEY: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    FRONTEND_URL: Deno.env.get("FRONTEND_URL")!,
  };
}

const PAYPAL_SANDBOX_BASE = "https://api-m.sandbox.paypal.com";
const PAYPAL_PRODUCTION_BASE = "https://api-m.paypal.com";

function paypalBaseUrl(mode: string) {
  return mode === "production" ? PAYPAL_PRODUCTION_BASE : PAYPAL_SANDBOX_BASE;
}

let paypalTokenCache = { token: "", expiresAt: 0, mode: "" };

async function getPaypalAccessToken(env: Env): Promise<string> {
  if (
    paypalTokenCache.token &&
    paypalTokenCache.mode === env.PAYPAL_MODE &&
    paypalTokenCache.expiresAt > Date.now() + 30_000
  ) {
    return paypalTokenCache.token;
  }

  const auth = btoa(`${env.PAYPAL_CLIENT_ID}:${env.PAYPAL_SECRET}`);
  const response = await fetch(`${paypalBaseUrl(env.PAYPAL_MODE)}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: "grant_type=client_credentials",
  });

  const data = await response.json();
  if (!response.ok || !data.access_token) {
    throw new Error(data?.error_description || "Authentification PayPal refusée.");
  }

  paypalTokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + Math.max(60, Number(data.expires_in) || 300) * 1000,
    mode: env.PAYPAL_MODE,
  };
  return data.access_token;
}

async function paypalRequest(
  env: Env,
  path: string,
  options: { method?: string; body?: unknown; headers?: Record<string, string>; retry?: boolean } = {}
) {
  const token = await getPaypalAccessToken(env);
  const response = await fetch(`${paypalBaseUrl(env.PAYPAL_MODE)}${path}`, {
    method: options.method || "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      "Content-Type": "application/json",
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (response.status === 401 && options.retry !== false) {
    paypalTokenCache = { token: "", expiresAt: 0, mode: "" };
    return paypalRequest(env, path, { ...options, retry: false });
  }

  const data = await response.json().catch(() => ({}));
  return { response, data };
}

function extractCapture(order: unknown): unknown {
  const o = order as Record<string, unknown>;
  const unit = Array.isArray(o?.purchase_units) ? o.purchase_units[0] : null;
  const capture = Array.isArray(unit?.payments?.captures) ? unit.payments.captures[0] : null;
  return capture ?? null;
}

async function verifyPaypalWebhook(env: Env, headers: Record<string, string>, event: unknown): Promise<boolean> {
  if (!env.PAYPAL_WEBHOOK_ID) return false;

  const transmissionId = headers["paypal-transmission-id"];
  const transmissionTime = headers["paypal-transmission-time"];
  const transmissionSig = headers["paypal-transmission-sig"];
  const certUrl = headers["paypal-cert-url"];
  const authAlgo = headers["paypal-auth-algo"];

  if (!transmissionId || !transmissionTime || !transmissionSig || !certUrl || !authAlgo) {
    return false;
  }

  const { response, data } = await paypalRequest(env, "/v1/notifications/verify-webhook-signature", {
    method: "POST",
    body: {
      auth_algo: authAlgo,
      cert_url: certUrl,
      transmission_id: transmissionId,
      transmission_sig: transmissionSig,
      transmission_time: transmissionTime,
      webhook_id: env.PAYPAL_WEBHOOK_ID,
      webhook_event: event,
    },
  });

  return response.ok && data?.verification_status === "SUCCESS";
}

// ============================================================
// MAIN HANDLER
// ============================================================

serve(async (req) => {
  // CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const env = getEnv();
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    const url = new URL(req.url);
    const action = url.searchParams.get("action") || "init";

    switch (action) {
      case "init": {
        // Créer un ordre PayPal
        const body = await req.json();
        const {
          amount,
          currency = "USD",
          donation_id,
          reference,
          email,
          project_label,
        } = body;

        if (!amount || !donation_id || !reference || !email) {
          return new Response(
            JSON.stringify({ error: "Paramètres requis manquants : amount, donation_id, reference, email" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const { response, data } = await paypalRequest(env, "/v2/checkout/orders", {
          method: "POST",
          headers: { "PayPal-Request-Id": `paypal-init-${donation_id}` },
          body: {
            intent: "CAPTURE",
            purchase_units: [
              {
                reference_id: reference,
                custom_id: donation_id,
                invoice_id: reference,
                description: `Don Marine Foundation Africa — ${reference}${project_label ? ` — ${project_label}` : ""}`,
                amount: {
                  currency_code: currency,
                  value: Number(amount).toFixed(2),
                },
              },
            ],
            application_context: {
              brand_name: "Marine Foundation Africa",
              locale: "fr-FR",
              landing_page: "LOGIN",
              shipping_preference: "NO_SHIPPING",
              user_action: "PAY_NOW",
              return_url: `${env.FRONTEND_URL}/#don/merci?donation_id=${encodeURIComponent(donation_id)}&provider=paypal`,
              cancel_url: `${env.FRONTEND_URL}/#don/annule?donation_id=${encodeURIComponent(donation_id)}&provider=paypal`,
            },
          },
        });

        if (!response.ok) {
          console.error("[PayPal Init] Erreur:", data);
          return new Response(
            JSON.stringify({ error: data?.message || "Création de l'ordre PayPal refusée." }),
            { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const approveUrl = Array.isArray(data.links)
          ? data.links.find((link) => link.rel === "approve" || link.rel === "payer-action")?.href
          : null;

        return new Response(
          JSON.stringify({
            order: data,
            approve_url: approveUrl,
            donation_id,
            reference,
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "capture": {
        // Capturer un ordre PayPal
        const body = await req.json();
        const { order_id, donation_id } = body;

        if (!order_id || !donation_id) {
          return new Response(
            JSON.stringify({ error: "order_id et donation_id requis" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const { response, data } = await paypalRequest(
          env,
          `/v2/checkout/orders/${encodeURIComponent(order_id)}/capture`,
          {
            method: "POST",
            headers: { "PayPal-Request-Id": `paypal-capture-${donation_id}` },
            body: {},
          }
        );

        if (response.ok) {
          return new Response(
            JSON.stringify({
              order: data,
              capture: extractCapture(data),
              already_captured: false,
            }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const details = Array.isArray(data?.details) ? data.details : [];
        const alreadyCaptured = details.some((detail: unknown) => (detail as Record<string, unknown>)?.issue === "ORDER_ALREADY_CAPTURED");

        if (alreadyCaptured) {
          const { data: order } = await paypalRequest(env, `/v2/checkout/orders/${encodeURIComponent(order_id)}`);
          return new Response(
            JSON.stringify({
              order,
              capture: extractCapture(order),
              already_captured: true,
            }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        console.error("[PayPal Capture] Erreur:", data);
        return new Response(
          JSON.stringify({ error: data?.message || "Capture PayPal refusée." }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "webhook": {
        // Gérer les webhooks PayPal
        const signature = req.headers.get("paypal-transmission-sig");
        if (!signature) {
          return new Response("Missing signature", { status: 400, headers: corsHeaders });
        }

        const verified = await verifyPaypalWebhook(env, Object.fromEntries(req.headers), await req.json());
        if (!verified) {
          console.warn("[PayPal Webhook] Signature invalide");
          return new Response("Invalid signature", { status: 401, headers: corsHeaders });
        }

        const event = await req.json();
        if (!event.id || !event.event_type) {
          return new Response("Invalid event", { status: 400, headers: corsHeaders });
        }

        // Vérifier idempotence
        const { data: existing } = await supabase
          .from("donation_events")
          .select("id")
          .eq("provider", "paypal")
          .eq("event_id", event.id)
          .maybeSingle();

        if (existing) {
          return new Response("OK", { status: 200, headers: corsHeaders });
        }

        const resource = event.resource ?? {};
        const orderId = resource.id;
        const donationId = resource.custom_id ?? resource.purchase_units?.[0]?.custom_id;

        if (donationId) {
          await supabase.from("donation_events").insert({
            donation_id: donationId,
            event_type: `webhook.${event.event_type}`,
            provider: "paypal",
            event_id: event.id,
            payload: { event_type: event.event_type, resource },
          });

          if (event.event_type === "CHECKOUT.ORDER.APPROVED" || event.event_type === "PAYMENT.CAPTURE.COMPLETED") {
            const capture = extractCapture(resource);
            if (capture) {
              await supabase
                .from("donations")
                .update({
                  status: "completed",
                  confirmed_at: new Date().toISOString(),
                  provider_ref: orderId,
                })
                .eq("id", donationId)
                .eq("status", "pending");
            }
          } else if (event.event_type === "CHECKOUT.ORDER.COMPLETED" || event.event_type === "PAYMENT.CAPTURE.DENIED") {
            await supabase
              .from("donations")
              .update({ status: "failed" })
              .eq("id", donationId)
              .eq("status", "pending");
          }
        }

        return new Response("OK", { status: 200, headers: corsHeaders });
      }

      case "get-order": {
        // Récupérer un ordre PayPal
        const body = await req.json();
        const { order_id } = body;

        if (!order_id) {
          return new Response(
            JSON.stringify({ error: "order_id requis" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const { response, data } = await paypalRequest(env, `/v2/checkout/orders/${encodeURIComponent(order_id)}`);

        if (!response.ok) {
          return new Response(
            JSON.stringify({ error: data?.message || "Ordre PayPal introuvable." }),
            { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(JSON.stringify(data), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      default:
        return new Response(
          JSON.stringify({ error: `Action inconnue : ${action}. Actions disponibles : init, capture, webhook, get-order` }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
  } catch (error) {
    console.error("[PayPal Edge Function] Erreur:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Erreur interne" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});