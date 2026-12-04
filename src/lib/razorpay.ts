import "server-only";
import Razorpay from "razorpay";
import { getRazorpayConfig } from "@/lib/env";

export function getRazorpayClient() {
  const { keyId, keySecret } = getRazorpayConfig();
  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}

export interface RazorpayOrderCreateParams {
  amountPaise: number;
  receipt: string;
  notes: Record<string, string>;
}

export async function createRazorpayOrder(params: RazorpayOrderCreateParams) {
  const client = getRazorpayClient();
  const order = await client.orders.create({
    amount: params.amountPaise,
    currency: "INR",
    receipt: params.receipt,
    notes: params.notes,
  });
  return order;
}

export async function fetchRazorpayPayment(paymentId: string) {
  const client = getRazorpayClient();
  return client.payments.fetch(paymentId);
}

export async function fetchRazorpayOrder(orderId: string) {
  const client = getRazorpayClient();
  return client.orders.fetch(orderId);
}
