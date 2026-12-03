"use client";

import { AlertTriangle, CheckCircle2, Info, Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useActionState, useId } from "react";
import { submitContact } from "@/app/[locale]/contact/actions";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import {
  INDUSTRY_OPTIONS,
  PRODUCT_OPTIONS,
  type ContactField,
  type ContactState,
} from "@/lib/contact-schema";

const initialState: ContactState = { status: "idle" };

const fieldBase =
  "mt-2 block w-full border border-line bg-obsidian-2 px-4 py-3 text-offwhite placeholder:text-muted/70 transition-colors focus:border-cyan focus:outline-none aria-[invalid=true]:border-signal-red";

/**
 * Contact / demo request form. Validation runs on the server (zod) via a Server
 * Action; secrets never reach the client. Delivery status is reported truthfully.
 */
export function ContactForm({ deliveryConfigured }: { deliveryConfigured: boolean }) {
  const t = useTranslations("form");
  const locale = useLocale();
  const params = useSearchParams();
  const [state, action, pending] = useActionState(submitContact, initialState);
  const id = useId();

  const intent = params.get("intent");
  const productParam = params.get("product");
  const defaultProduct =
    productParam && (PRODUCT_OPTIONS as readonly string[]).includes(productParam)
      ? productParam
      : intent === "pilot"
        ? "pilot"
        : "";

  const err = (f: ContactField) => state.fieldErrors?.[f];
  const val = (f: ContactField) => state.values?.[f];
  const describe = (f: ContactField) => (err(f) ? `${id}-${f}-error` : undefined);

  const Field = ({
    name,
    label,
    type = "text",
    autoComplete,
  }: {
    name: ContactField;
    label: string;
    type?: string;
    autoComplete?: string;
  }) => (
    <div>
      <label
        htmlFor={`${id}-${name}`}
        className="font-mono text-[0.6875rem] tracking-[0.14em] text-titanium uppercase"
      >
        {label}{" "}
        <span aria-hidden className="text-cyan">
          *
        </span>
      </label>
      <input
        id={`${id}-${name}`}
        name={name}
        type={type}
        required
        autoComplete={autoComplete}
        defaultValue={val(name)}
        aria-invalid={!!err(name)}
        aria-describedby={describe(name)}
        className={fieldBase}
      />
      {err(name) ? (
        <p id={`${id}-${name}-error`} className="mt-1.5 text-sm text-signal-red">
          {t(`errors.${err(name)!}`)}
        </p>
      ) : null}
    </div>
  );

  if (state.status === "success") {
    return (
      <div role="status" className="frame-corners border border-signal-green/40 bg-obsidian-2 p-8">
        <CheckCircle2 aria-hidden className="size-8 text-signal-green" strokeWidth={1.5} />
        <p className="mt-4 text-lg text-offwhite">{t("result.success")}</p>
      </div>
    );
  }

  return (
    <form
      action={action}
      noValidate
      className="grid gap-6"
      aria-describedby={!deliveryConfigured ? `${id}-notice` : undefined}
    >
      {!deliveryConfigured ? (
        <p
          id={`${id}-notice`}
          className="flex gap-3 border border-signal-amber/40 bg-signal-amber/5 p-4 text-sm text-titanium"
        >
          <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-signal-amber" />
          {t("notConfiguredNotice")}
        </p>
      ) : null}

      <input type="hidden" name="locale" value={locale} />
      {/* honeypot */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {Field({ name: "name", label: t("name"), autoComplete: "name" })}
        {Field({ name: "company", label: t("company"), autoComplete: "organization" })}
      </div>
      {Field({ name: "email", label: t("email"), type: "email", autoComplete: "email" })}

      <div className="grid gap-6 sm:grid-cols-2">
        {(
          [
            [
              "industry",
              t("industry"),
              INDUSTRY_OPTIONS,
              (o: string) => t(`industries.${o}` as "industries.other"),
              "",
            ],
            [
              "product",
              t("product"),
              PRODUCT_OPTIONS,
              (o: string) => t(`products.${o}` as "products.other"),
              defaultProduct,
            ],
          ] as const
        ).map(([name, label, options, labelFor, def]) => (
          <div key={name}>
            <label
              htmlFor={`${id}-${name}`}
              className="font-mono text-[0.6875rem] tracking-[0.14em] text-titanium uppercase"
            >
              {label}{" "}
              <span aria-hidden className="text-cyan">
                *
              </span>
            </label>
            <select
              id={`${id}-${name}`}
              name={name}
              required
              defaultValue={val(name) ?? def}
              aria-invalid={!!err(name)}
              aria-describedby={describe(name)}
              className={cn(
                fieldBase,
                "appearance-none bg-[length:12px] bg-[right_1rem_center] bg-no-repeat pr-10",
              )}
              style={{
                backgroundImage:
                  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'><path d='M2 4l4 4 4-4' stroke='%2300b8e6' fill='none' stroke-width='1.5'/></svg>\")",
              }}
            >
              <option value="" disabled>
                {t("select")}
              </option>
              {options.map((o) => (
                <option key={o} value={o}>
                  {labelFor(o)}
                </option>
              ))}
            </select>
            {err(name) ? (
              <p id={`${id}-${name}-error`} className="mt-1.5 text-sm text-signal-red">
                {t(`errors.${err(name)!}`)}
              </p>
            ) : null}
          </div>
        ))}
      </div>

      <div>
        <label
          htmlFor={`${id}-message`}
          className="font-mono text-[0.6875rem] tracking-[0.14em] text-titanium uppercase"
        >
          {t("message")}{" "}
          <span aria-hidden className="text-cyan">
            *
          </span>
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={6}
          required
          minLength={20}
          maxLength={4000}
          defaultValue={val("message")}
          aria-invalid={!!err("message")}
          aria-describedby={describe("message")}
          className={cn(fieldBase, "resize-y")}
        />
        {err("message") ? (
          <p id={`${id}-message-error`} className="mt-1.5 text-sm text-signal-red">
            {t(`errors.${err("message")!}`)}
          </p>
        ) : null}
      </div>

      <div aria-live="polite">
        {state.status === "invalid" ? (
          <p className="flex items-center gap-2 text-sm text-signal-red">
            <AlertTriangle aria-hidden className="size-4" /> {t("errors.generic")}
          </p>
        ) : null}
        {state.status === "not_configured" ? (
          <p
            role="alert"
            className="flex gap-2 border border-signal-amber/40 p-4 text-sm text-signal-amber"
          >
            <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />{" "}
            {t("result.notConfigured")}
          </p>
        ) : null}
        {state.status === "failed" ? (
          <p
            role="alert"
            className="flex gap-2 border border-signal-red/40 p-4 text-sm text-signal-red"
          >
            <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" /> {t("result.failed")}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-sm text-xs text-muted">{t("privacy")}</p>
        <button type="submit" disabled={pending} className={buttonClasses("primary", "lg")}>
          {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : null}
          <span>{pending ? t("submitting") : t("submit")}</span>
        </button>
      </div>
    </form>
  );
}
