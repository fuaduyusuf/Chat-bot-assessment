import "dotenv/config";

const required = (name: string): string => {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
};

export const env = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: required("MONGO_URI"),
  paystackSecretKey: required("PAYSTACK_SECRET_KEY"),
  paystackCallbackUrl: required("PAYSTACK_CALLBACK_URL"),
  clientUrl: required("CLIENT_URL"),
};
