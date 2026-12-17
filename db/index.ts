import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase clients for the SPACEX website.
 * Supabase only - no direct Postgres connection strings are used anywhere.
 *
 * Supported env vars (set these in Vercel / hosting environment):
 *   URL : NEXT_PUBLIC_SUPABASE_URL or SUPABASE_URL
 *   KEY : NEXT_PUBLIC_SUPABASE_ANON_KEY | SUPABASE_ANON_KEY |
 *         NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | SUPABASE_PUBLISHABLE_KEY
 *   Optional server-only override:
 *         SUPABASE_SERVICE_ROLE_KEY (full access incl. admin writes)
 */

function supabaseUrl(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
}

function anonKey(): string {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    ""
  );
}

function serviceRoleKey(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || "";
}

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl() && anonKey());
}

type GlobalCache = typeof globalThis & {
  __spacexSupabase?: SupabaseClient;
  __spacexSupabaseServer?: SupabaseClient;
  __spacexSupabaseServerKey?: string;
};

/** Public client (anon/publishable key). Safe to use anywhere. */
export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  const g = globalThis as GlobalCache;
  if (!g.__spacexSupabase) {
    g.__spacexSupabase = createClient(supabaseUrl(), anonKey(), {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return g.__spacexSupabase;
}

/**
 * Server-side client. Prefers SUPABASE_SERVICE_ROLE_KEY when present
 * (server-only, never exposed to the browser), otherwise the anon key.
 * Import only from server components / route handlers.
 */
export function getSupabaseServer(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  const key = serviceRoleKey() || anonKey();
  const g = globalThis as GlobalCache;
  if (!g.__spacexSupabaseServer || g.__spacexSupabaseServerKey !== key) {
    g.__spacexSupabaseServer = createClient(supabaseUrl(), key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    g.__spacexSupabaseServerKey = key;
  }
  return g.__spacexSupabaseServer;
}

/** Alias kept short for data-access code. */
export function getDb(): SupabaseClient | null {
  return getSupabaseServer();
}

/** True when Supabase reports the table itself is missing. */
export function isMissingTableError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as { code?: string; message?: string };
  if (e.code === "42P01" || e.code === "PGRST205") return true;
  const msg = (e.message || "").toLowerCase();
  return (
    msg.includes("does not exist") ||
    msg.includes("not found in the schema cache") ||
    msg.includes("relation") && msg.includes("does not exist")
  );
}
