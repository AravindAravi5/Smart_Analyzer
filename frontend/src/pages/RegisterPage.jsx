import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { registerUser } from "../api";

function RegisterPage({ onRegister, token }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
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

    const { ok, data } = await registerUser(formData);

    if (!ok) {
      setError(data.message || "Registration failed.");
      setLoading(false);
      return;
    }

    onRegister({ token: data.token, user: data.user });
    setLoading(false);
    navigate("/dashboard", { replace: true });
  };

  return (
    <div className="auth-layout">
      <div className="hero-panel">
        <span className="badge">Production-Style Demo</span>
        <h1 className="bg-gradient-to-r from-sky-700 via-cyan-500 to-emerald-500 bg-clip-text text-transparent">
          Build confidence with a clean full-stack workflow.
        </h1>
        <p>
          This starter includes JWT authentication, file uploads, a MongoDB-backed dashboard, and simple
          smart analysis logic.
        </p>
      </div>

      <form className="auth-card" onSubmit={handleSubmit}>
        <h2 className="text-2xl font-semibold text-slate-800">Register</h2>
        <p className="muted">Create your account to start analyzing logs.</p>

        <label>
          Name
          <input
            type="text"
            name="name"
            placeholder="Your full name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </label>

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
            placeholder="Create a password"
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
          {loading ? "Creating account..." : "Register"}
        </button>

        <p className="form-footer">
          Already registered? <Link to="/login">Login here</Link>
        </p>
      </form>
    </div>
  );
}

export default RegisterPage;
