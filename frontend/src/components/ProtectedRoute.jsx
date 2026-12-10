import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Loader2 } from "lucide-react";

export function ProtectedRoute({ segment, roles, children }) {
  const { user, loading, segments } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-7 w-7 animate-spin text-[#464feb]" />
      </div>
    );
  }

  if (!user) {
    const loginTarget =
      segment === "VENDOR"
        ? "/employer-portal"
        : segment === "CUSTOMER"
          ? "/seeker-portal"
          : "/login";
    return <Navigate to={loginTarget} replace />;
  }

  if (segment === "CUSTOMER" && !segments.customer) {
    return <Navigate to={segments.admin ? "/admin" : "/employer"} replace />;
  }

  if (segment === "VENDOR" && !segments.vendor) {
    return <Navigate to={segments.admin ? "/admin" : "/vendor/activate"} replace />;
  }

  if (segment === "ADMIN" && !segments.admin) {
    return <Navigate to={segments.vendor ? "/employer" : "/seeker"} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    const fallback =
      user.role === "ADMIN"
        ? "/admin"
        : segments.vendor
          ? "/employer"
          : "/seeker";
    return <Navigate to={fallback} replace />;
  }

  return children;
}
