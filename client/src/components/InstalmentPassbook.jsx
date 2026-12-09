import React from "react";
import { CheckCircle2, Clock3, CalendarClock } from "lucide-react";

const STATUS_STYLE = {
  paid: { label: "Credited · प्राप्त", stamp: "stamp-verdigris", icon: CheckCircle2 },
  pending: { label: "In Queue · लंबित", stamp: "stamp-saffron", icon: Clock3 },
  upcoming: { label: "Scheduled · आगामी", stamp: "stamp-neutral", icon: CalendarClock },
};

export default function InstalmentPassbook({ application }) {
  const instalments = application?.instalments || [];
  const total = instalments.reduce((acc, i) => acc + (i.amount || 0), 0);
  const paid = instalments.filter((i) => i.status === "paid").reduce((acc, i) => acc + (i.amount || 0), 0);
  const pct = total > 0 ? Math.round((paid / total) * 100) : 0;

  if (instalments.length === 0) {
    return (
      <div className="sheet" style={{ padding: 24, textAlign: "center" }}>
        <div className="font-display" style={{ fontSize: 18, fontWeight: 600, marginBottom: 6 }}>
          Passbook Entries Awaiting Sanction
        </div>
        <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-secondary)" }}>
          Tranche release schedule will populate automatically once the Nodal Officer sanctions this scheme.
        </p>
      </div>
    );
  }

  return (
    <div className="sheet" style={{ overflow: "hidden" }}>
      <div style={{ padding: "18px 20px", borderBottom: "1px solid var(--rule)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--ink-muted)" }}>
            DBT Passbook · किस्त विवरण
          </div>
          <h3 className="font-display" style={{ margin: "2px 0 0", fontSize: 19, fontWeight: 600 }}>
            Disbursement Tranches
          </h3>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className="font-mono-num" style={{ fontSize: 20, fontWeight: 700, color: "var(--verdigris)" }}>
            ₹{paid.toLocaleString("en-IN")}
          </div>
          <div className="font-mono-num" style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>
            of ₹{total.toLocaleString("en-IN")} ({pct}%)
          </div>
        </div>
      </div>

      <div style={{ padding: "12px 20px", background: "var(--surface-subtle)", borderBottom: "1px solid var(--rule)" }}>
        <div style={{ height: 6, borderRadius: 99, background: "var(--paper-warm)", overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${pct}%`, background: "var(--verdigris)", transition: "width 0.5s ease" }} />
        </div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--rule)", background: "var(--surface-subtle)" }}>
              <th style={{ padding: "10px 20px", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--ink-muted)" }}>Tranche</th>
              <th style={{ padding: "10px 16px", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--ink-muted)" }}>Date</th>
              <th style={{ padding: "10px 16px", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--ink-muted)" }}>Status</th>
              <th style={{ padding: "10px 20px", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--ink-muted)", textAlign: "right" }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {instalments.map((item, idx) => {
              const cfg = STATUS_STYLE[item.status] || STATUS_STYLE.upcoming;
              const Icon = cfg.icon;
              return (
                <tr key={item._id || idx} style={{ borderBottom: "1px solid var(--rule)" }}>
                  <td style={{ padding: "13px 20px" }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{item.label}</div>
                    {item.labelHi && (
                      <div className="hindi-sub" style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>
                        {item.labelHi}
                      </div>
                    )}
                  </td>
                  <td className="font-mono-num" style={{ padding: "13px 16px", fontSize: 12.5, color: "var(--ink-secondary)" }}>
                    {new Date(item.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                  </td>
                  <td style={{ padding: "13px 16px" }}>
                    <span className={`stamp ${cfg.stamp}`}>
                      <Icon size={12} />
                      <span>{cfg.label}</span>
                    </span>
                  </td>
                  <td className="font-mono-num" style={{ padding: "13px 20px", textAlign: "right", fontWeight: 700, fontSize: 14 }}>
                    ₹{(item.amount || 0).toLocaleString("en-IN")}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
