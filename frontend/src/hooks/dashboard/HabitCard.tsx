interface HabitCardProps {
  title: string;
  value: string | number;
  target?: string;
  icon?: string;
  completed?: boolean;
  onClick?: () => void;
}

export default function HabitCard({
  title,
  value,
  target,
  icon,
  completed = false,
  onClick,
}: HabitCardProps) {
  return (
    <div
      className="ft-card"
      onClick={onClick}
      style={{
        cursor: onClick ? "pointer" : "default",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.8rem",
          }}
        >
          <div
            style={{
              width: "42px",
              height: "42px",
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
              borderRadius: "12px",
              background: completed ? "#dcfce7" : "#f1f5f9",
              color: completed ? "#15803d" : "#475569",
              fontSize: "1.1rem",
            }}
          >
            {icon ?? "✓"}
          </div>

          <div>
            <p
              style={{
                margin: 0,
                fontSize: "0.9rem",
                fontWeight: 750,
                color: "#0f172a",
              }}
            >
              {title}
            </p>

            {target && (
              <p
                style={{
                  margin: "0.25rem 0 0",
                  fontSize: "0.75rem",
                  color: "#64748b",
                }}
              >
                Target: {target}
              </p>
            )}
          </div>
        </div>

        <div
          style={{
            textAlign: "right",
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: "1rem",
              fontWeight: 800,
              color: completed ? "#15803d" : "#0f172a",
            }}
          >
            {value}
          </p>

          {completed && (
            <span
              style={{
                display: "inline-block",
                marginTop: "0.25rem",
                fontSize: "0.7rem",
                fontWeight: 700,
                color: "#15803d",
              }}
            >
              Completed
            </span>
          )}
        </div>
      </div>
    </div>
  );
}