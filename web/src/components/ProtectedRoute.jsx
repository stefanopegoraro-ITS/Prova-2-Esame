import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.ruolo)) {
    // Se il ruolo non è autorizzato, rimanda alla dashboard principale
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};
