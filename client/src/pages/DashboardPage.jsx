import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Plus, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import AppShell from "../components/AppShell";
import { api } from "../services/api";

const STATUS_META = {
  applied: { label: "Filed · आवेदन जमा", stamp: "stamp-neutral" },
  verified: { label: "Verified · सत्यापित", stamp: "stamp-cobalt" },
  approved: { label: "Sanctioned · स्वीकृत", stamp: "stamp-saffron" },
  disbursed: { label: "Disbursed · भुगतान पूर्ण", stamp: "stamp-verdigris" },
  rejected: { label: "Flagged · अस्वीकृत", stamp: "stamp-crimson" },
};

function getDelayDays(app) {
  if (app.status === "approved" || app.status === "disbursed" || app.status === "rejected") return 0;
  const maxDays = app.officer?.maxProcessingDays || 30;
  const assigned = new Date(app.officer?.assignedDate || app.appliedDate).getTime();
  const elapsed = Math.floor((Date.now() - assigned) / 86400000);
  return Math.max(0, elapsed - maxDays);
}

export default function DashboardPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    api
      .listApplications({ scope: "mine" })
      .then((res) => setApplications(res.applications || []))
      .finally(() => setLoading(false));
  }, []);

  const totalEntitled = applications.reduce((acc, a) => acc + (a.benefitNum || 0), 0);
  const totalReceived = applications.reduce(
    (acc, a) =>
      acc + (a.instalments || []).filter((i) => i.status === "paid").reduce((s, i) => s + (i.amount || 0), 0),
    0
  );
  const delayedCount = applications.filter((a) => getDelayDays(a) > 0).length;

  const visibleApps =
    filterStatus === "all" ? applications : applications.filter((a) => a.status === filterStatus);

  return (
    <AppShell
      hindiTag="नागरिक लाभ पासबुक · Citizen Welfare Ledger"
      title="My Welfare Passbook"
      subtitle="Track every filed scheme application, pending documents, DBT tranches, and officer SLA windows."
    >
      {/* Passbook Totals Band */}
      <div
        className="passbook-metrics"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: 14,
          marginBottom: 24,
        }}
      >
        <div className="sheet" style={{ padding: 18 }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--ink-muted)" }}>
            Total Entitled Value
          </div>
          <div className="font-mono-num" style={{ fontSize: 24, fontWeight: 700, marginTop: 6 }}>
            ₹{totalEntitled.toLocaleString("en-IN")}
          </div>
          <div style={{ fontSize: 12, color: "var(--ink-secondary)", marginTop: 2 }}>Across {applications.length} filed schemes</div>
        </div>

        <div className="sheet" style={{ padding: 18 }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--verdigris)" }}>
            DBT Received
          </div>
          <div className="font-mono-num" style={{ fontSize: 24, fontWeight: 700, color: "var(--verdigris)", marginTop: 6 }}>
            ₹{totalReceived.toLocaleString("en-IN")}
          </div>
          <div style={{ fontSize: 12, color: "var(--ink-secondary)", marginTop: 2 }}>Credited to bank ledger</div>
        </div>

        <div className="sheet" style={{ padding: 18 }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: delayedCount > 0 ? "var(--crimson)" : "var(--ink-muted)" }}>
            SLA Watch
          </div>
          <div className="font-mono-num" style={{ fontSize: 24, fontWeight: 700, color: delayedCount > 0 ? "var(--crimson)" : "var(--ink)", marginTop: 6 }}>
            {delayedCount}
          </div>
          <div style={{ fontSize: 12, color: "var(--ink-secondary)", marginTop: 2 }}>
            {delayedCount > 0 ? "Files past officer SLA" : "All within charter"}
          </div>
        </div>

        <Link
          to="/finder"
          className="sheet"
          style={{
            padding: 18,
            background: "var(--saffron-soft)",
            borderColor: "var(--saffron-border)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--saffron)" }}>
            New Entitlement
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
            <span className="font-display" style={{ fontSize: 18, fontWeight: 600, color: "var(--ink)" }}>
              Find & Apply
            </span>
            <Plus size={18} color="var(--saffron)" />
          </div>
          <div style={{ fontSize: 12, color: "var(--saffron)", fontWeight: 600 }}>Scan 35 Govt Schemes →</div>
        </Link>
      </div>

      {/* Filter Bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {["all", "applied", "verified", "approved", "disbursed"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`btn btn-sm ${filterStatus === st ? "btn-primary" : "btn-outline"}`}
            >
              {st === "all" ? `All (${applications.length})` : st.charAt(0).toUpperCase() + st.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="sheet" style={{ padding: 36, textAlign: "center", color: "var(--ink-muted)" }}>
          Loading passbook entries from MongoDB...
        </div>
      ) : visibleApps.length === 0 ? (
        <div className="sheet" style={{ padding: 36, textAlign: "center" }}>
          <h3 className="font-display" style={{ margin: "0 0 8px", fontSize: 22 }}>No Applications in This Filter</h3>
          <p style={{ margin: "0 0 18px", color: "var(--ink-secondary)", fontSize: 14 }}>
            Use the Eligibility Discovery Engine to match schemes and submit your first application.
          </p>
          <Link to="/finder" className="btn btn-saffron">
            Discover Eligible Schemes
          </Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {visibleApps.map((app) => {
            const meta = STATUS_META[app.status] || STATUS_META.applied;
            const delayDays = getDelayDays(app);
            const missingDocs = (app.documents || []).filter((d) => d.status !== "submitted").length;

            return (
              <Link
                key={app._id}
                to={`/schemes/${app._id}`}
                className="sheet"
                style={{
                  padding: 20,
                  display: "grid",
                  gridTemplateColumns: "1fr auto",
                  gap: 16,
                  alignItems: "center",
                  transition: "border-color 0.15s ease, transform 0.15s ease",
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                    <span className="font-mono-num" style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-muted)" }}>
                      {app.applicationCode}
                    </span>
                    <span className="stamp stamp-neutral">{app.schemeCategory}</span>
                    <span className={`stamp ${meta.stamp}`}>{meta.label}</span>
                    {delayDays > 0 && (
                      <span className="stamp stamp-crimson">
                        <AlertTriangle size={12} />
                        <span>{delayDays}d SLA Overdue</span>
                      </span>
                    )}
                  </div>

                  <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
                    <h3 className="font-display" style={{ margin: 0, fontSize: 21, fontWeight: 600 }}>{app.schemeName}</h3>
                    <span className="hindi-sub" style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>{app.schemeNameHi}</span>
                  </div>

                  <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: 16, fontSize: 12.5, color: "var(--ink-secondary)" }}>
                    <span>
                      Benefit: <strong style={{ color: "var(--verdigris)" }}>{app.benefit}</strong>
                    </span>
                    <span>
                      Officer: <strong>{app.officer?.name}</strong>
                    </span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      {missingDocs > 0 ? (
                        <>
                          <Clock size={13} color="var(--amber)" />
                          <span style={{ color: "var(--amber)", fontWeight: 600 }}>{missingDocs} doc(s) pending</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={13} color="var(--verdigris)" />
                          <span style={{ color: "var(--verdigris)", fontWeight: 600 }}>All docs submitted</span>
                        </>
                      )}
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--saffron)", fontWeight: 700, fontSize: 13 }}>
                  <span>Open Folio</span>
                  <ArrowRight size={16} />
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <style>{`
        @media (max-width: 900px) {
          .passbook-metrics { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 560px) {
          .passbook-metrics { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </AppShell>
  );
}
