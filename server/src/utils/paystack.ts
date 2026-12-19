import { env } from "../config/env";
import type {
  PaystackInitializeResponse,
  PaystackVerifyResponse,
} from "../types/payment";
import createError from "./createError";

const PAYSTACK_BASE_URL = "https://api.paystack.co";

interface PaystackApiResponse<T> {
  status: boolean;
  message: string;
  data: T;
}

const paystackRequest = async <T>(
  endpoint: string,
  options: RequestInit,
): Promise<T> => {
  let response: Response;

  try {
    response = await fetch(`${PAYSTACK_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${env.paystackSecretKey}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw createError(
      "Could not connect to the payment provider. Please try again.",
      502,
    );
  }

  let result: PaystackApiResponse<T>;

  try {
    result = (await response.json()) as PaystackApiResponse<T>;
  } catch {
    throw createError("Invalid response from the payment provider.", 502);
  }

  if (!response.ok || !result.status) {
    throw createError(
      result.message || "Payment provider request failed.",
      502,
    );
  }

  return result.data;
};

/** Initializes a Paystack transaction. Amount must be in kobo. */
export const initializePaystackTransaction = (
  email: string,
  amount: number,
  reference: string,
  orderNumber: string,
): Promise<PaystackInitializeResponse> =>
  paystackRequest<PaystackInitializeResponse>("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email,
      amount,
      reference,
      currency: "NGN",
      callback_url: env.paystackCallbackUrl,
      metadata: {
        orderNumber,
      },
    }),
  });

/** Verifies a transaction using its Paystack reference. */
export const verifyPaystackTransaction = (
  reference: string,
): Promise<PaystackVerifyResponse> =>
  paystackRequest<PaystackVerifyResponse>(
    `/transaction/verify/${encodeURIComponent(reference)}`,
    { method: "GET" },
  );
