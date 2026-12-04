import "server-only";
import crypto from "crypto";
import { cookies } from "next/headers";
import { getAppBaseUrl, getCheckoutSessionSecret, getTurnstileSecretKey } from "@/lib/env";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateRegistrationCode(): string {
  const year = new Date().getFullYear();
  const bytes = crypto.randomBytes(8);
  let suffix = "";
  for (let i = 0; i < 8; i++) {
    suffix += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return `VT${year}-${suffix}`;
}

export function timingSafeEqualHexOrUtf8(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function signCheckoutAccessToken(registrationCode: string): string {
  const secret = getCheckoutSessionSecret();
  return crypto
    .createHmac("sha256", secret)
    .update(`checkout:${registrationCode}`)
    .digest("hex");
}

export function verifyCheckoutAccessToken(
  registrationCode: string,
  token: string | null | undefined
): boolean {
  if (!token || typeof token !== "string") {
    return false;
  }
  const expected = signCheckoutAccessToken(registrationCode);
  return timingSafeEqualHexOrUtf8(expected, token.trim());
}

export const CHECKOUT_COOKIE_NAME = "vt_checkout_access";

export function buildSignedCheckoutCookieValue(
  registrationCode: string
): string {
  const signature = signCheckoutAccessToken(registrationCode);
  return `${registrationCode}.${signature}`;
}

export async function hasAuthorizedCheckoutAccess(
  registrationCode: string,
  queryToken?: string | null
): Promise<boolean> {
  if (queryToken && verifyCheckoutAccessToken(registrationCode, queryToken)) {
    return true;
  }
  const cookieStore = await cookies();
  const cookieVal = cookieStore.get(CHECKOUT_COOKIE_NAME)?.value;
  if (!cookieVal) {
    return false;
  }
  const [cookieCode, cookieSig] = cookieVal.split(".");
  if (!cookieCode || !cookieSig || cookieCode !== registrationCode) {
    return false;
  }
  return verifyCheckoutAccessToken(registrationCode, cookieSig);
}

export function verifyRazorpayCheckoutSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
  keySecret: string;
}): boolean {
  const payload = `${params.orderId}|${params.paymentId}`;
  const expected = crypto
    .createHmac("sha256", params.keySecret)
    .update(payload)
    .digest("hex");
  return timingSafeEqualHexOrUtf8(expected, params.signature.trim());
}

export function verifyRazorpayWebhookSignature(params: {
  rawBody: string;
  signature: string;
  webhookSecret: string;
}): boolean {
  if (!params.webhookSecret || !params.signature) {
    return false;
  }
  const expected = crypto
    .createHmac("sha256", params.webhookSecret)
    .update(params.rawBody)
    .digest("hex");
  return timingSafeEqualHexOrUtf8(expected, params.signature.trim());
}

export function getClientIp(request: Request): string {
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();

  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  return "unknown";
}

export function verifySameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const appBase = getAppBaseUrl();

  const allowedHosts = new Set<string>();
  if (host) allowedHosts.add(host.toLowerCase());
  try {
    allowedHosts.add(new URL(appBase).host.toLowerCase());
  } catch {
    // ignore malformed env
  }

  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      return allowedHosts.has(originHost);
    } catch {
      return false;
    }
  }

  if (referer) {
    try {
      const refererHost = new URL(referer).host.toLowerCase();
      return allowedHosts.has(refererHost);
    } catch {
      return false;
    }
  }

  // Require explicit fetch-site check when neither Origin nor Referer is provided
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  }

  return true;
}

export async function verifyTurnstileIfConfigured(
  token: string | undefined,
  remoteIp: string
): Promise<{ success: boolean; error?: string }> {
  const secret = getTurnstileSecretKey();
  if (!secret) {
    return { success: true };
  }
  if (!token || token.trim() === "") {
    return {
      success: false,
      error: "Please complete the human verification challenge.",
    };
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: token.trim(),
      remoteip: remoteIp,
    });
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      }
    );
    const data = (await res.json()) as { success?: boolean };
    if (!data.success) {
      return {
        success: false,
        error: "Human verification failed. Please retry.",
      };
    }
    return { success: true };
  } catch {
    return {
      success: false,
      error: "Unable to verify security challenge. Please retry.",
    };
  }
}

export function generateCsrfToken(): string {
  return crypto.randomBytes(32).toString("hex");
}
