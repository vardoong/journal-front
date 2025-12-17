import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { clearTokens } from "@/features/auth/token";

function MenuLink({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      style={({ isActive }) => ({
        display: "block",
        padding: "8px 10px",
        borderRadius: 8,
        textDecoration: "none",
        color: "inherit",
        background: isActive ? "#f3f4f6" : "transparent",
        fontWeight: isActive ? 700 : 500,
      })}
    >
      {label}
    </NavLink>
  );
}

export default function AppLayout() {
  const nav = useNavigate();

  return (
    <div style={{ minHeight: "100vh", display: "flex" }}>
      <div style={{ width: 240, borderRight: "1px solid #e5e7eb", padding: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 12 }}>journal</div>

        <nav style={{ display: "grid", gap: 6 }}>
          <MenuLink to="/" label="Home" />
          <MenuLink to="/members" label="Members" />
          <MenuLink to="/notices" label="Notices" />
        </nav>
      </div>

      <div style={{ flex: 1, padding: 16 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <div style={{ fontWeight: 700 }}>Admin</div>
          <button
            type="button"
            onClick={() => {
              clearTokens();
              nav("/login", { replace: true });
            }}
          >
            Logout
          </button>
        </div>

        <Outlet />
      </div>
    </div>
  );
}