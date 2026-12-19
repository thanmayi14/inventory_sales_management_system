import { Outlet } from "react-router-dom";
import Footer from "../components/Footer/Footer";
import "./AuthLayout.css";

function AuthLayout() {
  return (
    <div className="auth-layout">
      <main className="auth-main">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

export default AuthLayout;