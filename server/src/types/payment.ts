export interface PaystackInitializeResponse {
  authorization_url: string;
  access_code: string;
  reference: string;
}

export interface PaystackVerifyResponse {
  id: number;
  status: string;
  reference: string;
  amount: number;
  currency: string;
  paid_at: string | null;
}

export interface InitializePaymentResult {
  authorizationUrl: string;
  reference: string;
  orderNumber: string;
}
