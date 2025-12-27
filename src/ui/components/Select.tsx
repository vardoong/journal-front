import { theme } from "@/ui/theme";
import React from "react";

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  const { style, ...rest } = props;
  return (
    <select
      {...rest}
      style={{
        backgroundColor: theme.colors.bg,
        color: theme.colors.text,
        border: `1px solid ${theme.colors.primary}`,
        borderRadius: 10,
        padding: "6px 8px",
        ...style,
      }}
    />
  );
}