
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import PaymentCallback from "./pages/PaymentCallback";

const isPaymentCallback =
  window.location.pathname === "/payment/callback";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {isPaymentCallback ? <PaymentCallback /> : <App />}
  </StrictMode>,
);
