import React, { useEffect, useState } from "react";
import { ExternalLink, CheckCircle2, XCircle, ShieldAlert } from "lucide-react";
import AppShell from "../components/AppShell";
import { api } from "../services/api";

export default function AdminDeskPage() {
  const [applications, setApplications] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [activeSection, setActiveSection] = useState("applications"); // applications | complaints
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [appRes, cmpRes] = await Promise.all([api.listApplications(), api.listComplaints()]);
      setApplications(appRes.applications || []);
      setComplaints(cmpRes.complaints || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleStageChange = async (appId, status) => {
    setBusyId(appId);
    try {
      const rejectionReason = status === "rejected" ? window.prompt("Enter reason for rejection / return:") || "Incomplete documents" : undefined;
      const res = await api.updateApplicationStage(appId, { status, rejectionReason });
      setApplications((prev) => prev.map((a) => (a._id === appId ? res.application : a)));
    } finally {
      setBusyId(null);
    }
  };

  const handleComplaintAction = async (cmpId, status) => {
    setBusyId(cmpId);
    try {
      const adminNotes = window.prompt("Add vigilance desk remark:", status === "resolved" ? "Officer instructed to clear file within 24h." : "Inquiry opened with District Collector office.") || "";
      const res = await api.updateComplaintStatus(cmpId, { status, adminNotes });
      setComplaints((prev) => prev.map((c) => (c._id === cmpId ? res.complaint : c)));
    } finally {
      setBusyId(null);
    }
  };

  const filteredApps =
    statusFilter === "all" ? applications : applications.filter((a) => a.status === statusFilter);

  return (
    <AppShell
      hindiTag="अधिकारी समीक्षा पटल · Nodal Officer Scrutiny Desk"
      title="Officer Scrutiny & Vigilance Desk"
      subtitle="Inspect citizen dossiers, verify uploaded proofs, advance DBT stages, and resolve vigilance tickets."
    >
      {/* Summary Strip */}
      <div className="admin-metrics" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 14, marginBottom: 22 }}>
        <div className="sheet" style={{ padding: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "var(--ink-muted)" }}>Total Dossiers</div>
          <div className="font-mono-num" style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{applications.length}</div>
        </div>
        <div className="sheet" style={{ padding: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "var(--saffron)" }}>Pending Scrutiny</div>
          <div className="font-mono-num" style={{ fontSize: 24, fontWeight: 700, color: "var(--saffron)", marginTop: 4 }}>
            {applications.filter((a) => a.status === "applied" || a.status === "verified").length}
          </div>
        </div>
        <div className="sheet" style={{ padding: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "var(--verdigris)" }}>Sanctioned / Paid</div>
          <div className="font-mono-num" style={{ fontSize: 24, fontWeight: 700, color: "var(--verdigris)", marginTop: 4 }}>
            {applications.filter((a) => a.status === "approved" || a.status === "disbursed").length}
          </div>
        </div>
        <div className="sheet" style={{ padding: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "var(--crimson)" }}>Open Vigilance</div>
          <div className="font-mono-num" style={{ fontSize: 24, fontWeight: 700, color: "var(--crimson)", marginTop: 4 }}>
            {complaints.filter((c) => c.status !== "resolved").length}
          </div>
        </div>
      </div>

      {/* Section Switcher */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            className={`btn btn-sm ${activeSection === "applications" ? "btn-primary" : "btn-outline"}`}
            onClick={() => setActiveSection("applications")}
          >
            Scheme Applications ({applications.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeSection === "complaints" ? "btn-crimson" : "btn-outline"}`}
            onClick={() => setActiveSection("complaints")}
          >
            <ShieldAlert size={14} />
            <span>Vigilance Tickets ({complaints.length})</span>
          </button>
        </div>

        {activeSection === "applications" && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {["all", "applied", "verified", "approved", "disbursed", "rejected"].map((st) => (
              <button
                key={st}
                type="button"
                className={`btn btn-sm ${statusFilter === st ? "btn-saffron" : "btn-outline"}`}
                onClick={() => setStatusFilter(st)}
              >
                {st}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="sheet" style={{ padding: 32, textAlign: "center", color: "var(--ink-muted)" }}>Loading registry...</div>
      ) : activeSection === "applications" ? (
        <div className="sheet" style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--rule)", background: "var(--surface-subtle)" }}>
                <th style={{ padding: "12px 16px", fontSize: 11, textTransform: "uppercase", color: "var(--ink-muted)" }}>Ref ID</th>
                <th style={{ padding: "12px 16px", fontSize: 11, textTransform: "uppercase", color: "var(--ink-muted)" }}>Applicant</th>
                <th style={{ padding: "12px 16px", fontSize: 11, textTransform: "uppercase", color: "var(--ink-muted)" }}>Scheme</th>
                <th style={{ padding: "12px 16px", fontSize: 11, textTransform: "uppercase", color: "var(--ink-muted)" }}>Document</th>
                <th style={{ padding: "12px 16px", fontSize: 11, textTransform: "uppercase", color: "var(--ink-muted)" }}>Stage</th>
                <th style={{ padding: "12px 16px", fontSize: 11, textTransform: "uppercase", color: "var(--ink-muted)", textAlign: "right" }}>Officer Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredApps.map((app) => (
                <tr key={app._id} style={{ borderBottom: "1px solid var(--rule)" }}>
                  <td className="font-mono-num" style={{ padding: "14px 16px", fontSize: 12.5, fontWeight: 700 }}>
                    {app.applicationCode}
                  </td>
                  <td style={{ padding: "14px 16px" }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>{app.applicantName}</div>
                    <div style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>{app.state} · {app.occupation}</div>
                  </td>
                  <td style={{ padding: "14px 16px" }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{app.schemeName}</div>
                    <div style={{ fontSize: 11.5, color: "var(--verdigris)" }}>{app.benefit}</div>
                  </td>
                  <td style={{ padding: "14px 16px", fontSize: 12.5 }}>
                    {app.uploadedFile?.fileUrl ? (
                      <a href={app.uploadedFile.fileUrl} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                        <span>Inspect File</span>
                        <ExternalLink size={12} />
                      </a>
                    ) : (
                      <span style={{ color: "var(--ink-muted)" }}>Checklist Docs</span>
                    )}
                  </td>
                  <td style={{ padding: "14px 16px" }}>
                    <span className="stamp stamp-neutral">{app.status.toUpperCase()}</span>
                  </td>
                  <td style={{ padding: "14px 16px", textAlign: "right" }}>
                    <div style={{ display: "inline-flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
                      {app.status === "applied" && (
                        <button type="button" className="btn btn-outline btn-sm" disabled={busyId === app._id} onClick={() => handleStageChange(app._id, "verified")}>
                          Verify Docs
                        </button>
                      )}
                      {(app.status === "applied" || app.status === "verified") && (
                        <button type="button" className="btn btn-primary btn-sm" disabled={busyId === app._id} onClick={() => handleStageChange(app._id, "approved")}>
                          <CheckCircle2 size={13} />
                          <span>Approve</span>
                        </button>
                      )}
                      {app.status === "approved" && (
                        <button type="button" className="btn btn-saffron btn-sm" disabled={busyId === app._id} onClick={() => handleStageChange(app._id, "disbursed")}>
                          Release DBT
                        </button>
                      )}
                      {app.status !== "disbursed" && app.status !== "rejected" && (
                        <button type="button" className="btn btn-crimson btn-sm" disabled={busyId === app._id} onClick={() => handleStageChange(app._id, "rejected")}>
                          <XCircle size={13} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {complaints.map((c) => (
            <div key={c._id} className="sheet" style={{ padding: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <span className="font-mono-num" style={{ fontWeight: 700 }}>{c.ticketId}</span>
                    <span className="stamp stamp-crimson">{c.complaintType.toUpperCase()}</span>
                    <span className="stamp stamp-neutral">{c.status.toUpperCase()}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{c.schemeName} — Officer: {c.officerName}</div>
                  <p style={{ margin: "6px 0 0", fontSize: 13.5, color: "var(--ink-secondary)" }}>{c.description}</p>
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                  {c.status === "open" && (
                    <button type="button" className="btn btn-outline btn-sm" disabled={busyId === c._id} onClick={() => handleComplaintAction(c._id, "investigating")}>
                      Mark Investigating
                    </button>
                  )}
                  {c.status !== "resolved" && (
                    <button type="button" className="btn btn-primary btn-sm" disabled={busyId === c._id} onClick={() => handleComplaintAction(c._id, "resolved")}>
                      Resolve Ticket
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 900px) {
          .admin-metrics { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>
    </AppShell>
  );
}
