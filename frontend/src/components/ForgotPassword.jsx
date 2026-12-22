import { useState } from "react";
import API from "../services/api";

function ForgotPassword({ onBack }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      await API.get("csrf/");

      const response = await API.post("forgot-password/", {
        email,
      });

      setMessage(response.data.message);

    } catch (error) {
      console.error("Password reset request failed:", error);

      setMessage(
        "Unable to process your request. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-section">
      <div className="auth-container">

        <h2>Forgot Password?</h2>

        <p className="auth-subtitle">
          Enter your registered email address to reset your password.
        </p>

        <form onSubmit={handleSubmit} className="auth-form">

          <label htmlFor="forgot-email">
            Email Address
          </label>

          <input
            id="forgot-email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button
            type="submit"
            className="auth-btn"
            disabled={loading}
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>

        </form>

        {message && (
          <p className="auth-message" role="status">
            {message}
          </p>
        )}

        <button
          type="button"
          className="auth-back-btn"
          onClick={onBack}
        >
          Back to Login
        </button>

      </div>
    </section>
  );
}

export default ForgotPassword;