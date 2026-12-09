import React, { useState } from "react";
import { X, ShieldAlert, CheckCircle2 } from "lucide-react";
import { api } from "../services/api";

const TYPES = [
  { id: "bribe", label: "Bribe Demanded", labelHi: "रिश्वत की माँग" },
  { id: "delay", label: "Unexplained SLA Delay", labelHi: "अनावश्यक देरी" },
  { id: "doc_reject", label: "Unfair Document Rejection", labelHi: "दस्तावेज़ अस्वीकृति" },
  { id: "harassment", label: "Harassment / Misconduct", labelHi: "उत्पीड़न / कदाचार" },
];

export default function ComplaintModal({ open, onClose, application, onCreated }) {
  const [complaintType, setComplaintType] = useState("delay");
  const [description, setDescription] = useState("");
  const [bribeAmount, setBribeAmount] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [createdTicket, setCreatedTicket] = useState(null);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!description.trim()) {
      setError("Please describe what happened so the vigilance desk can act.");
      return;
    }

    setBusy(true);
    try {
      const res = await api.createComplaint({
        applicationId: application?._id || null,
        schemeName: application?.schemeName || "General Welfare Grievance",
        officerName: application?.officer?.name || "Assigned Nodal Officer",
        officerBadgeId: application?.officer?.badgeId || "N/A",
        department: application?.officer?.department || "District Welfare Cell",
        complaintType,
        description,
        bribeAmount: complaintType === "bribe" && bribeAmount ? Number(bribeAmount) : null,
        isAnonymous,
        complainantPhone: phone,
      });
      setCreatedTicket(res.complaint);
      if (onCreated) onCreated(res.complaint);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const resetAndClose = () => {
    setCreatedTicket(null);
    setDescription("");
    setBribeAmount("");
    setError("");
    onClose();
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 85,
        background: "rgba(19, 27, 46, 0.58)",
        backdropFilter: "blur(4px)",
        display: "grid",
        placeItems: "center",
        padding: 18,
      }}
      onClick={resetAndClose}
    >
      <div className="sheet rise-in" style={{ width: "100%", maxWidth: 520, maxHeight: "90vh", overflowY: "auto", padding: 24, position: "relative" }} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={resetAndClose}
          style={{ position: "absolute", top: 16, right: 16, background: "none", border: "none", cursor: "pointer", color: "var(--ink-muted)" }}
        >
          <X size={18} />
        </button>

        {createdTicket ? (
          <div style={{ textAlign: "center", padding: "12px 6px" }}>
            <CheckCircle2 size={38} color="var(--verdigris)" style={{ marginBottom: 10 }} />
            <h3 className="font-display" style={{ margin: "0 0 6px", fontSize: 24 }}>Vigilance Ticket Filed</h3>
            <p style={{ margin: "0 0 16px", fontSize: 13.5, color: "var(--ink-secondary)" }}>
              Your grievance has been recorded in the CivicShield Vigilance Registry.
            </p>
            <div className="sheet-muted font-mono-num" style={{ padding: 14, fontSize: 16, fontWeight: 700, marginBottom: 18 }}>
              Ticket ID: {createdTicket.ticketId}
            </div>
            <button type="button" className="btn btn-primary" onClick={resetAndClose}>
              Return to Ledger
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <ShieldAlert size={22} color="var(--crimson)" />
              <h3 className="font-display" style={{ margin: 0, fontSize: 22 }}>File Anti-Corruption Grievance</h3>
            </div>
            <p style={{ margin: "0 0 16px", fontSize: 13, color: "var(--ink-secondary)" }}>
              {application
                ? `Linked to ${application.schemeName} · Officer ${application.officer?.name} (${application.officer?.badgeId})`
                : "Report unlawful demand, harassment, or statutory SLA breach."}
            </p>

            <label className="field-label">Issue Category</label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 14 }}>
              {TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setComplaintType(t.id)}
                  style={{
                    textAlign: "left",
                    padding: "10px 12px",
                    borderRadius: 9,
                    cursor: "pointer",
                    border: `1px solid ${complaintType === t.id ? "var(--crimson)" : "var(--rule)"}`,
                    background: complaintType === t.id ? "var(--crimson-soft)" : "var(--surface)",
                  }}
                >
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: complaintType === t.id ? "var(--crimson)" : "var(--ink)" }}>{t.label}</div>
                  <div className="hindi-sub" style={{ fontSize: 11, color: "var(--ink-muted)" }}>{t.labelHi}</div>
                </button>
              ))}
            </div>

            {complaintType === "bribe" && (
              <div style={{ marginBottom: 14 }}>
                <label className="field-label">Demanded Amount (₹)</label>
                <input
                  type="number"
                  className="field-input font-mono-num"
                  placeholder="e.g. 1500"
                  value={bribeAmount}
                  onChange={(e) => setBribeAmount(e.target.value)}
                />
              </div>
            )}

            <div style={{ marginBottom: 14 }}>
              <label className="field-label">Incident Details (Hindi or English)</label>
              <textarea
                rows={4}
                className="field-textarea"
                placeholder="Describe dates, officer remarks, or demand details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 14 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                <input type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} />
                Submit Anonymously (Protect Identity)
              </label>
            </div>

            {!isAnonymous && (
              <div style={{ marginBottom: 14 }}>
                <label className="field-label">Callback Mobile (Optional)</label>
                <input
                  type="text"
                  className="field-input font-mono-num"
                  placeholder="10-digit mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            )}

            {error && <div style={{ color: "var(--crimson)", fontSize: 12.5, marginBottom: 10 }}>{error}</div>}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button type="button" className="btn btn-outline" onClick={resetAndClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={busy} style={{ background: "var(--crimson)", borderColor: "var(--crimson)" }}>
                {busy ? "Submitting..." : "Register Vigilance Ticket"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
