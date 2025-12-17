import { Outlet } from "react-router-dom";

export default function AppLayout() {
  return (
    <div style={{ minHeight: "100vh", display: "flex" }}>
      <div style={{ width: 240, borderRight: "1px solid #e5e7eb", padding: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 12 }}>journal</div>
      </div>

      <div style={{ flex: 1, padding: 16 }}>
        <Outlet />
      </div>
    </div>
  );
}