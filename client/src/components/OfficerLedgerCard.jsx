import React from "react";
import { ShieldAlert, BadgeCheck, Clock, Building2, AlertTriangle } from "lucide-react";

function daysBetween(dateStr) {
  if (!dateStr) return 0;
  return Math.max(0, Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000));
}

export default function OfficerLedgerCard({ application, onReportClick }) {
  const officer = application?.officer || {};
  const maxDays = officer.maxProcessingDays || 30;
  const isClosed = application?.status === "disbursed" || application?.status === "approved";
  const daysElapsed = daysBetween(officer.assignedDate || application?.appliedDate);
  const delayDays = isClosed ? 0 : Math.max(0, daysElapsed - maxDays);
  const isDelayed = delayDays > 0;
  const pct = Math.min(100, Math.round((daysElapsed / maxDays) * 100));

  return (
    <div className="sheet" style={{ overflow: "hidden" }}>
      <div
        style={{
          padding: "16px 20px",
          borderBottom: "1px solid var(--rule)",
          background: isDelayed ? "var(--crimson-soft)" : "var(--surface-subtle)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: isDelayed ? "var(--crimson)" : "var(--ink-muted)" }}>
            Officer Accountability · अधिकारी पारदर्शिता
          </div>
          <h3 className="font-display" style={{ margin: "2px 0 0", fontSize: 19, fontWeight: 600 }}>
            Assigned Nodal Desk
          </h3>
        </div>
        <span className={`stamp ${isDelayed ? "stamp-crimson" : "stamp-verdigris"}`}>
          {isDelayed ? `${delayDays}d Over SLA` : "Within Citizen Charter"}
        </span>
      </div>

      <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 16, fontWeight: 700 }}>{officer.name}</span>
              <BadgeCheck size={16} color="var(--verdigris)" />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4, color: "var(--ink-secondary)", fontSize: 13 }}>
              <Building2 size={14} />
              <span>{officer.department}</span>
            </div>
          </div>
          <div
            className="font-mono-num"
            style={{
              fontSize: 12,
              fontWeight: 600,
              padding: "5px 10px",
              borderRadius: 6,
              background: "var(--paper-warm)",
              border: "1px solid var(--rule-strong)",
            }}
          >
            ID: {officer.badgeId}
          </div>
        </div>

        {/* SLA Timer Meter */}
        <div className="sheet-muted" style={{ padding: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 700 }}>
              <Clock size={14} color={isDelayed ? "var(--crimson)" : "var(--ink-secondary)"} />
              Citizen Charter Processing Window
            </span>
            <span className="font-mono-num" style={{ fontSize: 13, fontWeight: 700, color: isDelayed ? "var(--crimson)" : "var(--ink)" }}>
              {daysElapsed} / {maxDays} days
            </span>
          </div>

          <div style={{ height: 8, borderRadius: 99, background: "var(--paper-warm)", overflow: "hidden" }}>
            <div
              style={{
                height: "100%",
                width: `${pct}%`,
                background: isDelayed ? "var(--crimson)" : pct > 75 ? "var(--amber)" : "var(--verdigris)",
                transition: "width 0.5s ease",
              }}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 7, fontSize: 11.5, color: "var(--ink-muted)" }}>
            <span>
              Assigned:{" "}
              {new Date(officer.assignedDate || application.appliedDate).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </span>
            <span>SLA Limit: {maxDays} days</span>
          </div>
        </div>

        {isDelayed && (
          <div
            style={{
              background: "var(--crimson-soft)",
              border: "1px solid var(--crimson-border)",
              borderRadius: 10,
              padding: 12,
              display: "flex",
              gap: 10,
            }}
          >
            <AlertTriangle size={18} color="var(--crimson)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: 12.5, color: "var(--ink)" }}>
              <strong>SLA Delay Detected:</strong> Processing has exceeded the statutory {maxDays}-day charter by{" "}
              <span className="font-mono-num" style={{ fontWeight: 700, color: "var(--crimson)" }}>
                {delayDays} days
              </span>
              . You can escalate an accountability grievance directly below.
            </div>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>
            Vigilance Toll-Free: <strong className="font-mono-num" style={{ color: "var(--ink)" }}>1064</strong>
          </div>
          <button type="button" className="btn btn-crimson btn-sm" onClick={onReportClick}>
            <ShieldAlert size={14} />
            <span>Report Delay or Bribe Demand</span>
          </button>
        </div>
      </div>
    </div>
  );
}
