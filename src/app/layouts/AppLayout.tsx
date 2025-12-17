import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { clearTokens } from "@/features/auth/token";
import { useQuery } from "@tanstack/react-query";
import { http, unwrapApiData } from "@/api/http";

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
type MeResponse = {
  id: number;
  name: string;
  nickname?: string;
  email: string;
};

function isMeResponse(x: unknown): x is MeResponse {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  return typeof o.id === "number" && typeof o.name === "string" && typeof o.email === "string";
}

async function fetchMe(): Promise<MeResponse> {
  const res = await http.get("/v1/members/me");
  return unwrapApiData(res.data, isMeResponse);
}

function formatHeaderUser(me?: MeResponse): string {
  if (!me) return "Admin";
  const nick = me.nickname?.trim();
  return nick ? `${me.name}(${nick})` : me.name;
}

export default function AppLayout() {
  const nav = useNavigate();
    
  const { data: me, isLoading: meLoading } = useQuery({
    queryKey: ["me"],
    queryFn: fetchMe,
    staleTime: 60_000,
  });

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
          <div style={{ fontWeight: 700 }}>
            {meLoading ? "Loading..." : formatHeaderUser(me)}
          </div>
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