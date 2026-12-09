import React, { useState } from "react";
import { Share2, Copy, Check } from "lucide-react";

export default function WhatsAppShareCard({ application }) {
  const [copied, setCopied] = useState(false);

  const paid = (application?.instalments || [])
    .filter((i) => i.status === "paid")
    .reduce((acc, i) => acc + (i.amount || 0), 0);

  const summary = [
    "CivicShield JanSeva Status Card",
    `Scheme / योजना: ${application.schemeName}`,
    `Ref ID: ${application.applicationCode}`,
    `Applicant: ${application.applicantName}`,
    `Current Stage / स्थिति: ${String(application.status || "applied").toUpperCase()}`,
    `Benefit / कुल लाभ: ${application.benefit}`,
    `Credited So Far: ₹${paid.toLocaleString("en-IN")}`,
    `Nodal Officer: ${application.officer?.name || "Assigned"} (${application.officer?.badgeId || "N/A"})`,
  ].join("\n");

  const shareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(summary)}`, "_blank", "noopener,noreferrer");
  };

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  return (
    <div className="sheet" style={{ padding: 20 }}>
      <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--ink-muted)", marginBottom: 4 }}>
        Family & CSC Receipt Share · व्हाट्सऐप साझा करें
      </div>
      <h3 className="font-display" style={{ margin: "0 0 12px", fontSize: 18, fontWeight: 600 }}>
        Bilingual Status Dispatch
      </h3>

      <pre
        style={{
          margin: "0 0 14px",
          padding: 14,
          borderRadius: 10,
          background: "var(--surface-subtle)",
          border: "1px solid var(--rule)",
          fontFamily: "var(--font-mono)",
          fontSize: 12,
          whiteSpace: "pre-wrap",
          color: "var(--ink-secondary)",
          lineHeight: 1.55,
        }}
      >
        {summary}
      </pre>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button type="button" className="btn btn-primary btn-sm" onClick={shareWhatsApp} style={{ background: "#146C43", borderColor: "#146C43" }}>
          <Share2 size={14} />
          <span>Share on WhatsApp</span>
        </button>
        <button type="button" className="btn btn-outline btn-sm" onClick={copySummary}>
          {copied ? <Check size={14} color="var(--verdigris)" /> : <Copy size={14} />}
          <span>{copied ? "Copied to Clipboard" : "Copy Text Summary"}</span>
        </button>
      </div>
    </div>
  );
}
