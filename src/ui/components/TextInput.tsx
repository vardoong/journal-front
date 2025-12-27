import { theme } from "@/ui/theme";
import React from "react";

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const { style, ...rest } = props;
  return (
    <input
      {...rest}
      style={{
        backgroundColor: theme.colors.bg,
        color: theme.colors.text,
        border: `1px solid ${theme.colors.primary}`,
        borderRadius: 10,
        padding: "8px 10px",
        outline: "none",
        ...style,
      }}
    />
  );
}