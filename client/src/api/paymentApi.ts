import { apiRequest } from "./http";
import type { PaymentVerificationResult } from "../types/payment";

export async function verifyPayment(
  reference: string,
): Promise<PaymentVerificationResult> {
  const data = await apiRequest<PaymentVerificationResult>(
    "/api/payments/verify",
    {
      method: "POST",
      body: JSON.stringify({ reference }),
    },
  );

  return data;
}
