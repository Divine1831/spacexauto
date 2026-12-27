import { createHmac, scryptSync, randomBytes, timingSafeEqual } from "crypto";

const COOKIE_NAME = "spacex_customer_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

function secret(): string {
  return process.env.CUSTOMER_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET || "spacex-customer-fallback-secret";
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const [salt, hash] = stored.split(":");
    if (!salt || !hash) return false;
    const derived = scryptSync(password, salt, 64).toString("hex");
    const a = Buffer.from(derived);
    const b = Buffer.from(hash);
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

export function createCustomerSession(customerId: number): string {
  const expires = Date.now() + SESSION_TTL_MS;
  const payload = `${customerId}:${expires}`;
  const sig = sign(payload);
  return Buffer.from(`${payload}:${sig}`).toString("base64url");
}

export function verifyCustomerSession(token: string | undefined | null): number | null {
  if (!token) return null;
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const [idStr, expiresStr, sig] = decoded.split(":");
    const id = Number(idStr);
    const expires = Number(expiresStr);
    if (!Number.isFinite(id) || !Number.isFinite(expires) || !sig) return null;
    if (Date.now() > expires) return null;
    const expected = sign(`${id}:${expires}`);
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length) return null;
    return timingSafeEqual(a, b) ? id : null;
  } catch {
    return null;
  }
}

export function customerCookieName(): string {
  return COOKIE_NAME;
}

export function customerSessionMaxAge(): number {
  return Math.floor(SESSION_TTL_MS / 1000);
}
