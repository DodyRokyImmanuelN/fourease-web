import "server-only";

import { parseSiteConfig } from "@/lib/site-config";

export function getSiteConfig() {
  return parseSiteConfig(process.env);
}
