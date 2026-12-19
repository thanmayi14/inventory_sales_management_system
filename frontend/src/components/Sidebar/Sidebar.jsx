import { NavLink } from "react-router-dom";
import "./Sidebar.css";

const menuItems = [
  { label: "Dashboard", path: "/dashboard", icon: "📊" },
  { label: "Users", path: "/users", icon: "👥" },
  { label: "Categories", path: "/categories", icon: "🗂️" },
  { label: "Suppliers", path: "/suppliers", icon: "🚚" },
  { label: "Products", path: "/products", icon: "📦" },
  { label: "Customers", path: "/customers", icon: "🧑‍🤝‍🧑" },
  { label: "Purchases", path: "/purchases", icon: "🛒" },
  { label: "Sales", path: "/sales", icon: "💰" },
  { label: "Reports", path: "/reports", icon: "📈" },
  { label: "Profile", path: "/profile", icon: "👤" },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-heading">
        <h3>Menu</h3>
      </div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `sidebar-link${isActive ? " active" : ""}`
            }
          >
            <span className="sidebar-icon" aria-hidden="true">
              {item.icon}
            </span>

            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;