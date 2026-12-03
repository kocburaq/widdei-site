import Link from "next/link";
import "@/styles/globals.css";

// Shown for requests outside any locale (rare — the proxy redirects most of them).
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="flex min-h-dvh items-center justify-center bg-obsidian text-titanium">
        <div className="text-center">
          <p className="font-mono text-xs tracking-[0.2em] text-cyan uppercase">404</p>
          <h1 className="mt-4 text-4xl text-offwhite">Signal lost.</h1>
          <Link className="mt-8 inline-block text-cyan underline" href="/en">
            Back to home
          </Link>
        </div>
      </body>
    </html>
  );
}
