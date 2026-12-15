import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Private admin area, protected by a single shared password (ADMIN_PASSWORD).
//
// The session is a signed cookie holding only its expiry time. The signing key is
// derived from the password and the Supabase service role key, so:
//   * there is no extra secret to configure, and
//   * changing ADMIN_PASSWORD signs every open session out.

const COOKIE = "sc_admin";
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
export const MIN_PASSWORD_LENGTH = 12;

function adminPassword() {
  const password = process.env.ADMIN_PASSWORD ?? "";
  return password.length >= MIN_PASSWORD_LENGTH ? password : null;
}

export function adminConfigured() {
  return Boolean(adminPassword() && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function signingKey() {
  const password = adminPassword();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!password || !serviceKey) return null;
  return createHash("sha256").update(`sc-admin-session\0${password}\0${serviceKey}`).digest();
}

function sign(value: string, key: Buffer) {
  return createHmac("sha256", key).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function passwordMatches(candidate: string) {
  const password = adminPassword();
  return password !== null && safeEqual(candidate, password);
}

export async function createAdminSession() {
  const key = signingKey();
  if (!key) throw new Error("Admin access is not configured");
  const expires = Date.now() + SESSION_MS;
  const value = `${expires}.${sign(String(expires), key)}`;
  (await cookies()).set(COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    expires: new Date(expires),
  });
}

export async function deleteAdminSession() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

export async function isAdmin() {
  // Read the cookie first so every caller is rendered per request.
  const value = (await cookies()).get(COOKIE)?.value ?? "";
  const key = signingKey();
  if (!key) return false;
  const [expires, signature] = value.split(".");
  if (!expires || !signature) return false;
  if (!safeEqual(signature, sign(expires, key))) return false;
  return Number(expires) > Date.now();
}

// Call at the top of every admin page, action and route handler. Server actions
// are public endpoints, so each one checks on its own.
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
