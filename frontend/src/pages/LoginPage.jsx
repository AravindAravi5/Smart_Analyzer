import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { loginUser } from "../api";

function LoginPage({ onLogin, token }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    const { ok, data } = await loginUser(formData);

    if (!ok) {
      setError(data.message || "Login failed.");
      setLoading(false);
      return;
    }

    onLogin({ token: data.token, user: data.user });
    setLoading(false);
    navigate("/dashboard", { replace: true });
  };

  return (
    <div className="auth-layout">
      <div className="hero-panel">
        <span className="badge">Smart AI Log Analyzer</span>
        <h1 className="bg-gradient-to-r from-sky-700 via-cyan-500 to-emerald-500 bg-clip-text text-transparent">
          Secure monitoring for your server logs.
        </h1>
        <p>
          Upload log files, detect anomaly spikes, identify repeated issues, and review everything from
          one clean dashboard.
        </p>
      </div>

      <form className="auth-card" onSubmit={handleSubmit}>
        <h2 className="text-2xl font-semibold text-slate-800">Login</h2>
        <p className="muted">Access your protected analysis dashboard.</p>

        <label>
          Email
          <input
            type="email"
            name="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </label>

        {error ? <div className="alert error">{error}</div> : null}

        <button
          type="submit"
          className="primary-button bg-gradient-to-r from-sky-700 via-cyan-600 to-emerald-500"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Login"}
        </button>

        <p className="form-footer">
          New user? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </div>
  );
}

export default LoginPage;
