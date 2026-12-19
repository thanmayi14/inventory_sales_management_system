import { useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import "./Navbar.css";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const displayName =
    user?.name || user?.username || user?.email || "User";

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <h2>Inventory Management</h2>
      </div>

      <div className="navbar-actions">
        <span className="navbar-user">
          Welcome, <strong>{displayName}</strong>
        </span>

        <button
          type="button"
          className="navbar-logout"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;