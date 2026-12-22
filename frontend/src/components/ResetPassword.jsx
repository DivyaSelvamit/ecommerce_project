import { useState } from "react";
import API from "../services/api";

function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const params = new URLSearchParams(window.location.search);

  const uid = params.get("uid");
  const token = params.get("token");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      await API.get("csrf/");

      await API.post("reset-password/", {
        uid,
        token,
        password,
        confirm_password: confirmPassword,
      });

      setSuccess(true);
      setMessage("Password reset successful!");

    } catch (error) {
      const errorMessage = error.response?.data?.error;

      setMessage(
        Array.isArray(errorMessage)
          ? errorMessage.join(" ")
          : errorMessage || "Unable to reset password."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-section">
      <div className="auth-container">

        <h2>Reset Password</h2>

        {!uid || !token ? (
          <p className="auth-error">
            Invalid reset link.
          </p>
        ) : success ? (
          <>
            <p className="auth-message">{message}</p>

            <a href="/" className="auth-back-btn">
              Return to StyleNest
            </a>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form">

            <label htmlFor="new-password">
              New Password
            </label>

            <input
              id="new-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />

            <label htmlFor="confirm-new-password">
              Confirm Password
            </label>

            <input
              id="confirm-new-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            {message && (
              <p className="auth-error" role="alert">
                {message}
              </p>
            )}

            <button
              type="submit"
              className="auth-btn"
              disabled={loading}
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>

          </form>
        )}

      </div>
    </section>
  );
}

export default ResetPassword;