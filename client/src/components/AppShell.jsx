import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  BookOpenCheck,
  Compass,
  ShieldAlert,
  ClipboardCheck,
  LogOut,
  MessageSquareText,
  BadgeCheck,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import HindiAssistantDrawer from "./HindiAssistantDrawer";

export default function AppShell({ title, subtitle, hindiTag, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navItems = [
    { to: "/dashboard", label: "Citizen Passbook", labelHi: "मेरी योजनाएँ", icon: BookOpenCheck },
    { to: "/finder", label: "Scheme Discovery", labelHi: "35 योजना खोजें", icon: Compass },
    { to: "/grievances", label: "Vigilance & Reports", labelHi: "शिकायत दर्ज", icon: ShieldAlert },
    ...(user?.role === "admin"
      ? [{ to: "/admin", label: "Officer Scrutiny Desk", labelHi: "अधिकारी डेस्क", icon: ClipboardCheck }]
      : []),
  ];

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--paper)" }}>
      <div className="tricolor-hairline" />

      {/* Top Editorial Bar */}
      <header
        style={{
          background: "var(--surface)",
          borderBottom: "1px solid var(--rule)",
          position: "sticky",
          top: 0,
          zIndex: 40,
        }}
      >
        <div
          className="container-editorial"
          style={{
            height: 66,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle navigation"
              className="btn btn-outline btn-sm mobile-only-btn"
              style={{ display: "none", padding: 8 }}
            >
              {mobileNavOpen ? <X size={16} /> : <Menu size={16} />}
            </button>

            <NavLink to="/dashboard" style={{ display: "flex", alignItems: "center", gap: 11 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  background: "var(--ink)",
                  color: "var(--paper)",
                  display: "grid",
                  placeItems: "center",
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: 18,
                  border: "1px solid var(--ink)",
                }}
              >
                CS
              </div>
              <div>
                <div className="font-display" style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.1 }}>
                  CivicShield
                </div>
                <div style={{ fontSize: 11, color: "var(--ink-muted)", letterSpacing: "0.04em", textTransform: "uppercase" }}>
                  JanSeva Welfare Ledger
                </div>
              </div>
            </NavLink>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setAssistantOpen(true)}
              style={{ borderColor: "var(--saffron-border)", background: "var(--saffron-soft)", color: "var(--saffron)" }}
            >
              <MessageSquareText size={15} />
              <span>हिंदी / EN सहायक</span>
            </button>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "5px 11px",
                borderRadius: 999,
                background: "var(--surface-subtle)",
                border: "1px solid var(--rule)",
              }}
            >
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ink)", lineHeight: 1.15 }}>
                  {user?.name || "Citizen"}
                </div>
                <div style={{ fontSize: 10.5, color: "var(--ink-muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                  {user?.role === "admin" ? "Nodal Officer" : user?.profile?.state || "Citizen"}
                </div>
              </div>
              {user?.profile?.digilockerVerified && (
                <BadgeCheck size={16} color="var(--verdigris)" title="DigiLocker e-KYC Verified" />
              )}
            </div>

            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout} title="Sign out">
              <LogOut size={14} />
              <span className="hide-sm">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Grid */}
      <div
        className="container-editorial shell-grid"
        style={{
          flex: 1,
          width: "100%",
          display: "grid",
          gridTemplateColumns: "240px 1fr",
          gap: 28,
          paddingTop: 26,
          paddingBottom: 56,
          alignItems: "start",
        }}
      >
        {/* Left Ledger Rail */}
        <aside
          className={`shell-rail ${mobileNavOpen ? "open" : ""}`}
          style={{
            position: "sticky",
            top: 90,
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <nav className="sheet" style={{ padding: 10, display: "flex", flexDirection: "column", gap: 4 }}>
            <div
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "var(--ink-muted)",
                padding: "8px 12px 4px",
              }}
            >
              Registry Sections
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileNavOpen(false)}
                  style={({ isActive }) => ({
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "10px 12px",
                    borderRadius: 9,
                    background: isActive ? "var(--ink)" : "transparent",
                    color: isActive ? "#ffffff" : "var(--ink-secondary)",
                    transition: "all 0.15s ease",
                  })}
                >
                  {({ isActive }) => (
                    <>
                      <Icon size={17} color={isActive ? "#f6c19b" : "var(--ink-muted)"} />
                      <div>
                        <div style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.2 }}>{item.label}</div>
                        <div
                          className="hindi-sub"
                          style={{
                            fontSize: 11,
                            color: isActive ? "rgba(255,255,255,0.72)" : "var(--ink-muted)",
                          }}
                        >
                          {item.labelHi}
                        </div>
                      </div>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Citizen e-KYC Status Card */}
          <div className="sheet-muted" style={{ padding: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--ink-muted)", marginBottom: 8 }}>
              Citizen Folio
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ink)", marginBottom: 4 }}>
              {user?.profile?.occupation ? `${user.profile.occupation.toUpperCase()} · ` : ""}
              {user?.profile?.category?.toUpperCase() || "GENERAL"}
            </div>
            <div className="font-mono-num" style={{ fontSize: 12, color: "var(--ink-secondary)", marginBottom: 10 }}>
              Income: ₹{(user?.profile?.income || 0).toLocaleString("en-IN")}/yr
            </div>
            <div className={`stamp ${user?.profile?.digilockerVerified ? "stamp-verdigris" : "stamp-amber"}`}>
              {user?.profile?.digilockerVerified
                ? `e-KYC Verified · XX${user.profile.aadhaarLast4 || "4829"}`
                : "DigiLocker Pending"}
            </div>
          </div>

          <div className="sheet-muted" style={{ padding: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "var(--crimson)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>
              Anti-Corruption Helpline
            </div>
            <div className="font-mono-num" style={{ fontSize: 19, fontWeight: 700, color: "var(--ink)" }}>
              1064 / 1964
            </div>
            <div style={{ fontSize: 11.5, color: "var(--ink-muted)", marginTop: 2 }}>
              Toll-free vigilance desk for unlawful demand or SLA breach.
            </div>
          </div>
        </aside>

        {/* Main Content Canvas */}
        <main className="rise-in" style={{ minWidth: 0 }}>
          {(title || subtitle) && (
            <div
              style={{
                borderBottom: "1px solid var(--rule)",
                paddingBottom: 18,
                marginBottom: 24,
                display: "flex",
                flexWrap: "wrap",
                alignItems: "flex-end",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <div>
                {hindiTag && (
                  <div
                    className="hindi-sub"
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: "var(--saffron)",
                      marginBottom: 4,
                    }}
                  >
                    {hindiTag}
                  </div>
                )}
                <h1 className="font-display" style={{ margin: 0, fontSize: 30, fontWeight: 600, lineHeight: 1.15 }}>
                  {title}
                </h1>
                {subtitle && (
                  <p style={{ margin: "6px 0 0", fontSize: 14, color: "var(--ink-secondary)" }}>{subtitle}</p>
                )}
              </div>
            </div>
          )}

          {children}
        </main>
      </div>

      <HindiAssistantDrawer open={assistantOpen} onClose={() => setAssistantOpen(false)} />

      <style>{`
        @media (max-width: 900px) {
          .shell-grid {
            grid-template-columns: 1fr !important;
            gap: 18px !important;
          }
          .mobile-only-btn {
            display: inline-flex !important;
          }
          .hide-sm {
            display: none !important;
          }
          .shell-rail {
            display: none !important;
          }
          .shell-rail.open {
            display: flex !important;
            position: static !important;
          }
        }
      `}</style>
    </div>
  );
}
