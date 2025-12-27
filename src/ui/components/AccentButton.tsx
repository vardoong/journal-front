import { theme } from "@/ui/theme";
import React from "react";

export function AccentButton(
  props: React.ButtonHTMLAttributes<HTMLButtonElement>,
) {
  const { style, disabled, ...rest } = props;
  return (
    <button
      {...rest}
      disabled={disabled}
      style={{
        backgroundColor: theme.colors.accent,
        color: theme.colors.bg,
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