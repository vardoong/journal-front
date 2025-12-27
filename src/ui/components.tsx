import { theme } from "@/ui/theme";

type CardProps = React.HTMLAttributes<HTMLDivElement> & {
  children: React.ReactNode;
};

export function Card({ children, style, className }: CardProps) {
  return (
    <div className={className} style={style}>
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

export function PrimaryButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { style, disabled, ...rest } = props;
  return (
    <button
      {...rest}
      disabled={disabled}
      style={{
        backgroundColor: theme.colors.primary,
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

export function SecondaryButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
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

export function AccentButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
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

export function DangerButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { style, disabled, ...rest } = props;
  return (
    <button
      {...rest}
      disabled={disabled}
      style={{
        backgroundColor: "transparent",
        color: theme.colors.danger,
        border: `1px solid ${theme.colors.danger}`,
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