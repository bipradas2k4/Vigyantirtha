import crypto from "crypto";
import { describe, expect, it, vi } from "vitest";
import {
  calculatePercentageDiscountPaise,
  formatInrFromPaise,
} from "@/lib/pricing";

vi.mock("server-only", () => ({}));

process.env.CHECKOUT_SESSION_SECRET =
  "test_checkout_secret_32_bytes_minimum_length_123456";
process.env.APP_BASE_URL = "https://vigyantirtha.vercel.app";

describe("Pricing & Cryptographic Security", () => {
  it("calculates VT05 5% discount accurately in integer paise for ₹499.00", () => {
    const result = calculatePercentageDiscountPaise(49900, 5);
    expect(result.originalFeePaise).toBe(49900);
    expect(result.discountPaise).toBe(2495);
    expect(result.finalAmountPaise).toBe(47405);
    expect(formatInrFromPaise(result.originalFeePaise)).toContain("499.00");
    expect(formatInrFromPaise(result.discountPaise)).toContain("24.95");
    expect(formatInrFromPaise(result.finalAmountPaise)).toContain("474.05");
  });

  it("verifies HMAC checkout tokens and rejects tampered tokens", async () => {
    const { signCheckoutAccessToken, verifyCheckoutAccessToken } = await import(
      "@/lib/security"
    );
    const token = signCheckoutAccessToken("VT2026-ABCD1234");
    expect(verifyCheckoutAccessToken("VT2026-ABCD1234", token)).toBe(true);
    expect(verifyCheckoutAccessToken("VT2026-OTHER999", token)).toBe(false);
    expect(verifyCheckoutAccessToken("VT2026-ABCD1234", "invalid_token")).toBe(
      false
    );
  });

  it("verifies Razorpay checkout and webhook HMAC-SHA256 signatures strictly", async () => {
    const { verifyRazorpayCheckoutSignature, verifyRazorpayWebhookSignature } =
      await import("@/lib/security");

    const keySecret = "rzp_test_secret_12345";
    const orderId = "order_Test123";
    const paymentId = "pay_Test456";
    const validSig = crypto
      .createHmac("sha256", keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    expect(
      verifyRazorpayCheckoutSignature({
        orderId,
        paymentId,
        signature: validSig,
        keySecret,
      })
    ).toBe(true);

    expect(
      verifyRazorpayCheckoutSignature({
        orderId,
        paymentId,
        signature: validSig.replace(/^./, validSig[0] === "a" ? "b" : "a"),
        keySecret,
      })
    ).toBe(false);

    const webhookSecret = "whsec_test_999";
    const rawBody = JSON.stringify({ event: "payment.captured" });
    const validWebhookSig = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    expect(
      verifyRazorpayWebhookSignature({
        rawBody,
        signature: validWebhookSig,
        webhookSecret,
      })
    ).toBe(true);

    expect(
      verifyRazorpayWebhookSignature({
        rawBody: rawBody + " ",
        signature: validWebhookSig,
        webhookSecret,
      })
    ).toBe(false);
  });
});
