
import { Navigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import SpinnerFullPage from "../components/SpinnerFullPage";

export default function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <SpinnerFullPage />;
  }

  if (isAuthenticated) {
    return <Navigate to="/app/cities" replace />;
  }

  return children;
}

