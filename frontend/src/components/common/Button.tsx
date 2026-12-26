interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  variant?: "primary" | "secondary" | "danger" | "ghost";
  disabled?: boolean;
  className?: string;
}

export default function Button({
  children,
  onClick,
  type = "button",
  variant = "primary",
  disabled = false,
  className = "",
}: ButtonProps) {
  const baseStyle: React.CSSProperties = {
    border: "none",
    borderRadius: "12px",
    padding: "0.75rem 1.1rem",
    fontSize: "0.9rem",
    fontWeight: 700,
    cursor: disabled ? "not-allowed" : "pointer",
    transition: "all 0.2s ease",
    opacity: disabled ? 0.6 : 1,
  };

  const variantStyles: Record<
    NonNullable<ButtonProps["variant"]>,
    React.CSSProperties
  > = {
    primary: {
      background: "#111827",
      color: "#ffffff",
    },
    secondary: {
      background: "#e2e8f0",
      color: "#0f172a",
    },
    danger: {
      background: "#fee2e2",
      color: "#b91c1c",
    },
    ghost: {
      background: "transparent",
      color: "#475569",
    },
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={className}
      style={{
        ...baseStyle,
        ...variantStyles[variant],
      }}
    >
      {children}
    </button>
  );
}