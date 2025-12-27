import { theme } from "@/ui/theme";
import React from "react";

export function SecondaryButton(
  props: React.ButtonHTMLAttributes<HTMLButtonElement>,
) {
  const { style, disabled, ...rest } = props;
  return (
    <button
      {...rest}
      disabled={disabled}
      style={{
        backgroundColor: theme.colors.bg,
        color: theme.colors.text,
        border: `1px solid ${theme.colors.primary}`,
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