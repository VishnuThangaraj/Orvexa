import dotenv from "dotenv";

dotenv.config();

const optional = (name: string, fallback = ""): string => {
  const value = process.env[name];
  return value && value.length > 0 ? value : fallback;
};

export const normalizeOrigin = (origin: string): string =>
  origin.trim().replace(/\/+$/, "");

const parseOriginList = (raw: string | undefined): string[] => {
  if (!raw) return [];
  return raw.split(",").map(normalizeOrigin).filter(Boolean);
};

export const toHttpsOrigin = (host: string): string =>
  `https://${host.trim().replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;

/**
 * Collects allowed client origins from `CLIENT_ORIGIN`, `CLIENT_ORIGINS`,
 * and any `CLIENT_ORIGIN_*` env vars, falling back to Vercel URLs or localhost.
 */
export const collectClientOrigins = (
  source: Record<string, string | undefined> = process.env,
): string[] => {
  const collected: string[] = [
    ...parseOriginList(source.CLIENT_ORIGIN),
    ...parseOriginList(source.CLIENT_ORIGINS),
  ];

  const suffixedKeys = Object.keys(source)
    .filter((key) => /^CLIENT_ORIGIN_.+/.test(key))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  for (const key of suffixedKeys) {
    collected.push(...parseOriginList(source[key]));
  }

  const deduped = Array.from(new Set(collected));
  if (deduped.length > 0) {
    return deduped;
  }

  const vercelProdUrl = source.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProdUrl) return [toHttpsOrigin(vercelProdUrl)];

  const vercelUrl = source.VERCEL_URL?.trim();
  if (vercelUrl) return [toHttpsOrigin(vercelUrl)];

  return ["http://localhost:5155"];
};

const clientOrigins = collectClientOrigins();

const env = {
  PORT: Number(process.env.PORT) || 6970,
  NODE_ENV: process.env.NODE_ENV || "production",

  PROJECT_VERSION: optional("PROJECT_VERSION", "1.0.0"),

  CLIENT_ORIGIN: clientOrigins.join(","),
  CLIENT_ORIGINS: clientOrigins,

  DATABASE_URL:
    optional("DATABASE_URL").trim() || optional("CLOUD_DATABASE_URL").trim(),
  CLOUD_DATABASE_URL:
    optional("CLOUD_DATABASE_URL").trim() || optional("DATABASE_URL").trim(),

  // Cloudinary
  CLOUDINARY_CLOUD_NAME: optional("CLOUDINARY_CLOUD_NAME").trim(),
  CLOUDINARY_API_KEY: optional("CLOUDINARY_API_KEY").trim(),
  CLOUDINARY_API_SECRET: optional("CLOUDINARY_API_SECRET").trim(),

  // Admin (used by seed scripts & tests)
  ADMIN_NAME: optional("ADMIN_NAME", "Vishnu Thangaraj"),
  ADMIN_EMAIL: optional("ADMIN_EMAIL").trim(),
  ADMIN_PASSWORD: optional("ADMIN_PASSWORD"),
  ADMIN_USERNAME: optional("ADMIN_USERNAME").trim(),

  // JWT
  JWT_SECRET: optional("JWT_SECRET"),
  JWT_EXPIRES_IN: optional("JWT_EXPIRES_IN", "15m"),
  JWT_REFRESH_SECRET: optional("JWT_REFRESH_SECRET"),
  JWT_REFRESH_EXPIRES_IN: optional("JWT_REFRESH_EXPIRES_IN", "7d"),

  // Security
  DUMMY_PASSWORD_HASH:
    optional("DUMMY_PASSWORD_HASH") ||
    "$argon2id$v=19$m=19456,t=2,p=1$NtNKrW3kupAyV35Jwz7Eqw$/1xEcYxQL0ejfjwA4Qjn2HsoEJ7e4Y8rJSRlUYaqv6k",

  // LiveKit Video Meetings
  LIVEKIT_URL: optional("LIVEKIT_URL", "ws://localhost:7880"),
  LIVEKIT_API_KEY: optional("LIVEKIT_API_KEY", "devkey"),
  LIVEKIT_API_SECRET: optional("LIVEKIT_API_SECRET", "secret"),
  LIVEKIT_WEBHOOK_SECRET:
    optional("LIVEKIT_WEBHOOK_SECRET") ||
    optional("LIVEKIT_API_SECRET") ||
    "secret",
  isLiveKitConfigured: (() => {
    const configuredUrl = optional("LIVEKIT_URL").trim();
    if (!configuredUrl) return false;
    const isLocal =
      configuredUrl.includes("localhost") || configuredUrl.includes("127.0.0.1");
    if (process.env.VERCEL && isLocal) return false;
    return true;
  })(),
};

export default env;
