import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "@/features/auth/api";
import { setTokens } from "@/features/auth/token";
import { theme } from "@/ui/theme";
import { Card, PrimaryButton, TextInput } from "@/ui/components";

export default function LoginPage() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    try {
      setLoading(true);
      const res = await login({ email, password });
      setTokens(res);
      nav("/", { replace: true });
    } catch (e) {
      setError("로그인에 실패했습니다.");
      console.warn(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: theme.colors.bg,
        color: theme.colors.text,
        padding: 16,
      }}
    >
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ fontWeight: 900, fontSize: 24, marginBottom: 12 }}>journal</div>

        <Card>
          <div style={{ fontWeight: 800, marginBottom: 10 }}>Login</div>

          <form onSubmit={onSubmit} style={{ display: "grid", gap: 10 }}>
            <TextInput
              placeholder="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
            />
            <TextInput
              placeholder="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />

            <PrimaryButton type="submit" disabled={loading || !email || !password}>
              {loading ? "Logging in..." : "Login"}
            </PrimaryButton>
          </form>

          {error && <div style={{ marginTop: 10, color: theme.colors.primary, fontWeight: 700 }}>{error}</div>}
        </Card>

        <div style={{ marginTop: 10, fontSize: 12, opacity: 0.8 }}>API: {import.meta.env.VITE_API_BASE_URL}</div>
      </div>
    </div>
  );
}