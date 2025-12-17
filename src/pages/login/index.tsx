import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "@/features/auth/api";
import { setTokens } from "@/features/auth/token";

export default function LoginPage() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    try {
      const res = await login({ email, password });
      setTokens(res);
      nav("/", { replace: true });
    } catch (e) {
      setError("로그인에 실패했습니다.");
      console.warn(e);
    }
  }

  return (
    <div style={{ maxWidth: 360, margin: "60px auto" }}>
      <h1>Login</h1>

      <form onSubmit={onSubmit} style={{ display: "grid", gap: 8 }}>
        <input placeholder="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input
          placeholder="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit">Login</button>
      </form>

      {error && <p style={{ marginTop: 12 }}>{error}</p>}
    </div>
  );
}