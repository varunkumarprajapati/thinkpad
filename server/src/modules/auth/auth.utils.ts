import { env } from "../../config/env.ts";

export function buildFrontendUrl(
  path: string,
  params?: Record<string, string>,
): string {
  const url = new URL(path, env.CLIENT_URL);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }
  }
  return url.toString();
}
