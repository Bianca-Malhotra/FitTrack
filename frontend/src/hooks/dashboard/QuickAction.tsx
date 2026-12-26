import { Link } from "react-router-dom";

interface QuickActionProps {
  title: string;
  description: string;
  icon?: string;
  to: string;
}

export default function QuickAction({
  title,
  description,
  icon = "→",
  to,
}: QuickActionProps) {
  return (
    <Link
      to={to}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "1rem",
        padding: "1rem",
        borderRadius: "14px",
        border: "1px solid #e2e8f0",
        background: "#ffffff",
        color: "inherit",
        textDecoration: "none",
        transition:
          "transform 0.2s ease, box-shadow 0.2s ease",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.8rem",
          minWidth: 0,
        }}
      >
        <div
          style={{
            width: "42px",
            height: "42px",
            flexShrink: 0,
            display: "grid",
            placeItems: "center",
            borderRadius: "12px",
            background: "#f0fdfa",
            fontSize: "1.1rem",
          }}
        >
          {icon}
        </div>

        <div style={{ minWidth: 0 }}>
          <h3
            style={{
              margin: 0,
              fontSize: "0.9rem",
              fontWeight: 800,
              color: "#0f172a",
            }}
          >
            {title}
          </h3>

          <p
            style={{
              margin: "0.25rem 0 0",
              fontSize: "0.76rem",
              color: "#64748b",
              lineHeight: 1.4,
            }}
          >
            {description}
          </p>
        </div>
      </div>

      <span
        style={{
          flexShrink: 0,
          fontSize: "1.1rem",
          color: "#64748b",
        }}
      >
        {icon === "→" ? "→" : "›"}
      </span>
    </Link>
  );
}