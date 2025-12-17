import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { http, unwrapApiData } from "@/api/http";
import { clearTokens } from "@/features/auth/token";
import type { CSSProperties, ReactNode } from "react";

// ===== 공통 UI 팔레트/컴포넌트 (중복 제거용) =====
export const UI = {
  colors: {
    bg: "#222831",
    surface: "#393E46",
    primary: "#00ADB5",
    text: "#EEEEEE",
  },
} as const;

export function Card({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={{
        backgroundColor: UI.colors.surface,
        borderRadius: 12,
        padding: 12,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const { style, ...rest } = props;
  return (
    <input
      {...rest}
      style={{
        backgroundColor: UI.colors.bg,
        color: UI.colors.text,
        border: `1px solid ${UI.colors.primary}`,
        borderRadius: 10,
        padding: "8px 10px",
        outline: "none",
        ...style,
      }}
    />
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  const { style, ...rest } = props;
  return (
    <select
      {...rest}
      style={{
        backgroundColor: UI.colors.bg,
        color: UI.colors.text,
        border: `1px solid ${UI.colors.primary}`,
        borderRadius: 10,
        padding: "6px 8px",
        ...style,
      }}
    />
  );
}

export function PrimaryButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { style, disabled, ...rest } = props;
  return (
    <button
      {...rest}
      disabled={disabled}
      style={{
        backgroundColor: UI.colors.primary,
        color: UI.colors.bg,
        border: "none",
        padding: "8px 12px",
        borderRadius: 10,
        fontWeight: 800,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.6 : 1,
        ...style,
      }}
    />
  );
}

export function SecondaryButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { style, disabled, ...rest } = props;
  return (
    <button
      {...rest}
      disabled={disabled}
      style={{
        backgroundColor: UI.colors.bg,
        color: UI.colors.text,
        border: `1px solid ${UI.colors.primary}`,
        padding: "8px 12px",
        borderRadius: 10,
        fontWeight: 700,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.6 : 1,
        ...style,
      }}
    />
  );
}

function MenuLink({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      style={({ isActive }) => ({
        display: "block",
        padding: "10px 12px",
        borderRadius: 10,
        textDecoration: "none",
        color: isActive ? UI.colors.primary : UI.colors.text,
        background: isActive ? UI.colors.bg : "transparent",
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
    <div style={{ minHeight: "100vh", display: "flex", backgroundColor: UI.colors.bg, color: UI.colors.text }}>
      <div style={{ width: 240, backgroundColor: UI.colors.surface, padding: 16 }}>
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