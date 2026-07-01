import { Navigate, Outlet } from "react-router-dom";
import { Loading } from "./Loading";
import { useAuth } from "../state/AuthContext";

export function ProtectedRoute() {
  const { token, loading } = useAuth();
  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50">
        <Loading label="Checking session" />
      </div>
    );
  }
  return token ? <Outlet /> : <Navigate to="/login" replace />;
}
