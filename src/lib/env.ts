import "server-only";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === "") {
    throw new Error(`Missing required server environment variable: ${name}`);
  }
  return value.trim();
}

export function getServerSupabaseConfig() {
  return {
    url: requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    publishableKey: requireEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    secretKey: requireEnv("SUPABASE_SECRET_KEY"),
  };
}

export function getRazorpayConfig() {
  return {
    keyId: requireEnv("RAZORPAY_KEY_ID"),
    keySecret: requireEnv("RAZORPAY_KEY_SECRET"),
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || "",
  };
}

export function getAdminAuthEnv() {
  return {
    adminEmail: requireEnv("ADMIN_AUTH_EMAIL").toLowerCase(),
    adminUsername: (process.env.ADMIN_LOGIN_USERNAME?.trim() || "bipradas").toLowerCase(),
  };
}

export function getAppBaseUrl(): string {
  return (
    process.env.APP_BASE_URL?.trim().replace(/\/$/, "") ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")
  );
}

export function getCheckoutSessionSecret(): string {
  const configured = process.env.CHECKOUT_SESSION_SECRET?.trim();
  if (configured && configured.length >= 32) {
    return configured;
  }
  // Deterministic fallback derived from server-only secret only when running in environments
  // where CHECKOUT_SESSION_SECRET was not separately set, without hardcoding any secret.
  const fallbackSeed = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!fallbackSeed) {
    throw new Error(
      "Missing CHECKOUT_SESSION_SECRET (and no SUPABASE_SECRET_KEY fallback available)."
    );
  }
  return fallbackSeed;
}

export function getTurnstileSecretKey(): string | null {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  return secret ? secret : null;
}
