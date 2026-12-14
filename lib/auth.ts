import { createHmac, timingSafeEqual } from "crypto";

const COOKIE_NAME = "spacex_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function secret(): string {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || "spacex-admin-fallback-secret-change-me";
}

export function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || "spacex-drive-2026";
}

export function adminUsername(): string {
  return process.env.ADMIN_USERNAME || "admin";
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

export function createAdminSession(): string {
  const expires = Date.now() + SESSION_TTL_MS;
  const payload = `admin:${expires}`;
  const sig = sign(payload);
  return Buffer.from(`${payload}:${sig}`).toString("base64url");
}

export function verifyAdminSession(token: string | undefined | null): boolean {
  if (!token) return false;
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const [user, expiresStr, sig] = decoded.split(":");
    if (user !== "admin" || !expiresStr || !sig) return false;
    const expires = Number(expiresStr);
    if (!Number.isFinite(expires) || Date.now() > expires) return false;
    const expected = sign(`admin:${expires}`);
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function adminCookieName(): string {
  return COOKIE_NAME;
}

export function sessionMaxAge(): number {
  return Math.floor(SESSION_TTL_MS / 1000);
}
