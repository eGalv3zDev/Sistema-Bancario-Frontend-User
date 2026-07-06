import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../../features/auth/authStore.js";

export const ProtectedRoute = () => {
  const { isAuthenticated, user, isLoadingAuth } = useAuthStore();

  if (isLoadingAuth) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};
