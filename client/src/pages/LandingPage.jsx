import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Clock, FileCheck2, Landmark, MessageSquareText } from "lucide-react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

const PILLARS = [
  {
    num: "01",
    icon: FileCheck2,
    title: "Deterministic Eligibility Ledger",
    titleHi: "सटीक पात्रता जांच",
    desc: "Evaluate 35 central and state welfare schemes against income, caste, occupation, and domicile in one pass — zero guesswork.",
  },
  {
    num: "02",
    icon: Landmark,
    title: "Tranche-by-Tranche Passbook",
    titleHi: "किस्त और भुगतान पासबुक",
    desc: "Monitor every rupee from filing to Aadhaar-seeded DBT disbursement with expected dates and document checklists.",
  },
  {
    num: "03",
    icon: Clock,
    title: "Officer SLA Accountability",
    titleHi: "अधिकारी समय-सीमा निगरानी",
    desc: "Every application binds a named Nodal Officer, Badge ID, and statutory processing window so delays cannot stay hidden.",
  },
  {
    num: "04",
    icon: ShieldCheck,
    title: "1064 Vigilance Escalation",
    titleHi: "भ्रष्टाचार निवारण शिकायत",
    desc: "Flag unlawful demands, unfair rejections, or overdue files with anonymous ticket tracking directly inside the registry.",
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const [featuredSchemes, setFeaturedSchemes] = useState([]);
  const [selectedCat, setSelectedCat] = useState("All");

  useEffect(() => {
    api
      .listSchemes({ category: selectedCat })
      .then((res) => setFeaturedSchemes((res.schemes || []).slice(0, 6)))
      .catch(() => {});
  }, [selectedCat]);

  const categories = ["All", "Agriculture", "Health", "Housing", "Education", "Women", "Business"];

  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <div className="tricolor-hairline" />

      {/* Masthead */}
      <header style={{ background: "var(--surface)", borderBottom: "1px solid var(--rule)" }}>
        <div
          className="container-editorial"
          style={{
            height: 70,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 8,
                background: "var(--ink)",
                color: "var(--paper)",
                display: "grid",
                placeItems: "center",
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: 18,
              }}
            >
              CS
            </div>
            <div>
              <div className="font-display" style={{ fontSize: 19, fontWeight: 700, lineHeight: 1.1 }}>
                CivicShield
              </div>
              <div style={{ fontSize: 11, color: "var(--ink-muted)", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                JanSeva Welfare & Accountability Ledger
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Link to={user ? "/dashboard" : "/auth"} className="btn btn-outline btn-sm">
              {user ? "Open Dashboard" : "Sign In"}
            </Link>
            <Link to={user ? "/finder" : "/auth"} className="btn btn-saffron btn-sm">
              <span>Check Eligibility</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      {/* Asymmetric Editorial Hero */}
      <section className="container-editorial" style={{ paddingTop: 48, paddingBottom: 48 }}>
        <div
          className="hero-split"
          style={{
            display: "grid",
            gridTemplateColumns: "1.18fr 0.82fr",
            gap: 36,
            alignItems: "center",
          }}
        >
          <div className="rise-in">
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "5px 12px",
                borderRadius: 999,
                border: "1px solid var(--saffron-border)",
                background: "var(--saffron-soft)",
                color: "var(--saffron)",
                fontSize: 12,
                fontWeight: 700,
                marginBottom: 18,
              }}
            >
              <span>Public Welfare Registry · 35 Schemes Indexed</span>
            </div>

            <h1
              className="font-display"
              style={{
                margin: "0 0 18px",
                fontSize: "clamp(34px, 4.4vw, 52px)",
                fontWeight: 600,
                lineHeight: 1.07,
                color: "var(--ink)",
              }}
            >
              Know every scheme you qualify for. Track every rupee until it lands.
            </h1>

            <p style={{ margin: "0 0 10px", fontSize: 16.5, color: "var(--ink-secondary)", maxWidth: 560, lineHeight: 1.6 }}>
              CivicShield pairs a 35-scheme eligibility engine with a transparent disbursement passbook,
              officer processing timers, and bilingual Hindi–English guidance.
            </p>
            <p className="hindi-sub" style={{ margin: "0 0 28px", fontSize: 14, color: "var(--saffron)", fontWeight: 600 }}>
              आपका अधिकार, आपका पैसा — बिना बिचौलियों के सीधी ट्रैकिंग और समय-सीमा जवाबदेही।
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 28 }}>
              <Link to={user ? "/finder" : "/auth"} className="btn btn-primary">
                <span>Launch Citizen Passbook</span>
                <ArrowRight size={16} />
              </Link>
              <a href="#gazette-index" className="btn btn-outline">
                <span>Browse 35 Schemes Index</span>
              </a>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                gap: 16,
                borderTop: "1px solid var(--rule)",
                paddingTop: 18,
              }}
            >
              <div>
                <div className="font-mono-num" style={{ fontSize: 22, fontWeight: 700 }}>35</div>
                <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>Verified Govt Schemes</div>
              </div>
              <div>
                <div className="font-mono-num" style={{ fontSize: 22, fontWeight: 700, color: "var(--verdigris)" }}>4-Stage</div>
                <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>Live DBT Milestones</div>
              </div>
              <div>
                <div className="font-mono-num" style={{ fontSize: 22, fontWeight: 700, color: "var(--saffron)" }}>1064</div>
                <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>SLA Vigilance Desk</div>
              </div>
            </div>
          </div>

          {/* Specimen Passbook Card */}
          <div className="sheet rise-in" style={{ padding: 22, position: "relative" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px dashed var(--rule-strong)",
                paddingBottom: 14,
                marginBottom: 16,
              }}
            >
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--ink-muted)" }}>
                  Specimen Passbook Folio
                </div>
                <div className="font-display" style={{ fontSize: 20, fontWeight: 600 }}>
                  PM-KISAN Samman Nidhi
                </div>
              </div>
              <span className="stamp stamp-verdigris">e-KYC Verified</span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
              <div className="sheet-muted" style={{ padding: 12 }}>
                <div style={{ fontSize: 11, color: "var(--ink-muted)" }}>Annual Entitlement</div>
                <div className="font-mono-num" style={{ fontSize: 20, fontWeight: 700, color: "var(--ink)" }}>₹6,000</div>
              </div>
              <div className="sheet-muted" style={{ padding: 12 }}>
                <div style={{ fontSize: 11, color: "var(--ink-muted)" }}>Credited via DBT</div>
                <div className="font-mono-num" style={{ fontSize: 20, fontWeight: 700, color: "var(--verdigris)" }}>₹4,000</div>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
              {[
                ["1st Instalment · पहली किस्त", "Credited", "₹2,000", "var(--verdigris)"],
                ["2nd Instalment · दूसरी किस्त", "Credited", "₹2,000", "var(--verdigris)"],
                ["3rd Instalment · तीसरी किस्त", "Officer SLA Watch", "₹2,000", "var(--saffron)"],
              ].map(([label, state, amt, clr]) => (
                <div
                  key={label}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "9px 12px",
                    borderRadius: 8,
                    border: "1px solid var(--rule)",
                    background: "var(--surface-subtle)",
                    fontSize: 12.5,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{label}</div>
                    <div style={{ fontSize: 11, color: clr, fontWeight: 700 }}>{state}</div>
                  </div>
                  <div className="font-mono-num" style={{ fontWeight: 700 }}>{amt}</div>
                </div>
              ))}
            </div>

            <div
              style={{
                padding: "10px 12px",
                borderRadius: 8,
                background: "var(--crimson-soft)",
                border: "1px solid var(--crimson-border)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: 12,
              }}
            >
              <span>
                Officer: <strong>Shri R. K. Verma</strong> (<span className="font-mono-num">MP-AGR-0431</span>)
              </span>
              <span className="font-mono-num" style={{ color: "var(--crimson)", fontWeight: 700 }}>30d SLA</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Pillar Editorial Grid */}
      <section style={{ background: "var(--surface)", borderTop: "1px solid var(--rule)", borderBottom: "1px solid var(--rule)", padding: "48px 0" }}>
        <div className="container-editorial">
          <div style={{ maxWidth: 620, marginBottom: 28 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--saffron)", marginBottom: 6 }}>
              How The System Works
            </div>
            <h2 className="font-display" style={{ margin: 0, fontSize: 30, fontWeight: 600 }}>
              Built like a public ledger, not a black-box portal.
            </h2>
          </div>

          <div className="pillar-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 18 }}>
            {PILLARS.map((p) => {
              const Icon = p.icon;
              return (
                <div key={p.num} className="sheet-muted" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span className="font-mono-num" style={{ fontSize: 12, fontWeight: 700, color: "var(--saffron)" }}>{p.num}</span>
                    <Icon size={18} color="var(--ink-secondary)" />
                  </div>
                  <h3 className="font-display" style={{ margin: 0, fontSize: 18, fontWeight: 600, lineHeight: 1.25 }}>{p.title}</h3>
                  <div className="hindi-sub" style={{ fontSize: 12, color: "var(--ink-muted)", fontWeight: 600 }}>{p.titleHi}</div>
                  <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-secondary)", lineHeight: 1.55 }}>{p.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Scheme Gazette Preview */}
      <section id="gazette-index" className="container-editorial" style={{ paddingTop: 48, paddingBottom: 64 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16, marginBottom: 22 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--verdigris)", marginBottom: 4 }}>
              Live MongoDB Gazette Preview
            </div>
            <h2 className="font-display" style={{ margin: 0, fontSize: 28, fontWeight: 600 }}>
              Explore Official Schemes by Sector
            </h2>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {categories.map((cat) => (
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

        <div className="scheme-preview-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 16 }}>
          {featuredSchemes.map((s) => (
            <div key={s._id} className="sheet" style={{ padding: 18, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span className="stamp stamp-neutral">{s.category}</span>
                  <span className="font-mono-num" style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>
                    #{String(s.schemeNumber).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="font-display" style={{ margin: "0 0 4px", fontSize: 18, fontWeight: 600 }}>{s.name}</h3>
                <div className="hindi-sub" style={{ fontSize: 12, color: "var(--ink-muted)", marginBottom: 10 }}>{s.nameHi}</div>
                <p style={{ margin: 0, fontSize: 13, color: "var(--ink-secondary)", lineHeight: 1.5 }}>{s.description}</p>
              </div>
              <div style={{ borderTop: "1px solid var(--rule)", paddingTop: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--verdigris)" }}>{s.benefit}</span>
                <Link to={user ? "/finder" : "/auth"} style={{ fontSize: 12.5, fontWeight: 700, color: "var(--saffron)" }}>
                  Check Fit →
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="sheet-muted" style={{ marginTop: 28, padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <MessageSquareText size={22} color="var(--saffron)" />
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>Need help in Hindi or English?</div>
              <div style={{ fontSize: 13, color: "var(--ink-secondary)" }}>
                Sign in as Citizen or Nodal Officer in one click to explore the full 35-scheme MERN ledger.
              </div>
            </div>
          </div>
          <Link to={user ? "/dashboard" : "/auth"} className="btn btn-saffron">
            <span>Enter Portal</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <style>{`
        @media (max-width: 960px) {
          .hero-split { grid-template-columns: 1fr !important; }
          .pillar-grid { grid-template-columns: 1fr 1fr !important; }
          .scheme-preview-grid { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 620px) {
          .pillar-grid, .scheme-preview-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
