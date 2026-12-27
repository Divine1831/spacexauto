
import { createHmac, timingSafeEqual } from "crypto";

const COOKIE_NAME = "spacex_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

export function adminUsername(): string {
  return process.env.ADMIN_USERNAME?.trim() || "";
}

export function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || "";
}

function secret(): string {
  return process.env.ADMIN_SESSION_SECRET || "";
}

export function isAdminConfigured(): boolean {
  return Boolean(adminUsername() && adminPassword() && secret());
}

function sign(payload: string): string {
  return createHmac("sha256", secret())
    .update(payload)
    .digest("hex");
}

export function createAdminSession(): string {
  if (!isAdminConfigured()) {
    throw new Error("Admin authentication is not configured.");
  }

  const expires = Date.now() + SESSION_TTL_MS;
  const payload = `admin:${expires}`;
  const signature = sign(payload);

  return Buffer.from(`${payload}:${signature}`).toString("base64url");
}

export function verifyAdminSession(
  token: string | undefined | null
): boolean {
  if (!token || !secret()) return false;

  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const [user, expiresStr, signature] = decoded.split(":");

    if (user !== "admin" || !expiresStr || !signature) return false;
    if (!/^[a-f0-9]{64}$/i.test(signature)) return false;

    const expires = Number(expiresStr);

    if (!Number.isFinite(expires) || Date.now() > expires) {
      return false;
    }

    const expected = sign(`admin:${expires}`);
    const a = Buffer.from(signature, "hex");
    const b = Buffer.from(expected, "hex");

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
