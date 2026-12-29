import { useState } from "react";

function Login({ onLogin, onCancel, onRegister, onForgotPassword, isCheckoutLogin = false }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin({ email, password });
  };

  return (
    <section className="auth-section">
      <div className="auth-container">

        <h2>Welcome Back!</h2>

        <p className="auth-subtitle">
          Login to continue shopping with StyleNest.
        </p>

        <form onSubmit={handleSubmit} className="auth-form">

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <div className="password-wrapper">
            <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
            />

            <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
            >
                {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <button
            type="button"
            className="forgot-password-link"
            onClick={onForgotPassword}
            >
            Forgot Password?
          </button>
          <button type="submit" className="auth-btn">
            Login
          </button>

        </form>

        <p className="auth-switch">
          Don't have an account?{" "}
          <button
            type="button"
            className="auth-link"
            onClick={onRegister}
          >
            Register Here
          </button>
        </p>

        <button
          type="button"
          className="auth-back-btn"
          onClick={onCancel}
        >
          {isCheckoutLogin
            ? "← Back to Checkout"
            : "← Continue Shopping"}
        </button>

      </div>
    </section>
  );
}

export default Login;
