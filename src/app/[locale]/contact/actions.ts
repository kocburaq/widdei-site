"use server";

import { headers } from "next/headers";
import { deliverContact, isRateLimited } from "@/lib/contact-delivery";
import {
  contactSchema,
  type ContactErrorKey,
  type ContactField,
  type ContactState,
} from "@/lib/contact-schema";

const FIELDS: ContactField[] = ["name", "company", "email", "industry", "product", "message"];

export async function submitContact(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const values = Object.fromEntries(
    FIELDS.map((f) => [f, String(formData.get(f) ?? "").slice(0, 4000)]),
  ) as Record<ContactField, string>;

  // Honeypot: bots fill hidden fields. Respond as "failed" without delivering.
  if (String(formData.get("website") ?? "").length > 0) return { status: "failed" };

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: ContactState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as ContactField;
      if (FIELDS.includes(field) && !fieldErrors[field]) {
        fieldErrors[field] = (issue.message as ContactErrorKey) || "generic";
      }
    }
    return { status: "invalid", fieldErrors, values };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  if (isRateLimited(ip)) return { status: "failed", values };

  const locale = String(formData.get("locale") ?? "en") === "tr" ? "tr" : "en";
  const result = await deliverContact({ ...parsed.data, locale });

  if (result === "sent") return { status: "success" };
  if (result === "not_configured") return { status: "not_configured", values };
  return { status: "failed", values };
}
