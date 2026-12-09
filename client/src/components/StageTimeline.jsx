import React from "react";
import { Check, Clock, CircleDot, XCircle } from "lucide-react";

const STAGES = [
  { key: "applied", label: "Application Filed", labelHi: "आवेदन जमा", desc: "Dossier logged in district registry" },
  { key: "verified", label: "Officer Verification", labelHi: "दस्तावेज़ सत्यापन", desc: "Eligibility & KYC scrutiny complete" },
  { key: "approved", label: "Authority Sanction", labelHi: "योजना स्वीकृत", desc: "Sanction order issued by department" },
  { key: "disbursed", label: "DBT Disbursed", labelHi: "राशि हस्तांतरित", desc: "Funds credited to Aadhaar-linked bank" },
];

function fmtDate(val) {
  if (!val) return "—";
  return new Date(val).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default function StageTimeline({ application }) {
  const stages = application?.stages || {};
  const isRejected = application?.status === "rejected";

  const completedCount = STAGES.filter((s) => Boolean(stages[s.key]?.completedDate)).length;
  const pct = isRejected ? 0 : Math.round((completedCount / STAGES.length) * 100);

  return (
    <div className="sheet" style={{ padding: 22 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--ink-muted)" }}>
            Application Lifecycle · प्रगति विवरण
          </div>
          <h3 className="font-display" style={{ margin: "3px 0 0", fontSize: 20, fontWeight: 600 }}>
            4-Stage Disbursement Ledger
          </h3>
        </div>
        <div className={`stamp ${isRejected ? "stamp-crimson" : completedCount === 4 ? "stamp-verdigris" : "stamp-saffron"}`}>
          {isRejected ? "Flagged / Rejected" : `${pct}% Complete`}
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{ height: 7, borderRadius: 99, background: "var(--paper-warm)", overflow: "hidden", marginBottom: 20 }}>
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            background: isRejected ? "var(--crimson)" : "linear-gradient(90deg, var(--saffron), var(--verdigris))",
            transition: "width 0.5s ease",
          }}
        />
      </div>

      {isRejected && (
        <div
          style={{
            background: "var(--crimson-soft)",
            border: "1px solid var(--crimson-border)",
            borderRadius: 10,
            padding: 12,
            marginBottom: 18,
            display: "flex",
            gap: 10,
            alignItems: "flex-start",
          }}
        >
          <XCircle size={18} color="var(--crimson)" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--crimson)" }}>Application Returned / Rejected</div>
            <div style={{ fontSize: 12.5, color: "var(--ink-secondary)", marginTop: 2 }}>
              {application.rejectionReason || "Please review document remarks or file a grievance for re-verification."}
            </div>
          </div>
        </div>
      )}

      {/* Vertical Milestones */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {STAGES.map((stage, idx) => {
          const entry = stages[stage.key] || {};
          const done = Boolean(entry.completedDate);
          const isCurrent = !done && !isRejected && idx === completedCount;

          return (
            <div
              key={stage.key}
              style={{
                display: "grid",
                gridTemplateColumns: "34px 1fr auto",
                gap: 12,
                alignItems: "center",
                padding: "12px 14px",
                borderRadius: 10,
                border: `1px solid ${done ? "var(--verdigris-border)" : isCurrent ? "var(--saffron-border)" : "var(--rule)"}`,
                background: done ? "var(--verdigris-soft)" : isCurrent ? "var(--saffron-soft)" : "var(--surface-subtle)",
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  background: done ? "var(--verdigris)" : isCurrent ? "var(--saffron)" : "var(--surface)",
                  color: done || isCurrent ? "#fff" : "var(--ink-muted)",
                  border: done || isCurrent ? "none" : "1px solid var(--rule-strong)",
                }}
              >
                {done ? <Check size={16} /> : isCurrent ? <CircleDot size={16} /> : <Clock size={15} />}
              </div>

              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: "var(--ink)" }}>{stage.label}</span>
                  <span className="hindi-sub" style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                    ({stage.labelHi})
                  </span>
                </div>
                <div style={{ fontSize: 12.5, color: "var(--ink-secondary)", marginTop: 2 }}>{stage.desc}</div>
              </div>

              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: done ? "var(--verdigris)" : isCurrent ? "var(--saffron)" : "var(--ink-muted)", textTransform: "uppercase" }}>
                  {done ? "Completed" : isCurrent ? "In Progress" : "Scheduled"}
                </div>
                <div className="font-mono-num" style={{ fontSize: 12, color: "var(--ink)", marginTop: 2 }}>
                  {done ? fmtDate(entry.completedDate) : fmtDate(entry.expectedDate)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
