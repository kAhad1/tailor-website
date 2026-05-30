import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const DashboardLayout = () => {
  const { logout } = useAuth();
  const nav = useNavigate();

  const handleLogout = () => {
    logout();
    nav("/login");
  };

  return (
    <div className="app-container">
      <aside className="sidebar">
        <h2>Tailor Admin</h2>
        <nav>
          <NavLink
            to="/"
            className={({ isActive }) => isActive ? "active" : ""}
            end
          >
            <span>📏</span> Measurements
          </NavLink>
          <NavLink
            to="/billing"
            className={({ isActive }) => isActive ? "active" : ""}
          >
            <span>🧾</span> Billing
          </NavLink>
          <NavLink
            to="/customers"
            className={({ isActive }) => isActive ? "active" : ""}
          >
            <span>👥</span> Customers
          </NavLink>
        </nav>

        <div style={{ marginTop: "auto" }}>
          <button
            onClick={handleLogout}
            className="btn-logout"
          >
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;

