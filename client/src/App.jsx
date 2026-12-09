import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import SchemeDetailPage from "./pages/SchemeDetailPage";
import SchemeFinderPage from "./pages/SchemeFinderPage";
import GrievancesPage from "./pages/GrievancesPage";
import AdminDeskPage from "./pages/AdminDeskPage";

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "var(--paper)", color: "var(--ink-muted)" }}>
        Loading CivicShield Ledger...
      </div>
    );
  }
  if (!user) return <Navigate to="/auth" replace />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/schemes/:id"
        element={
          <ProtectedRoute>
            <SchemeDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/finder"
        element={
          <ProtectedRoute>
            <SchemeFinderPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/grievances"
        element={
          <ProtectedRoute>
            <GrievancesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly>
            <AdminDeskPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
