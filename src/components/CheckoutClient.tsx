"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Home,
  Laptop,
  Lock,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { formatInrFromPaise } from "@/lib/pricing";

export interface CheckoutSummaryProps {
  registrationCode: string;
  accessToken?: string;
  studentName: string;
  board: string;
  standard: string;
  selectedSubjects: string[];
  learningMode: "online" | "offline";
  locationLabel: string;
  courseFeePaise: number | null;
  couponCode: string | null;
  discountPaise: number;
  finalAmountPaise: number | null;
  paymentStatus: string;
  hasPendingOrder: boolean;
}

interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
  };
  handler: (response: RazorpayHandlerResponse) => void;
  modal?: {
    ondismiss?: () => void;
  };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => {
      open: () => void;
      on: (
        event: string,
        handler: (resp: { error?: { description?: string } }) => void
      ) => void;
    };
  }
}

export function CheckoutClient(props: CheckoutSummaryProps) {
  const router = useRouter();
  const [courseFeePaise, setCourseFeePaise] = useState<number | null>(
    props.courseFeePaise
  );
  const [couponCode, setCouponCode] = useState<string | null>(props.couponCode);
  const [discountPaise, setDiscountPaise] = useState<number>(
    props.discountPaise
  );
  const [finalAmountPaise, setFinalAmountPaise] = useState<number | null>(
    props.finalAmountPaise
  );
  const [couponInput, setCouponInput] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponSuccess, setCouponSuccess] = useState<string | null>(null);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentStatusText, setPaymentStatusText] = useState<string | null>(
    null
  );
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Reconcile pending Razorpay order on page load/refresh
  useEffect(() => {
    if (props.hasPendingOrder && props.paymentStatus !== "paid") {
      fetch("/api/payment/reconcile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationCode: props.registrationCode,
          accessToken: props.accessToken,
        }),
      })
        .then((r) => r.json())
        .then((data: { ok?: boolean; status?: string }) => {
          if (data.ok && data.status === "paid") {
            const suffix = props.accessToken
              ? `?token=${encodeURIComponent(props.accessToken)}`
              : "";
            router.replace(
              `/checkout/${props.registrationCode}/success${suffix}`
            );
          }
        })
        .catch(() => {
          // ignore transient reconciliation network errors
        });
    }
  }, [
    props.hasPendingOrder,
    props.paymentStatus,
    props.registrationCode,
    props.accessToken,
    router,
  ]);

  async function handleApplyCoupon(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCouponError(null);
    setCouponSuccess(null);

    if (!couponInput.trim()) {
      setCouponError("Please enter a coupon code.");
      return;
    }

    setCouponLoading(true);
    try {
      const res = await fetch("/api/checkout/apply-coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationCode: props.registrationCode,
          couponCode: couponInput.trim(),
          accessToken: props.accessToken,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        error?: string;
        couponCode?: string;
        courseFeePaise?: number;
        discountPaise?: number;
        finalAmountPaise?: number;
      };

      if (!res.ok || !data.ok) {
        setCouponError(data.error || "Invalid coupon code.");
        return;
      }

      setCouponCode(data.couponCode || couponInput.trim().toUpperCase());
      if (typeof data.courseFeePaise === "number") {
        setCourseFeePaise(data.courseFeePaise);
      }
      if (typeof data.discountPaise === "number") {
        setDiscountPaise(data.discountPaise);
      }
      if (typeof data.finalAmountPaise === "number") {
        setFinalAmountPaise(data.finalAmountPaise);
      }
      setCouponSuccess(
        `Coupon ${data.couponCode} applied! You saved ${formatInrFromPaise(
          data.discountPaise || 0
        )}.`
      );
      setCouponInput("");
    } catch {
      setCouponError("Network error while validating coupon.");
    } finally {
      setCouponLoading(false);
    }
  }

  async function handlePayNow() {
    setPaymentError(null);
    setPaymentStatusText(null);

    if (!window.Razorpay) {
      setPaymentError(
        "Razorpay checkout script is still loading. Please wait a moment and try again."
      );
      return;
    }

    setPaymentLoading(true);
    try {
      const orderRes = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationCode: props.registrationCode,
          accessToken: props.accessToken,
        }),
      });

      const orderData = (await orderRes.json()) as {
        ok: boolean;
        error?: string;
        orderId?: string;
        amountPaise?: number;
        currency?: string;
        keyId?: string;
        prefill?: {
          name?: string;
          email?: string;
          contact?: string;
        };
      };

      if (
        !orderRes.ok ||
        !orderData.ok ||
        !orderData.orderId ||
        !orderData.keyId ||
        !orderData.amountPaise
      ) {
        setPaymentError(
          orderData.error || "Could not create Razorpay payment order."
        );
        setPaymentLoading(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amountPaise,
        currency: orderData.currency || "INR",
        name: "Vigyan Tirtha Science Academy",
        description: `${props.board} ${props.standard} (${
          props.learningMode === "online" ? "Online" : "Home Tuition"
        }) - ${props.registrationCode}`,
        order_id: orderData.orderId,
        prefill: orderData.prefill,
        theme: { color: "#6B9B72" },
        handler: async (response: RazorpayHandlerResponse) => {
          setPaymentStatusText("Verifying payment securely with Razorpay...");
          try {
            const verifyRes = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                registrationCode: props.registrationCode,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                accessToken: props.accessToken,
              }),
            });

            const verifyData = (await verifyRes.json()) as {
              ok: boolean;
              error?: string;
              redirectUrl?: string;
            };

            if (!verifyRes.ok || !verifyData.ok) {
              setPaymentError(
                verifyData.error ||
                  "Payment verification pending. Please contact support if amount was debited."
              );
              setPaymentStatusText(null);
              setPaymentLoading(false);
              return;
            }

            const suffix = props.accessToken
              ? `?token=${encodeURIComponent(props.accessToken)}`
              : "";
            router.push(
              `${
                verifyData.redirectUrl ||
                `/checkout/${props.registrationCode}/success`
              }${suffix}`
            );
          } catch {
            setPaymentError(
              "Unable to verify payment right now. Refresh this page to check status."
            );
            setPaymentStatusText(null);
            setPaymentLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setPaymentLoading(false);
            setPaymentStatusText(null);
          },
        },
      });

      rzp.on("payment.failed", (resp) => {
        setPaymentLoading(false);
        setPaymentStatusText(null);
        setPaymentError(
          resp.error?.description ||
            "Payment was declined or cancelled. You can retry safely."
        );
      });

      rzp.open();
    } catch {
      setPaymentError("Network error initializing checkout. Please retry.");
      setPaymentLoading(false);
    }
  }

  const isOfflineDiscussable =
    props.learningMode === "offline" &&
    (courseFeePaise === null || finalAmountPaise === null);

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
      />

      <div className="relative z-10 mx-auto max-w-3xl rounded-[28px] border-2 border-[#7298B5] bg-[#FFFCF8]/95 p-5 shadow-[0_14px_40px_rgba(20,37,61,0.08)] sm:p-8">
        {/* Registration Summary Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#7298B5]/25 pb-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#7198B5]">
              Registration ID
            </p>
            <p className="font-heading text-2xl font-extrabold text-[#14253D]">
              {props.registrationCode}
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold ${
              props.learningMode === "online"
                ? "bg-[#6B9B72]/15 text-[#3B6B42]"
                : "bg-[#F3CB68]/35 text-[#14253D]"
            }`}
          >
            {props.learningMode === "online" ? (
              <Laptop className="h-3.5 w-3.5" />
            ) : (
              <Home className="h-3.5 w-3.5" />
            )}
            {props.learningMode === "online"
              ? "Online Classes"
              : "Offline Home Tuition"}
          </span>
        </div>

        {/* Details Grid */}
        <dl className="mt-5 grid grid-cols-1 gap-4 rounded-2xl border border-[#7298B5]/30 bg-[#FFF8F0]/75 p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-[#7198B5]">
              Student Name
            </dt>
            <dd className="mt-0.5 font-extrabold text-[#14253D]">
              {props.studentName}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-[#7198B5]">
              Board &amp; Standard
            </dt>
            <dd className="mt-0.5 font-extrabold text-[#14253D]">
              {props.board} &bull; {props.standard}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-[#7198B5]">
              Selected Subjects
            </dt>
            <dd className="mt-0.5 font-bold text-[#14253D]">
              {props.selectedSubjects.join(", ")}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-[#7198B5]">
              Learning Mode &amp; Region
            </dt>
            <dd className="mt-0.5 font-bold text-[#14253D]">
              {props.learningMode === "online"
                ? "Online Classes"
                : "Offline Home Tuition"}{" "}
              ({props.locationLabel})
            </dd>
          </div>
        </dl>

        {/* Fee Breakdown or Offline Discussion Notice */}
        {isOfflineDiscussable ? (
          <div className="mt-6 space-y-4 rounded-2xl border-2 border-[#F3CB68] bg-[#FDF7E2] p-5">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#6B9B72]" />
              <div>
                <h3 className="font-heading text-xl font-extrabold text-[#14253D]">
                  Home Tuition Fee — To Be Discussed
                </h3>
                <p className="font-bengali mt-0.5 text-sm font-bold text-[#3B6B42]">
                  হোম টিউশন ফি — আলোচনার মাধ্যমে নির্ধারিত হবে
                </p>
                <p className="mt-1.5 text-sm font-medium text-[#14253D]/85">
                  Thank you! Your offline home tuition request for Shantipur has
                  been saved under Registration ID{" "}
                  <strong>{props.registrationCode}</strong>.
                </p>
                <p className="mt-2 text-sm text-[#14253D]/80">
                  Indicative fee: <strong>₹1,500/month</strong> (3 classes per
                  week &bull; Shantipur only &bull; Final fee negotiable).
                  Bipra Das Sir will contact the parent/guardian to discuss and
                  approve the final fee. Payment is permitted only after
                  administrator approval.
                </p>
              </div>
            </div>
            <div className="pt-1">
              <Link
                href="/"
                className="inline-block rounded-xl border border-[#7298B5] bg-white px-4 py-2 text-xs font-extrabold text-[#14253D] hover:bg-[#FFF8F0]"
              >
                Register Another Student
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {/* Coupon Code Box (Online course) */}
            {props.learningMode === "online" && (
              <div className="rounded-2xl border border-[#7298B5]/35 bg-[#FFF8F0]/70 p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm font-extrabold text-[#14253D]">
                  <span className="flex items-center gap-2">
                    <Tag className="h-4 w-4 text-[#6B9B72]" />
                    <span>
                      Promotional Coupon{" "}
                      <span className="font-bengali text-xs font-semibold text-[#14253D]/75">
                        / কুপন কোড
                      </span>
                    </span>
                  </span>
                  <span className="rounded-full bg-[#6B9B72]/15 px-2.5 py-0.5 text-[11px] font-extrabold text-[#2E5E35]">
                    Code VT05 &bull; 5% OFF
                  </span>
                </div>

                {couponCode ? (
                  <div className="flex items-center justify-between rounded-xl border border-[#6B9B72]/50 bg-[#6B9B72]/10 px-3.5 py-2.5 text-sm font-bold text-[#2E5E35]">
                    <span>
                      Coupon <strong>{couponCode}</strong> applied (
                      {formatInrFromPaise(discountPaise)} OFF)
                    </span>
                    <CheckCircle2 className="h-5 w-5 text-[#6B9B72]" />
                  </div>
                ) : (
                  <form
                    onSubmit={handleApplyCoupon}
                    className="flex flex-col gap-2.5 sm:flex-row"
                  >
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Enter Coupon Code"
                      aria-label="Enter Coupon Code"
                      className="flex-1 rounded-xl border border-[#7298B5]/55 bg-white px-3.5 py-2.5 text-sm font-bold uppercase text-[#14253D] placeholder:normal-case placeholder:font-medium placeholder:text-[#14253D]/45 focus:border-[#7298B5] focus:outline-none focus:ring-3 focus:ring-[#7298B5]/20"
                    />
                    <button
                      type="submit"
                      disabled={couponLoading}
                      className="cursor-pointer rounded-xl border-b-2 border-[#4F728D] bg-[#7298B5] px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#5E84A2] disabled:opacity-60"
                    >
                      {couponLoading ? "Checking..." : "Apply Coupon"}
                    </button>
                  </form>
                )}

                {couponError && (
                  <p
                    role="alert"
                    className="mt-2 flex items-center gap-1.5 text-xs font-bold text-[#C93B3B]"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {couponError}
                  </p>
                )}
                {couponSuccess && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-[#3B6B42]">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    {couponSuccess}
                  </p>
                )}
              </div>
            )}

            {/* Pricing Summary Table */}
            <div className="space-y-2.5 rounded-2xl border border-[#7298B5]/40 bg-white p-5">
              <div className="flex items-center justify-between text-sm font-semibold text-[#14253D]/80">
                <span>
                  Original Fee (
                  {props.learningMode === "online"
                    ? "One-time • 1 Academic Session • 5 Days/Week"
                    : "Approved Home Tuition Fee • 3 Classes/Week"}
                  )
                </span>
                <span className="font-bold text-[#14253D]">
                  {formatInrFromPaise(courseFeePaise || 0)}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm font-semibold text-[#14253D]/80">
                <span>
                  {couponCode ? `${couponCode} Discount (5%)` : "Coupon Discount"}
                </span>
                <span className="font-bold text-[#3B6B42]">
                  {discountPaise > 0
                    ? `- ${formatInrFromPaise(discountPaise)}`
                    : formatInrFromPaise(0)}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-[#7298B5]/25 pt-3">
                <span className="font-heading text-lg font-extrabold text-[#14253D]">
                  Final Amount Payable
                </span>
                <span className="font-heading text-2xl font-extrabold text-[#14253D]">
                  {formatInrFromPaise(finalAmountPaise || 0)}
                </span>
              </div>
            </div>

            {paymentError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-2xl border border-[#E35D5B]/50 bg-[#FDF0F0] px-4 py-3 text-sm font-bold text-[#9F2B2B]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{paymentError}</span>
              </div>
            )}

            {paymentStatusText && (
              <div className="rounded-2xl border border-[#6B9B72]/50 bg-[#6B9B72]/10 px-4 py-3 text-sm font-bold text-[#2E5E35]">
                {paymentStatusText}
              </div>
            )}

            <div className="flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={handlePayNow}
                disabled={paymentLoading}
                className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl border-b-4 border-[#4B7B52] bg-[#6B9B72] px-6 py-4 font-heading text-lg font-extrabold text-white shadow-md transition hover:bg-[#5E8D65] active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <CreditCard className="h-5 w-5" />
                {paymentLoading
                  ? "Opening Secure Checkout..."
                  : `PAY NOW / PAY ADMISSION FEE (${formatInrFromPaise(
                      finalAmountPaise || 0
                    )})`}
              </button>

              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#14253D]/70">
                <Lock className="h-3.5 w-3.5 text-[#6B9B72]" />
                Secured by Razorpay &bull; UPI, Cards, NetBanking &amp; Wallets
                supported
              </p>
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#14253D]/60">
                <ShieldCheck className="h-3.5 w-3.5 text-[#7298B5]" />
                Admission is confirmed only after verified server payment
                confirmation.
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
