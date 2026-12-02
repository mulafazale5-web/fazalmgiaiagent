import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function AuthLoadingScreen() {
  return (
    <div className="min-h-[60vh] flex-1 flex flex-col items-center justify-center gap-3 p-6 text-slate-600 dark:text-slate-300">
      <Loader2 className="w-7 h-7 animate-spin text-blue-600 dark:text-blue-400" />
      <p className="text-sm font-medium">Verifying authentication...</p>
    </div>
  );
}

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <AuthLoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

export function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <AuthLoadingScreen />;
  }

  if (user) {
    return <Navigate to="/chat" replace />;
  }

  return <>{children}</>;
}
