import "server-only";
import { getServerEnv } from "@/config/env";
import type { ContactInput } from "./contact-schema";

export type DeliveryResult = "sent" | "not_configured" | "failed";

/**
 * Delivers a validated enquiry using the configured server-side integration.
 * Never simulates success: without configuration it returns "not_configured".
 */
export async function deliverContact(
  data: ContactInput & { locale: string },
): Promise<DeliveryResult> {
  const env = getServerEnv();
  const payload = { ...data, source: "widdei-website", submittedAt: new Date().toISOString() };

  try {
    if (env.contactDelivery === "webhook" && env.webhookUrl) {
      const res = await fetch(env.webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(env.webhookToken ? { Authorization: `Bearer ${env.webhookToken}` } : {}),
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8000),
        cache: "no-store",
      });
      return res.ok ? "sent" : "failed";
    }

    if (env.contactDelivery === "resend" && env.resendKey && env.contactTo && env.contactFrom) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${env.resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: env.contactFrom,
          to: [env.contactTo],
          reply_to: data.email,
          subject: `[WIDDEI] ${data.product} enquiry — ${data.company}`,
          text: [
            `Name: ${data.name}`,
            `Company: ${data.company}`,
            `Email: ${data.email}`,
            `Industry: ${data.industry}`,
            `Product: ${data.product}`,
            `Locale: ${data.locale}`,
            "",
            data.message,
          ].join("\n"),
        }),
        signal: AbortSignal.timeout(8000),
        cache: "no-store",
      });
      return res.ok ? "sent" : "failed";
    }
  } catch (err) {
    console.error("[contact] delivery error:", err instanceof Error ? err.message : err);
    return "failed";
  }

  return "not_configured";
}

/** Best-effort in-memory rate limit (per server instance). Use a shared store in production at scale. */
const hits = new Map<string, number[]>();
export function isRateLimited(key: string, limit = 5, windowMs = 10 * 60_000): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > limit;
}
