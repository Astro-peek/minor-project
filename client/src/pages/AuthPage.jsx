import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, KeyRound, UserCheck, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState("login"); // login | register
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [stateName, setStateName] = useState("Madhya Pradesh");
  const [occupation, setOccupation] = useState("farmer");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const user =
        mode === "login"
          ? await login({ email, password })
          : await register({
              name,
              email,
              password,
              profile: { state: stateName, occupation },
            });
      navigate(user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const quickDemoLogin = async (demoEmail, demoPassword) => {
    setError("");
    setBusy(true);
    try {
      const user = await login({ email: demoEmail, password: demoPassword });
      navigate(user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)", display: "flex", flexDirection: "column" }}>
      <div className="tricolor-hairline" />

      <div className="container-editorial" style={{ paddingTop: 24, paddingBottom: 48, flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ marginBottom: 20 }}>
          <Link to="/" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13.5, fontWeight: 600, color: "var(--ink-secondary)" }}>
            <ArrowLeft size={15} />
            <span>Back to CivicShield Gazette</span>
          </Link>
        </div>

        <div
          className="auth-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 440px",
            gap: 32,
            alignItems: "stretch",
          }}
        >
          {/* Editorial Info Column */}
          <div className="sheet-muted" style={{ padding: 32, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 24 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--saffron)", marginBottom: 8 }}>
                JanSeva Authentication
              </div>
              <h1 className="font-display" style={{ margin: "0 0 12px", fontSize: 34, fontWeight: 600, lineHeight: 1.12 }}>
                Citizen Passbook & Officer Scrutiny Access
              </h1>
              <p style={{ margin: 0, fontSize: 14.5, color: "var(--ink-secondary)", lineHeight: 1.6 }}>
                Sign in with your citizen account to run the 35-scheme eligibility engine, upload verification documents,
                and monitor officer SLA timers—or inspect the Nodal Officer Scrutiny Desk.
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--ink-muted)" }}>
                Instant Demo Accounts (Seeded in MongoDB)
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => quickDemoLogin("ashish@civicshield.in", "Citizen@123")}
                className="sheet"
                style={{
                  padding: 16,
                  textAlign: "left",
                  cursor: "pointer",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <UserCheck size={20} color="var(--verdigris)" />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>Citizen Demo · Ashish Sahu</div>
                    <div className="font-mono-num" style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                      ashish@civicshield.in · Farmer · 3 active applications
                    </div>
                  </div>
                </div>
                <span className="stamp stamp-verdigris">Enter →</span>
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => quickDemoLogin("admin@civicshield.in", "Admin@123")}
                className="sheet"
                style={{
                  padding: 16,
                  textAlign: "left",
                  cursor: "pointer",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <ShieldCheck size={20} color="var(--saffron)" />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>Nodal Officer / Admin · Smt. Priya Sharma</div>
                    <div className="font-mono-num" style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                      admin@civicshield.in · Approve stages & resolve vigilance tickets
                    </div>
                  </div>
                </div>
                <span className="stamp stamp-saffron">Enter →</span>
              </button>
            </div>
          </div>

          {/* Auth Form Sheet */}
          <div className="sheet" style={{ padding: 28 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, padding: 4, borderRadius: 10, background: "var(--paper-warm)", marginBottom: 22 }}>
              {[
                ["login", "Sign In"],
                ["register", "Create Citizen ID"],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setMode(key);
                    setError("");
                  }}
                  style={{
                    padding: "9px 10px",
                    borderRadius: 7,
                    border: "none",
                    cursor: "pointer",
                    fontSize: 13,
                    fontWeight: 700,
                    background: mode === key ? "var(--surface)" : "transparent",
                    color: mode === key ? "var(--ink)" : "var(--ink-muted)",
                    boxShadow: mode === key ? "0 1px 3px rgba(19,27,46,0.08)" : "none",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {mode === "register" && (
                <div>
                  <label className="field-label">Full Legal Name</label>
                  <input
                    className="field-input"
                    required
                    placeholder="e.g. Sunita Devi"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              )}

              <div>
                <label className="field-label">Email Address</label>
                <input
                  type="email"
                  className="field-input"
                  required
                  placeholder="name@example.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="field-label">Password</label>
                <input
                  type="password"
                  className="field-input"
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {mode === "register" && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <div>
                    <label className="field-label">Occupation</label>
                    <select className="field-select" value={occupation} onChange={(e) => setOccupation(e.target.value)}>
                      <option value="farmer">Farmer</option>
                      <option value="student">Student</option>
                      <option value="unemployed">Unemployed</option>
                      <option value="homemaker">Homemaker</option>
                      <option value="self">Self-Employed</option>
                      <option value="salaried">Salaried</option>
                    </select>
                  </div>
                  <div>
                    <label className="field-label">State</label>
                    <input className="field-input" value={stateName} onChange={(e) => setStateName(e.target.value)} />
                  </div>
                </div>
              )}

              {error && (
                <div style={{ padding: "10px 12px", borderRadius: 8, background: "var(--crimson-soft)", border: "1px solid var(--crimson-border)", color: "var(--crimson)", fontSize: 13 }}>
                  {error}
                </div>
              )}

              <button type="submit" className="btn btn-primary" disabled={busy} style={{ marginTop: 4 }}>
                <KeyRound size={15} />
                <span>{busy ? "Authenticating..." : mode === "login" ? "Sign In to Ledger" : "Register Citizen Account"}</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 860px) {
          .auth-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
