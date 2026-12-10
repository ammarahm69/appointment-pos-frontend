import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { NotificationCenter } from "../components/NotificationCenter";

const links = [
  ["/", "Overview", "⌂"],
  ["/appointments", "Appointments", "◷"],
  ["/calendar", "Calendar", "▦"],
  ["/patients", "Patients", "♙"],
  ["/doctors", "Doctors", "✚"],
  ["/schedules", "Schedules", "◷"],
  ["/notifications", "Notifications", "♢"]
] as const;

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">+</span><span>CareDesk</span></div>
      <div className="workspace-label">CLINIC WORKSPACE</div>
      <nav className="sidebar-nav">
        {links.map(([to, label, icon]) => <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><span className="nav-icon">{icon}</span>{label}</NavLink>)}
      </nav>
      <div className="sidebar-bottom"><div className="help-card"><strong>Need a hand?</strong><span>Check your clinic setup</span><button onClick={() => navigate("/settings")}>View settings</button></div><button className="logout-link" onClick={() => void logout()}>↪ <span>Sign out</span></button></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><div className="mobile-brand"><span className="brand-mark">+</span>CareDesk</div><div className="topbar-spacer" /><NotificationCenter /><div className="user-menu"><span className="avatar">{user?.firstName?.[0]}{user?.lastName?.[0]}</span><div><strong>{user?.firstName} {user?.lastName}</strong><small>{user?.role}</small></div></div></header>
      <div className="page-content"><Outlet /></div>
    </main>
  </div>;
}
