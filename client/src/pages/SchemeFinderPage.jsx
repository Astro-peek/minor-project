import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, ShieldCheck, SlidersHorizontal, FileUp, X, ExternalLink } from "lucide-react";
import AppShell from "../components/AppShell";
import DigiLockerModal from "../components/DigiLockerModal";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = ["All", "Health", "Education", "Employment", "Agriculture", "Housing", "Women", "Business"];

export default function SchemeFinderPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [profile, setProfile] = useState({
    income: user?.profile?.income ?? 180000,
    category: user?.profile?.category ?? "obc",
    occupation: user?.profile?.occupation ?? "farmer",
    gender: user?.profile?.gender ?? "male",
    state: user?.profile?.state ?? "Madhya Pradesh",
  });

  const [mode, setMode] = useState("all"); // all | matched
  const [selectedCat, setSelectedCat] = useState("All");
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [digiOpen, setDigiOpen] = useState(false);

  // Apply Drawer/Modal State
  const [applyTarget, setApplyTarget] = useState(null);
  const [applicantName, setApplicantName] = useState(user?.name || "");
  const [docFile, setDocFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [applyError, setApplyError] = useState("");

  useEffect(() => {
    if (mode === "all") {
      setLoading(true);
      api
        .listSchemes({ category: selectedCat, q: query })
        .then((res) => setSchemes(res.schemes || []))
        .finally(() => setLoading(false));
    }
  }, [mode, selectedCat, query]);

  const runEligibilityMatch = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setMode("matched");
    try {
      const res = await api.matchSchemes(profile);
      setSchemes(res.matches || []);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    if (!applyTarget) return;
    setApplyError("");
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("schemeId", applyTarget._id);
      fd.append("applicantName", applicantName || user?.name || "Citizen");
      fd.append("income", String(profile.income));
      fd.append("category", profile.category);
      fd.append("occupation", profile.occupation);
      fd.append("state", profile.state);
      if (docFile) {
        fd.append("document", docFile);
      }
      const res = await api.createApplication(fd);
      setApplyTarget(null);
      setDocFile(null);
      navigate(`/schemes/${res.application._id}`);
    } catch (err) {
      setApplyError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const visibleSchemes =
    mode === "matched" && selectedCat !== "All"
      ? schemes.filter((s) => s.category === selectedCat)
      : schemes;

  return (
    <AppShell
      hindiTag="पात्रता इंजन और 35 सरकारी योजनाएं · Discovery & Filing"
      title="Scheme Discovery & Eligibility Engine"
      subtitle="Match your household profile against all 35 schemes stored in MongoDB and file directly with supporting documents."
    >
      <div className="finder-grid" style={{ display: "grid", gridTemplateColumns: "310px 1fr", gap: 22, alignItems: "start" }}>
        {/* Left Profile Sheet */}
        <form onSubmit={runEligibilityMatch} className="sheet" style={{ padding: 20, position: "sticky", top: 90 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <SlidersHorizontal size={16} color="var(--saffron)" />
            <h3 className="font-display" style={{ margin: 0, fontSize: 19, fontWeight: 600 }}>Citizen Profile</h3>
          </div>
          <p style={{ margin: "0 0 16px", fontSize: 12.5, color: "var(--ink-muted)" }}>
            Adjust attributes or pull verified data from DigiLocker.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <label className="field-label">Annual Household Income (₹)</label>
              <input
                type="number"
                className="field-input font-mono-num"
                value={profile.income}
                onChange={(e) => setProfile({ ...profile, income: Number(e.target.value) })}
              />
            </div>

            <div>
              <label className="field-label">Social Category</label>
              <select
                className="field-select"
                value={profile.category}
                onChange={(e) => setProfile({ ...profile, category: e.target.value })}
              >
                {["general", "obc", "sc", "st", "ews", "minority"].map((c) => (
                  <option key={c} value={c}>{c.toUpperCase()}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label">Occupation</label>
              <select
                className="field-select"
                value={profile.occupation}
                onChange={(e) => setProfile({ ...profile, occupation: e.target.value })}
              >
                {["farmer", "unemployed", "student", "salaried", "self", "homemaker"].map((o) => (
                  <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>
                ))}
              </select>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <div>
                <label className="field-label">Gender</label>
                <select
                  className="field-select"
                  value={profile.gender}
                  onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="field-label">State</label>
                <input
                  className="field-input"
                  value={profile.state}
                  onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-saffron" style={{ width: "100%", marginTop: 4 }}>
              Match Eligible Schemes
            </button>

            <button type="button" className="btn btn-outline" style={{ width: "100%" }} onClick={() => setDigiOpen(true)}>
              <ShieldCheck size={15} color="var(--cobalt)" />
              <span>Verify via DigiLocker</span>
            </button>

            {mode === "matched" && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ width: "100%" }}
                onClick={() => setMode("all")}
              >
                Reset to All 35 Schemes
              </button>
            )}
          </div>
        </form>

        {/* Right Catalog & Matches */}
        <div>
          <div className="sheet" style={{ padding: 14, marginBottom: 16, display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
                <Search size={15} color="var(--ink-muted)" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
                <input
                  className="field-input"
                  style={{ paddingLeft: 36 }}
                  placeholder="Search scheme name, ministry, or Hindi title..."
                  value={query}
                  onChange={(e) => {
                    setMode("all");
                    setQuery(e.target.value);
                  }}
                />
              </div>
              <div className="stamp stamp-neutral font-mono-num">
                {mode === "matched" ? `${visibleSchemes.length} Eligible Matches` : `${visibleSchemes.length} Schemes Shown`}
              </div>
            </div>

            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCat(cat)}
                  className={`btn btn-sm ${selectedCat === cat ? "btn-primary" : "btn-outline"}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="sheet" style={{ padding: 32, textAlign: "center", color: "var(--ink-muted)" }}>
              Evaluating eligibility criteria...
            </div>
          ) : visibleSchemes.length === 0 ? (
            <div className="sheet" style={{ padding: 32, textAlign: "center" }}>
              <h3 className="font-display" style={{ margin: "0 0 6px", fontSize: 21 }}>No Matching Schemes Found</h3>
              <p style={{ margin: "0 0 14px", color: "var(--ink-secondary)", fontSize: 13.5 }}>
                Try widening your income ceiling or reset to browse all 35 schemes.
              </p>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => { setMode("all"); setSelectedCat("All"); setQuery(""); }}>
                Show All 35 Schemes
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {visibleSchemes.map((s) => (
                <div key={s._id} className="sheet" style={{ padding: 20 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                        <span className="font-mono-num" style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>
                          #{String(s.schemeNumber).padStart(2, "0")}
                        </span>
                        <span className="stamp stamp-neutral">{s.category}</span>
                        {s.matchScore && (
                          <span className="stamp stamp-verdigris font-mono-num">{s.matchScore}% Eligibility Fit</span>
                        )}
                        <span style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>{s.ministry}</span>
                      </div>
                      <h3 className="font-display" style={{ margin: 0, fontSize: 21, fontWeight: 600 }}>{s.name}</h3>
                      <div className="hindi-sub" style={{ fontSize: 12.5, color: "var(--ink-muted)", marginTop: 2 }}>{s.nameHi}</div>
                    </div>

                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--verdigris)" }}>{s.benefit}</div>
                      <div className="font-mono-num" style={{ fontSize: 11.5, color: "var(--ink-muted)", marginTop: 2 }}>
                        SLA: {s.maxProcessingDays} days · {s.deadline}
                      </div>
                    </div>
                  </div>

                  <p style={{ margin: "12px 0 6px", fontSize: 13.5, color: "var(--ink-secondary)" }}>{s.description}</p>
                  <p className="hindi-sub" style={{ margin: "0 0 14px", fontSize: 12.5, color: "var(--ink-muted)" }}>{s.descHi}</p>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, borderTop: "1px solid var(--rule)", paddingTop: 12 }}>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {(s.requiredDocs || []).map((d) => (
                        <span
                          key={d}
                          style={{
                            fontSize: 11,
                            padding: "3px 8px",
                            borderRadius: 6,
                            background: "var(--surface-subtle)",
                            border: "1px solid var(--rule)",
                            color: "var(--ink-secondary)",
                          }}
                        >
                          {d}
                        </span>
                      ))}
                    </div>

                    <div style={{ display: "flex", gap: 8 }}>
                      <a href={s.applyLink} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                        <span>Official Portal</span>
                        <ExternalLink size={12} />
                      </a>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          setApplyTarget(s);
                          setApplicantName(user?.name || "");
                          setApplyError("");
                        }}
                      >
                        File Application →
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Application Filing Modal */}
      {applyTarget && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 85,
            background: "rgba(19, 27, 46, 0.55)",
            backdropFilter: "blur(4px)",
            display: "grid",
            placeItems: "center",
            padding: 18,
          }}
          onClick={() => setApplyTarget(null)}
        >
          <div className="sheet rise-in" style={{ width: "100%", maxWidth: 480, padding: 24, position: "relative" }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setApplyTarget(null)}
              style={{ position: "absolute", top: 16, right: 16, background: "none", border: "none", cursor: "pointer", color: "var(--ink-muted)" }}
            >
              <X size={18} />
            </button>

            <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--saffron)" }}>
              New Scheme Filing
            </div>
            <h3 className="font-display" style={{ margin: "4px 0 4px", fontSize: 22 }}>{applyTarget.name}</h3>
            <p style={{ margin: "0 0 18px", fontSize: 13, color: "var(--verdigris)", fontWeight: 600 }}>{applyTarget.benefit}</p>

            <form onSubmit={handleSubmitApplication} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label className="field-label">Applicant Full Name</label>
                <input
                  className="field-input"
                  required
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                />
              </div>

              <div className="sheet-muted" style={{ padding: 12, fontSize: 12.5, color: "var(--ink-secondary)" }}>
                Filing with profile: <strong>{profile.occupation}</strong> · <strong>{profile.category.toUpperCase()}</strong> ·{" "}
                <strong className="font-mono-num">₹{profile.income.toLocaleString("en-IN")}</strong> · <strong>{profile.state}</strong>
              </div>

              <div>
                <label className="field-label">Attach Supporting Document (PDF / JPG / PNG, max 5 MB)</label>
                <label
                  className="sheet-muted"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: 14,
                    cursor: "pointer",
                    borderStyle: "dashed",
                    borderColor: "var(--rule-strong)",
                  }}
                >
                  <FileUp size={18} color="var(--saffron)" />
                  <span style={{ fontSize: 13 }}>
                    {docFile ? docFile.name : `Upload ${applyTarget.requiredDocs?.[0] || "Identity Proof"}`}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.webp"
                    style={{ display: "none" }}
                    onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              {applyError && <div style={{ color: "var(--crimson)", fontSize: 12.5 }}>{applyError}</div>}

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 4 }}>
                <button type="button" className="btn btn-outline" onClick={() => setApplyTarget(null)}>Cancel</button>
                <button type="submit" className="btn btn-saffron" disabled={submitting}>
                  {submitting ? "Registering in Ledger..." : "Submit Official Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <DigiLockerModal
        open={digiOpen}
        onClose={() => setDigiOpen(false)}
        onVerified={(updatedUser) => {
          if (updatedUser?.profile) {
            setProfile((p) => ({ ...p, ...updatedUser.profile }));
          }
        }}
      />

      <style>{`
        @media (max-width: 960px) {
          .finder-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </AppShell>
  );
}
