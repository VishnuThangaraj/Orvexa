import { type CorsOptions } from "cors";
import env, { normalizeOrigin, toHttpsOrigin } from "./env.js";

/**
 * Builds the deduplicated CORS origin allowlist from configured client origins
 * plus any Vercel deployment hostnames present in the environment.
 */
export const buildAllowedOrigins = (
  baseOrigins: readonly string[] = env.CLIENT_ORIGINS,
  source: Record<string, string | undefined> = process.env,
): string[] => {
  const origins = baseOrigins.map(normalizeOrigin).filter(Boolean);

  for (const host of [
    source.VERCEL_URL,
    source.VERCEL_BRANCH_URL,
    source.VERCEL_PROJECT_PRODUCTION_URL,
  ]) {
    if (host?.trim()) {
      origins.push(toHttpsOrigin(host));
    }
  }

  return Array.from(new Set(origins));
};

/**
 * Creates Express/Socket.IO CORS options enforcing the given origin allowlist.
 */
export const createCorsOptions = (
  allowedOrigins: readonly string[],
): CorsOptions => ({
  origin: (
    origin: string | undefined,
    callback: (err: Error | null, allow?: boolean) => void,
  ) => {
    const normalizedOrigin = origin ? normalizeOrigin(origin) : undefined;
    if (!normalizedOrigin || allowedOrigins.includes(normalizedOrigin)) {
      callback(null, true);
      return;
    }

    callback(null, false);
  },
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  exposedHeaders: ["Content-Disposition"],
  credentials: true,
});

const allowedOrigins = buildAllowedOrigins();

console.log(`CORS configured for Client Origins >> ${allowedOrigins.join(", ")}`);

const corsOptions: CorsOptions = createCorsOptions(allowedOrigins);

export default corsOptions;
