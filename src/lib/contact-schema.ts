import { z } from "zod";

export const INDUSTRY_OPTIONS = [
  "manufacturing",
  "chemical",
  "energy",
  "textile",
  "warehousing",
  "metal",
  "water",
  "other",
] as const;

export const PRODUCT_OPTIONS = ["drone", "isg360", "ecosystem", "pilot", "other"] as const;

/** Consumer mail providers rejected by the "corporate email" rule. */
const FREE_MAIL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.com.tr",
  "hotmail.com",
  "hotmail.com.tr",
  "outlook.com",
  "outlook.com.tr",
  "live.com",
  "msn.com",
  "icloud.com",
  "me.com",
  "aol.com",
  "yandex.com",
  "yandex.com.tr",
  "mail.ru",
  "gmx.com",
  "gmx.de",
  "proton.me",
  "protonmail.com",
]);

/**
 * Server-side validation schema. Messages are translation keys under `form.errors`.
 */
export const contactSchema = z.object({
  name: z.string().trim().min(2, "nameRequired").max(120, "nameRequired"),
  company: z.string().trim().min(2, "companyRequired").max(160, "companyRequired"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, "emailInvalid")
    .pipe(z.email("emailInvalid"))
    .refine((v) => !FREE_MAIL_DOMAINS.has(v.split("@")[1] ?? ""), "emailCorporate"),
  industry: z.enum(INDUSTRY_OPTIONS, "industryRequired"),
  product: z.enum(PRODUCT_OPTIONS, "productRequired"),
  message: z.string().trim().min(20, "messageShort").max(4000, "messageLong"),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = keyof ContactInput;
export type ContactErrorKey =
  | "nameRequired"
  | "companyRequired"
  | "emailInvalid"
  | "emailCorporate"
  | "industryRequired"
  | "productRequired"
  | "messageShort"
  | "messageLong"
  | "generic";

export interface ContactState {
  status: "idle" | "invalid" | "success" | "not_configured" | "failed";
  fieldErrors?: Partial<Record<ContactField, ContactErrorKey>>;
  /** Echo of submitted values so the form keeps input after a server round trip. */
  values?: Partial<Record<ContactField, string>>;
}
