import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { http, unwrapApiData } from "@/api/http";
import { clearTokens } from "@/features/auth/token";
import { theme } from "@/ui/theme";
import { Card, PrimaryButton } from "@/ui/components";

function MenuLink({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      style={({ isActive }) => ({
        display: "block",
        padding: "10px 12px",
        borderRadius: 10,
        textDecoration: "none",
        color: isActive ? theme.colors.primary : theme.colors.text,
        background: isActive ? theme.colors.bg : "transparent",
        fontWeight: isActive ? 700 : 600,
      })}
    >
      {label}
    </NavLink>
  );
}

// ===== me(헤더 사용자 정보) =====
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
    <div style={{ minHeight: "100vh", display: "flex", backgroundColor: theme.colors.bg, color: theme.colors.text }}>
      <div style={{ width: 240, backgroundColor: theme.colors.surface, padding: 16 }}>
        <div style={{ fontWeight: 900, marginBottom: 12, letterSpacing: 0.5 }}>journal</div>

        <nav style={{ display: "grid", gap: 6 }}>
          <MenuLink to="/" label="Home" />
          <MenuLink to="/members" label="Members" />
          <MenuLink to="/notices" label="Notices" />
        </nav>
      </div>

      <div style={{ flex: 1, padding: 16 }}>
        <Card
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
            padding: "10px 12px",
          }}
        >
          <div style={{ fontWeight: 900 }}>{meLoading ? "Loading..." : formatHeaderUser(me)}</div>
          <PrimaryButton
            type="button"
            onClick={() => {
              clearTokens();
              nav("/login", { replace: true });
            }}
          >
            Logout
          </PrimaryButton>
        </Card>

        <Outlet />
      </div>
    </div>
  );
}