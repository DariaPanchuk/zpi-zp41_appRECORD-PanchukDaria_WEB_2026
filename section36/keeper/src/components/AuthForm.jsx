import { useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE;

function AuthForm({ onAuthSuccess }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch(`${API_BASE}/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Auth failed");
        return;
      }

      onAuthSuccess(data.user);
    } catch (err) {
      setError("No connection to the server.");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container d-flex justify-content-center align-items-center flex-grow-1 py-5">
      <div
        className="card shadow-sm border-0"
        style={{ width: "100%", maxWidth: "400px" }}
      >
        <div className="card-body p-4">
          <div className="text-center mb-4">
            <h2 className="fw-bold mt-2">
              {mode === "login" ? "Login to Keeper" : "Register"}
            </h2>
          </div>

          {error && (
            <div className="alert alert-danger py-2" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Username</label>
              <input
                type="text"
                className="form-control"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
              />
            </div>

            <div className="mb-4">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={4}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
              />
            </div>

            <button
              type="submit"
              className="btn btn-warning w-100 fw-semibold"
              disabled={submitting}
            >
              {submitting
                ? "Waiting..."
                : mode === "login"
                  ? "Login"
                  : "Register"}
            </button>
          </form>

          <div className="text-center mt-3">
            <small className="text-muted">
              {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
              <button
                type="button"
                className="btn btn-link btn-sm p-0 align-baseline"
                onClick={() => {
                  setMode(mode === "login" ? "register" : "login");
                  setError(null);
                }}
              >
                {mode === "login" ? "Register" : "Login"}
              </button>
            </small>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthForm;
