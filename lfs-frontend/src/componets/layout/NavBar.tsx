import { NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import type { UserRole } from "../../types/enums";


const NAV_LINKS: Record<UserRole, { to: string; label: string }[]> = {
  Farmer: [
    { to: "/farmer/profile", label: "My Profile" },
    { to: "/farmer/applications", label: "My Applications" },
    { to: "/farmer/apply", label: "Apply for a Grant" },
  ],
  ExtensionOfficer: [
    { to: "/officer/visits", label: "My Visits" },
    { to: "/officer/visits/new", label: "Log a Visit" },
    { to: "/officer/farmers", label: "Verify Farmers" },
  ],
 DistrictCoordinator: [
    { to: "/coordinator/review", label: "Review Queue" },
    { to: "/farm-map", label: "Farm Map" },
  ],
  ProvincialAdmin: [
    { to: "/admin/dashboard", label: "Dashboard" },
    { to: "/farm-map", label: "Farm Map" },
    { to: "/admin/staff/new", label: "Create Staff" },
  ],
};

export default function NavBar() {
  const { user, role, logout } = useAuth();
  if (!role) return null;

  return (
    <header className="navbar">
      <span className="navbar-brand">Limpopo Farmer Support Portal</span>

      <nav className="navbar-links">
        {NAV_LINKS[role].map((link) => (
         
          <NavLink
            key={link.to}
            to={link.to}
            end 
            className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="navbar-user">
        <span>{user?.fullName}</span>
 
        <button className="btn btn-secondary" onClick={logout}>Log out</button>
      </div>
    </header>
  );
}