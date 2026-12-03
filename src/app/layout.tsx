import type { ReactNode } from "react";

// The real root layout (with <html>) lives in app/[locale]/layout.tsx.
// This pass-through exists so non-localized routes (e.g. root not-found) work.
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
