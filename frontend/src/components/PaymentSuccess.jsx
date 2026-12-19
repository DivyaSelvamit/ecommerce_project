import { useEffect, useState } from "react";
import API from "../services/api";

function PaymentSuccess({ onPaymentVerified }) {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    const verifyPayment = async () => {
      const sessionId = new URLSearchParams(
        window.location.search
      ).get("session_id");

      if (!sessionId) {
        setStatus("error");
        return;
      }

      try {
        const response = await API.get("verify-payment/", {
          params: {
            session_id: sessionId
          }
        });

        if (response.data.payment_status === "paid") {
          onPaymentVerified();
          setStatus("success");
        } else {
          setStatus("pending");
        }
      } catch (error) {
        console.error("Payment verification failed:", error);
        setStatus("error");
      }
    };

    verifyPayment();
  }, [onPaymentVerified]);

  return (
    <div className="payment-success">
      <div className="success-card">

        {status === "checking" && (
          <h2>Verifying your payment...</h2>
        )}

        {status === "success" && (
          <>
            <div className="success-icon">✓</div>

            <h1>Payment Successful!</h1>

            <p>
              Thank you for shopping with StyleNest.
            </p>

            <p>Your payment has been confirmed.</p>

            <button
              onClick={() => {
                window.location.href = "/";
              }}
            >
              Continue Shopping
            </button>
          </>
        )}

        {status === "pending" && (
          <h2>Your payment is still processing.</h2>
        )}

        {status === "error" && (
          <h2>Unable to verify your payment.</h2>
        )}

      </div>
    </div>
  );
}

export default PaymentSuccess;