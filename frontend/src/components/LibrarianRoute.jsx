import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const LibrarianRoute = ({ children }) => {
  const { isAuthenticated, isLibrarian, loading } = useAuth();

  if (loading) {
    return <div className="text-center p-5">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isLibrarian) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default LibrarianRoute;


