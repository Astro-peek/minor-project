import React, { useEffect, useState } from "react";
import { ShieldAlert, Plus } from "lucide-react";
import AppShell from "../components/AppShell";
import ComplaintModal from "../components/ComplaintModal";
import { api } from "../services/api";

const STATUS_STAMP = {
  open: { label: "Open · दर्ज", cls: "stamp-crimson" },
  investigating: { label: "Under Inquiry · जांच जारी", cls: "stamp-amber" },
  resolved: { label: "Resolved · निस्तारित", cls: "stamp-verdigris" },
};

export default function GrievancesPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const loadComplaints = () => {
    setLoading(true);
    api
      .listComplaints()
      .then((res) => setComplaints(res.complaints || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  return (
    <AppShell
      hindiTag="सतर्कता एवं भ्रष्टाचार निवारण कक्ष · Vigilance Registry"
      title="Anti-Corruption & SLA Grievances"
      subtitle="Every reported delay, unlawful demand, or document rejection is logged with a permanent ticket ID."
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
        <div className="stamp stamp-neutral font-mono-num">{complaints.length} Registered Ticket(s)</div>
        <button type="button" className="btn btn-crimson" onClick={() => setModalOpen(true)}>
          <Plus size={15} />
          <span>File New Grievance</span>
        </button>
      </div>

      {loading ? (
        <div className="sheet" style={{ padding: 32, textAlign: "center", color: "var(--ink-muted)" }}>
          Loading grievance register...
        </div>
      ) : complaints.length === 0 ? (
        <div className="sheet" style={{ padding: 36, textAlign: "center" }}>
          <ShieldAlert size={28} color="var(--ink-muted)" style={{ marginBottom: 8 }} />
          <h3 className="font-display" style={{ margin: "0 0 6px", fontSize: 21 }}>No Grievances Filed</h3>
          <p style={{ margin: 0, color: "var(--ink-secondary)", fontSize: 13.5 }}>
            If an officer exceeds SLA limits or asks for an unauthorized fee, file a report anytime.
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {complaints.map((c) => {
            const st = STATUS_STAMP[c.status] || STATUS_STAMP.open;
            return (
              <div key={c._id} className="sheet" style={{ padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span className="font-mono-num" style={{ fontSize: 13, fontWeight: 700 }}>{c.ticketId}</span>
                    <span className={`stamp ${st.cls}`}>{st.label}</span>
                    <span className="stamp stamp-neutral">{c.complaintType.toUpperCase()}</span>
                    {c.isAnonymous && <span className="stamp stamp-cobalt">Anonymous</span>}
                  </div>
                  <div className="font-mono-num" style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                    {new Date(c.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                  </div>
                </div>

                <h3 className="font-display" style={{ margin: "0 0 6px", fontSize: 19, fontWeight: 600 }}>
                  {c.schemeName} {c.applicationCode ? `(${c.applicationCode})` : ""}
                </h3>
                <p style={{ margin: "0 0 10px", fontSize: 13.5, color: "var(--ink-secondary)" }}>{c.description}</p>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 16, fontSize: 12.5, color: "var(--ink-muted)" }}>
                  <span>
                    Officer: <strong style={{ color: "var(--ink)" }}>{c.officerName}</strong> ({c.officerBadgeId})
                  </span>
                  {c.bribeAmount && (
                    <span className="font-mono-num" style={{ color: "var(--crimson)", fontWeight: 700 }}>
                      Demanded: ₹{c.bribeAmount.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>

                {c.adminNotes && (
                  <div className="sheet-muted" style={{ marginTop: 12, padding: "10px 12px", fontSize: 12.5 }}>
                    <strong>Vigilance Desk Remark:</strong> {c.adminNotes}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ComplaintModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={() => loadComplaints()}
      />
    </AppShell>
  );
}
