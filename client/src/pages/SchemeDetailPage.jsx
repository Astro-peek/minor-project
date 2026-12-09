import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, UploadCloud, FileText, CheckCircle2, AlertCircle, ExternalLink } from "lucide-react";
import AppShell from "../components/AppShell";
import StageTimeline from "../components/StageTimeline";
import InstalmentPassbook from "../components/InstalmentPassbook";
import OfficerLedgerCard from "../components/OfficerLedgerCard";
import WhatsAppShareCard from "../components/WhatsAppShareCard";
import ComplaintModal from "../components/ComplaintModal";
import { api } from "../services/api";

export default function SchemeDetailPage() {
  const { id } = useParams();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("lifecycle"); // lifecycle | passbook | officer | share
  const [uploadingDocId, setUploadingDocId] = useState(null);
  const [complaintOpen, setComplaintOpen] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    setLoading(true);
    api
      .getApplication(id)
      .then((res) => setApplication(res.application))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDocUpload = async (docId, file) => {
    if (!file) return;
    setUploadingDocId(docId);
    setFeedback("");
    try {
      const fd = new FormData();
      fd.append("document", file);
      const res = await api.uploadChecklistDoc(application._id, docId, fd);
      setApplication(res.application);
      setFeedback("Document uploaded and marked as submitted.");
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setUploadingDocId(null);
    }
  };

  if (loading) {
    return (
      <AppShell title="Loading Folio...">
        <div className="sheet" style={{ padding: 32, color: "var(--ink-muted)" }}>Retrieving application dossier...</div>
      </AppShell>
    );
  }

  if (!application) {
    return (
      <AppShell title="Folio Not Found">
        <div className="sheet" style={{ padding: 32 }}>
          <p>Could not find the requested application.</p>
          <Link to="/dashboard" className="btn btn-primary btn-sm">Back to Passbook</Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      hindiTag={`${application.applicationCode} · ${application.schemeCategory}`}
      title={application.schemeName}
      subtitle={`${application.schemeNameHi} — Applicant: ${application.applicantName} (${application.state})`}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
        <Link to="/dashboard" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13.5, fontWeight: 600, color: "var(--saffron)" }}>
          <ArrowLeft size={15} />
          <span>Back to My Passbook</span>
        </Link>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {[
            ["lifecycle", "Lifecycle & Docs"],
            ["passbook", "DBT Passbook"],
            ["officer", "Officer SLA"],
            ["share", "WhatsApp Share"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`btn btn-sm ${tab === key ? "btn-primary" : "btn-outline"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Bilingual Action Banner */}
      {application.nextStep?.en && (
        <div
          className="sheet-muted"
          style={{
            padding: "14px 18px",
            marginBottom: 18,
            borderLeft: `4px solid ${application.nextStep.urgency === "high" ? "var(--crimson)" : "var(--saffron)"}`,
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--ink-muted)" }}>
            Next Required Action
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, marginTop: 3 }}>{application.nextStep.en}</div>
          <div className="hindi-sub" style={{ fontSize: 12.5, color: "var(--ink-secondary)", marginTop: 2 }}>
            {application.nextStep.hi}
          </div>
        </div>
      )}

      {feedback && (
        <div className="stamp stamp-verdigris" style={{ marginBottom: 14, display: "inline-flex" }}>
          {feedback}
        </div>
      )}

      {tab === "lifecycle" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <StageTimeline application={application} />

          {/* Document Checklist with Real Multer Upload */}
          <div className="sheet" style={{ padding: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--ink-muted)" }}>
                  Verification Dossier · आवश्यक दस्तावेज़
                </div>
                <h3 className="font-display" style={{ margin: "2px 0 0", fontSize: 20, fontWeight: 600 }}>
                  Required Document Checklist
                </h3>
              </div>
              {application.uploadedFile?.fileUrl && (
                <a
                  href={application.uploadedFile.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  <FileText size={14} />
                  <span>Primary Attachment ({application.uploadedFile.fileName})</span>
                  <ExternalLink size={12} />
                </a>
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {(application.documents || []).map((doc) => {
                const submitted = doc.status === "submitted";
                return (
                  <div
                    key={doc._id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 12,
                      padding: "12px 14px",
                      borderRadius: 10,
                      border: `1px solid ${submitted ? "var(--verdigris-border)" : "var(--rule)"}`,
                      background: submitted ? "var(--verdigris-soft)" : "var(--surface-subtle)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      {submitted ? (
                        <CheckCircle2 size={18} color="var(--verdigris)" />
                      ) : (
                        <AlertCircle size={18} color={doc.status === "missing" ? "var(--crimson)" : "var(--amber)"} />
                      )}
                      <div>
                        <div style={{ fontSize: 13.5, fontWeight: 700 }}>{doc.name}</div>
                        <div style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>
                          {doc.fileName ? `Attached: ${doc.fileName}` : doc.required ? "Mandatory for sanction" : "Optional supporting record"}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      {doc.fileUrl && (
                        <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                          View File
                        </a>
                      )}
                      <label className="btn btn-outline btn-sm" style={{ cursor: "pointer" }}>
                        <UploadCloud size={14} />
                        <span>{uploadingDocId === doc._id ? "Uploading..." : submitted ? "Replace" : "Upload PDF/Img"}</span>
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg,.webp"
                          style={{ display: "none" }}
                          onChange={(e) => handleDocUpload(doc._id, e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === "passbook" && <InstalmentPassbook application={application} />}
      {tab === "officer" && (
        <OfficerLedgerCard application={application} onReportClick={() => setComplaintOpen(true)} />
      )}
      {tab === "share" && <WhatsAppShareCard application={application} />}

      <ComplaintModal
        open={complaintOpen}
        onClose={() => setComplaintOpen(false)}
        application={application}
      />
    </AppShell>
  );
}
