
import { useEffect, useState } from "react";
import { ApiError } from "../api/http";
import { verifyPayment } from "../api/paymentApi";
import type { PaymentVerificationResult } from "../types/payment";

type VerificationState =
    | "loading"
    | "success"
    | "warning"
    | "error";

function PaymentCallback() {
    const reference = new URLSearchParams(window.location.search)
        .get("reference");
    const [state, setState] = useState<VerificationState>(
        reference ? "loading" : "error",
    );
    const [result, setResult] =
        useState<PaymentVerificationResult | null>(null);
    const [error, setError] = useState(
        reference ? "" : "No payment reference was provided.",
    );
    const [retryKey, setRetryKey] = useState(0);

    useEffect(() => {
        let cancelled = false;

        if (!reference) return;

        verifyPayment(reference)
            .then((data) => {
                if (cancelled) return;

                setResult(data);

                if (data.status === "paid" || data.status === "already_paid") {
                    setState("success");
                } else {
                    setState("warning");
                }
            })
            .catch((err: unknown) => {
                if (cancelled) return;

                setState("error");
                setError(
                    err instanceof ApiError
                        ? err.message
                        : "Could not verify your payment. Please try again.",
                );
            });

        return () => {
            cancelled = true;
        };
    }, [reference, retryKey]);

    const returnToChat = () => {
        window.location.assign("/");
    };

    return (
        <main className="flex min-h-dvh items-center justify-center bg-gray-50 p-5">
            <section className="w-full max-w-md rounded-2xl bg-white p-7 text-center shadow-sm">
                {state === "loading" && (
                    <>
                        <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-green-700" />
                        <h1 className="text-xl font-semibold">Verifying payment</h1>
                        <p className="mt-2 text-sm text-gray-500">
                            Please wait while we confirm your transaction.
                        </p>
                    </>
                )}

                {state === "success" && (
                    <>
                        <div className="mb-4 text-4xl text-green-600">✓</div>
                        <h1 className="text-xl font-semibold text-gray-900">
                            Payment successful!
                        </h1>
                        <p className="mt-2 text-sm text-gray-600">
                            {result?.message}
                        </p>
                        <p className="mt-4 text-sm font-medium">
                            Order: {result?.orderNumber}
                        </p>
                    </>
                )}

                {state === "warning" && (
                    <>
                        <div className="mb-4 text-4xl text-amber-500">!</div>
                        <h1 className="text-xl font-semibold">Payment needs attention</h1>
                        <p className="mt-2 text-sm text-gray-600">
                            {result?.message}
                        </p>
                        <p className="mt-4 text-sm font-medium">
                            Order: {result?.orderNumber}
                        </p>
                    </>
                )}

                {state === "error" && (
                    <>
                        <div className="mb-4 text-4xl text-red-500">!</div>
                        <h1 className="text-xl font-semibold">Verification unsuccessful</h1>
                        <p className="mt-2 text-sm text-gray-600">{error}</p>

                        <button
                            type="button"
                            onClick={() => {
                                setState("loading");
                                setError("");
                                setResult(null);
                                setRetryKey((key) => key + 1);
                            }}
                            className="mt-5 rounded-full border border-green-700 px-5 py-2 text-sm font-medium text-green-700 hover:bg-green-50"
                        >
                            Try verification again
                        </button>
                    </>
                )}

                {state !== "loading" && (
                    <button
                        type="button"
                        onClick={returnToChat}
                        className="mt-5 w-full rounded-full bg-green-700 px-5 py-3 text-sm font-medium text-white hover:bg-green-800"
                    >
                        Return to chat
                    </button>
                )}
            </section>
        </main>
    );
}

export default PaymentCallback;
