
import { Navigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import SpinnerFullPage from "../components/SpinnerFullPage";

export default function ProtectedRoutes({ children }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <SpinnerFullPage />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

