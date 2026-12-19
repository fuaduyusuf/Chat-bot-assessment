export type PaymentVerificationStatus =
  | "paid"
  | "already_paid"
  | "duplicate_payment"
  | "manual_review";

export interface PaymentVerificationResult {
  status: PaymentVerificationStatus;
  orderNumber: string;
  message: string;
}
