import { Routes, Route, Navigate } from "react-router-dom";
import { AuthPage } from "../../features/auth/pages/AuthPage";
import { VerifyEmailPage } from "../../features/auth/pages/VerifyEmailPage";
import { DashboardPage } from "../layouts/DashboardPage";
import { Accounts } from "../../features/accounts/components/Accounts.jsx";
import { Cards } from "../../features/cards/components/Cards.jsx";
import { Transfers } from "../../features/transfers/components/Transfers.jsx";
import { Loans } from "../../features/loans/components/Loans.jsx";
import { Services } from "../../features/services/components/Services.jsx";
import { Statements } from "../../features/accounts/components/Statements.jsx";
import { ProtectedRoute } from "./ProtectedRoute.jsx";
import { useEffect } from "react";
import { useAuthStore } from "../../features/auth/authStore.js";

export const AppRoutes = () => {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const checkAuth = useAuthStore(state => state.checkAuth);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <Routes>
      {/* PUBLIC */}
      <Route path="/" element={
        isAuthenticated ? <Navigate to="/dashboard/accounts" replace /> : <AuthPage />
      } />
      <Route path="/verify-email" element={<VerifyEmailPage />} />

      {/* PROTECTED */}
      <Route path="/dashboard" element={<ProtectedRoute />}>
        <Route element={<DashboardPage />}>
            <Route path="accounts" element={<Accounts />} />
            <Route path="cards" element={<Cards />} />
            <Route path="transfers" element={<Transfers />} />
            <Route path="loans" element={<Loans />} />
            <Route path="services" element={<Services />} />
            <Route path="statements" element={<Statements />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<h1>404 - Página no encontrada</h1>} />
    </Routes>
  );
};