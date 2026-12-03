import "server-only";

/**
 * Server-side runtime configuration. Read at request time so that values can be
 * changed per environment (Vercel / Docker) without rebuilding.
 */
function clean(value: string | undefined): string | undefined {
  const v = value?.trim();
  return v ? v : undefined;
}

function safeUrl(value: string | undefined): string | undefined {
  const v = clean(value);
  if (!v) return undefined;
  try {
    const url = new URL(v);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

export function getServerEnv() {
  const webhookUrl = safeUrl(process.env.CONTACT_WEBHOOK_URL);
  const resendKey = clean(process.env.RESEND_API_KEY);
  const contactTo = clean(process.env.CONTACT_TO_EMAIL);
  const contactFrom = clean(process.env.CONTACT_FROM_EMAIL);

  const contactDelivery: "webhook" | "resend" | "none" = webhookUrl
    ? "webhook"
    : resendKey && contactTo && contactFrom
      ? "resend"
      : "none";

  return {
    platformLoginUrl: safeUrl(process.env.PLATFORM_LOGIN_URL),
    contactPublicEmail: clean(process.env.CONTACT_PUBLIC_EMAIL),
    contactDelivery,
    webhookUrl,
    webhookToken: clean(process.env.CONTACT_WEBHOOK_TOKEN),
    resendKey,
    contactTo,
    contactFrom,
  };
}
