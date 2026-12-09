import React, { useState } from "react";
import { X, ShieldCheck, KeyRound, CheckCircle2 } from "lucide-react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function DigiLockerModal({ open, onClose, onVerified }) {
  const { user, setUser } = useAuth();
  const [step, setStep] = useState(1);
  const [aadhaar, setAadhaar] = useState("482910493827");
  const [otp, setOtp] = useState("482910");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const handleSendOtp = (e) => {
    e.preventDefault();
    setError("");
    if (aadhaar.replace(/\D/g, "").length !== 12) {
      setError("Enter a valid 12-digit Aadhaar number.");
      return;
    }
    setStep(2);
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await api.verifyDigiLocker({ aadhaarNumber: aadhaar, otp });
      setUser(res.user);
      setStep(3);
      if (onVerified) onVerified(res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 80,
        background: "rgba(19, 27, 46, 0.55)",
        backdropFilter: "blur(4px)",
        display: "grid",
        placeItems: "center",
        padding: 18,
      }}
      onClick={onClose}
    >
      <div className="sheet rise-in" style={{ width: "100%", maxWidth: 440, padding: 26, position: "relative" }} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          style={{ position: "absolute", top: 16, right: 16, background: "none", border: "none", cursor: "pointer", color: "var(--ink-muted)" }}
        >
          <X size={18} />
        </button>

        <div style={{ display: "flex", gap: 6, marginBottom: 18 }}>
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              style={{
                flex: 1,
                height: 4,
                borderRadius: 99,
                background: step >= s ? "var(--verdigris)" : "var(--paper-warm)",
              }}
            />
          ))}
        </div>

        {step === 1 && (
          <form onSubmit={handleSendOtp}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <ShieldCheck size={22} color="var(--cobalt)" />
              <h3 className="font-display" style={{ margin: 0, fontSize: 22 }}>DigiLocker e-KYC</h3>
            </div>
            <p style={{ margin: "0 0 18px", fontSize: 13.5, color: "var(--ink-secondary)" }}>
              Verify your 12-digit Aadhaar to pull verified income & domicile credentials into your CivicShield folio.
            </p>
            <label className="field-label">Aadhaar Number (12 Digits)</label>
            <input
              className="field-input font-mono-num"
              value={aadhaar}
              onChange={(e) => setAadhaar(e.target.value)}
              maxLength={14}
              placeholder="XXXX XXXX XXXX"
            />
            {error && <div style={{ color: "var(--crimson)", fontSize: 12.5, marginTop: 8 }}>{error}</div>}
            <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: 16 }}>
              Request Verification OTP
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <KeyRound size={22} color="var(--saffron)" />
              <h3 className="font-display" style={{ margin: 0, fontSize: 22 }}>Enter 6-Digit OTP</h3>
            </div>
            <p style={{ margin: "0 0 18px", fontSize: 13.5, color: "var(--ink-secondary)" }}>
              Demo sandbox OTP is pre-filled for instant verification against your MongoDB citizen record.
            </p>
            <label className="field-label">One-Time Password</label>
            <input
              className="field-input font-mono-num"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              maxLength={6}
              placeholder="000000"
            />
            {error && <div style={{ color: "var(--crimson)", fontSize: 12.5, marginTop: 8 }}>{error}</div>}
            <button type="submit" className="btn btn-saffron" disabled={busy} style={{ width: "100%", marginTop: 16 }}>
              {busy ? "Verifying with DigiLocker..." : "Verify & Sync Profile"}
            </button>
          </form>
        )}

        {step === 3 && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <CheckCircle2 size={24} color="var(--verdigris)" />
              <h3 className="font-display" style={{ margin: 0, fontSize: 22, color: "var(--verdigris)" }}>
                KYC Synced Successfully
              </h3>
            </div>
            <p style={{ margin: "0 0 16px", fontSize: 13.5, color: "var(--ink-secondary)" }}>
              Your Aadhaar-seeded attributes are verified and stored on your CivicShield profile.
            </p>
            <div className="sheet-muted" style={{ padding: 14, display: "grid", gap: 8, marginBottom: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                <span style={{ color: "var(--ink-muted)" }}>Citizen Name</span>
                <strong>{user?.name}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                <span style={{ color: "var(--ink-muted)" }}>Aadhaar Masked</span>
                <strong className="font-mono-num">XXXX-XXXX-{user?.profile?.aadhaarLast4 || "3827"}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                <span style={{ color: "var(--ink-muted)" }}>State / Category</span>
                <strong>{user?.profile?.state} · {user?.profile?.category?.toUpperCase()}</strong>
              </div>
            </div>
            <button type="button" className="btn btn-primary" style={{ width: "100%" }} onClick={onClose}>
              Continue to Scheme Matching
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
