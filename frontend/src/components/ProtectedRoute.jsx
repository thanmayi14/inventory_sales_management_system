import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import Loader from "./Loader/Loader";

function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Wait until the app finishes checking the saved session
  if (loading) {
    return (
      <Loader
        message="Checking authentication..."
        fullScreen={true}
      />
    );
  }

  // Redirect users without a valid session to the login page
  const token = localStorage.getItem("token");

  if (!token || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // Allow authenticated users to access protected pages
  return <Outlet />;
}

export default ProtectedRoute;