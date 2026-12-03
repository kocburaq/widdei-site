import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Next.js 16 "proxy" (formerly middleware): locale detection and /en | /tr prefixing.
export default createMiddleware(routing);

export const config = {
  // Skip API routes, Next internals, metadata files and anything with a file extension.
  matcher: ["/((?!api|_next|_vercel|draco|models|textures|images|videos|brand|.*\..*).*)"],
};
