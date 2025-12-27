import { theme } from "@/ui/theme";

type CardProps = React.HTMLAttributes<HTMLDivElement> & {
  children: React.ReactNode;
};

export function Card({ children, style, className, ...rest }: CardProps) {
  return (
    <div
      {...rest}
      className={className}
      style={{
        backgroundColor: theme.colors.bg,
        borderRadius: 12,
        padding: 16,
        border: `1px solid ${theme.colors.primary}`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}