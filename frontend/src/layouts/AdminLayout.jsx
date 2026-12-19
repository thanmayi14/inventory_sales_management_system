import Navbar from "../components/Navbar/Navbar";
import Sidebar from "../components/Sidebar/Sidebar";
import Footer from "../components/Footer/Footer";
import { Outlet } from "react-router-dom";
import "./AdminLayout.css";

function AdminLayout() {
  return (
    <div className="admin-layout">
      <Navbar />

      <div className="admin-layout-body">
        <Sidebar />

        <main className="admin-main">
          <div className="admin-content">
            <Outlet />
          </div>

          <Footer />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;