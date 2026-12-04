"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { AlertCircle, KeyRound, Lock, ShieldCheck, User } from "lucide-react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

export function AdminLoginForm({
  turnstileSiteKey,
}: {
  turnstileSiteKey?: string;
}) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [loading, setLoading] = useState(false);

  // MFA challenge state
  const [mfaStep, setMfaStep] = useState<{
    factorId: string;
    challengeId: string;
  } | null>(null);
  const [mfaCode, setMfaCode] = useState("");

  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const turnstileWidgetId = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCooldownSeconds((s) => (s > 1 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  useEffect(() => {
    if (
      turnstileSiteKey &&
      turnstileRef.current &&
      window.turnstile &&
      !turnstileWidgetId.current
    ) {
      turnstileWidgetId.current = window.turnstile.render(
        turnstileRef.current,
        {
          sitekey: turnstileSiteKey,
          callback: (token: string) => setTurnstileToken(token),
          "expired-callback": () => setTurnstileToken(""),
        }
      );
    }
  }, [turnstileSiteKey]);

  async function handleLoginSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (cooldownSeconds > 0) return;

    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
          turnstileToken: turnstileToken || undefined,
        }),
      });

      const data = (await res.json()) as {
        ok: boolean;
        error?: string;
        retryAfterSeconds?: number;
        mfaRequired?: boolean;
        factorId?: string;
        challengeId?: string;
        redirectUrl?: string;
      };

      if (res.status === 429) {
        const wait =
          data.retryAfterSeconds ||
          Number(res.headers.get("Retry-After") || "60");
        setCooldownSeconds(wait);
        setError(
          data.error ||
            `Too many failed attempts. Please wait ${wait} seconds.`
        );
        return;
      }

      if (!res.ok || !data.ok) {
        setError(data.error || "Invalid credentials.");
        if (window.turnstile && turnstileWidgetId.current) {
          window.turnstile.reset(turnstileWidgetId.current);
          setTurnstileToken("");
        }
        return;
      }

      if (data.mfaRequired && data.factorId && data.challengeId) {
        setMfaStep({
          factorId: data.factorId,
          challengeId: data.challengeId,
        });
        return;
      }

      router.replace(data.redirectUrl || "/admin/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleMfaSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!mfaStep) return;

    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/mfa/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          factorId: mfaStep.factorId,
          challengeId: mfaStep.challengeId,
          code: mfaCode.trim(),
        }),
      });

      const data = (await res.json()) as {
        ok: boolean;
        error?: string;
        redirectUrl?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error || "Invalid authenticator code.");
        return;
      }

      router.replace(data.redirectUrl || "/admin/dashboard");
      router.refresh();
    } catch {
      setError("Network error verifying MFA code.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {turnstileSiteKey && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
        />
      )}

      <div className="w-full max-w-md rounded-[28px] border-2 border-[#7298B5] bg-[#FFFCF8] p-7 shadow-[0_18px_45px_rgba(20,37,61,0.1)] sm:p-9">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="relative mb-3 h-20 w-20">
            <Image
              src="/images/logo.png"
              alt="Vigyan Tirtha Science Academy"
              fill
              sizes="80px"
              className="object-contain"
              priority
            />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#14253D]/8 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#14253D]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#6B9B72]" />
            Administrator Portal
          </span>
          <h1 className="mt-2 font-heading text-2xl font-extrabold text-[#14253D]">
            Vigyan Tirtha Admin Sign In
          </h1>
          <p className="mt-0.5 text-xs font-semibold text-[#7198B5]">
            Protected by server rate limiting &amp; role verification
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2 rounded-2xl border border-[#E35D5B]/50 bg-[#FDF0F0] px-4 py-3 text-xs font-bold text-[#9F2B2B]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {error}
              {cooldownSeconds > 0 && ` (${cooldownSeconds}s remaining)`}
            </span>
          </div>
        )}

        {!mfaStep ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="username"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[#14253D]"
              >
                Admin Username
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#7298B5]" />
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter admin username"
                  className="w-full rounded-xl border border-[#7298B5]/55 bg-white py-2.5 pl-10 pr-3.5 text-sm font-semibold text-[#14253D] focus:border-[#7298B5] focus:outline-none focus:ring-3 focus:ring-[#7298B5]/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[#14253D]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#7298B5]" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-xl border border-[#7298B5]/55 bg-white py-2.5 pl-10 pr-3.5 text-sm font-semibold text-[#14253D] focus:border-[#7298B5] focus:outline-none focus:ring-3 focus:ring-[#7298B5]/20"
                />
              </div>
            </div>

            {turnstileSiteKey && (
              <div className="flex justify-center pt-1">
                <div ref={turnstileRef} />
              </div>
            )}

            <button
              type="submit"
              disabled={loading || cooldownSeconds > 0}
              className="w-full cursor-pointer rounded-xl border-b-4 border-[#4B7B52] bg-[#6B9B72] py-3 font-heading text-base font-extrabold text-white shadow-md transition hover:bg-[#5E8D65] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {cooldownSeconds > 0
                ? `Locked (${cooldownSeconds}s)`
                : loading
                ? "Verifying..."
                : "Sign In to Dashboard"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleMfaSubmit} className="space-y-4">
            <div className="rounded-xl border border-[#6B9B72]/40 bg-[#6B9B72]/10 p-3 text-xs font-bold text-[#2E5E35]">
              Two-Factor Authentication is enabled. Enter the 6-digit code from
              your authenticator app.
            </div>
            <div>
              <label
                htmlFor="mfaCode"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[#14253D]"
              >
                6-Digit Authenticator Code
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#7298B5]" />
                <input
                  id="mfaCode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  placeholder="123456"
                  className="w-full rounded-xl border border-[#7298B5]/55 bg-white py-2.5 pl-10 pr-3.5 text-center font-mono text-lg font-bold tracking-[0.35em] text-[#14253D] focus:border-[#7298B5] focus:outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer rounded-xl border-b-4 border-[#4B7B52] bg-[#6B9B72] py-3 font-heading text-base font-extrabold text-white shadow-md transition hover:bg-[#5E8D65] disabled:opacity-60"
            >
              {loading ? "Verifying Code..." : "Verify & Continue"}
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-[#7298B5]/20 pt-4 text-center">
          <Link
            href="/"
            className="text-xs font-bold text-[#7198B5] hover:text-[#14253D] hover:underline"
          >
            &larr; Return to Student Registration Portal
          </Link>
        </div>
      </div>
    </>
  );
}
