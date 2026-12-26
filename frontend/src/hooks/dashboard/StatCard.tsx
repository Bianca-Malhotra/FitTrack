interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: string;
  description?: string;
  trend?: string;
}

export default function StatCard({
  label,
  value,
  unit,
  icon,
  description,
  trend,
}: StatCardProps) {
  return (
    <div className="ft-card">
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "1rem",
        }}
      >
        <div>
          <p
            style={{
              margin: 0,
              fontSize: "0.78rem",
              fontWeight: 700,
              color: "#64748b",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            {label}
          </p>

          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: "0.35rem",
              marginTop: "0.45rem",
            }}
          >
            <span
              style={{
                fontSize: "1.8rem",
                fontWeight: 800,
                color: "#0f172a",
                letterSpacing: "-0.03em",
              }}
            >
              {value}
            </span>

            {unit && (
              <span
                style={{
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  color: "#64748b",
                }}
              >
                {unit}
              </span>
            )}
          </div>
        </div>

        {icon && (
          <div
            style={{
              width: "42px",
              height: "42px",
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
              borderRadius: "12px",
              background: "#f0fdfa",
              fontSize: "1.2rem",
            }}
          >
            {icon}
          </div>
        )}
      </div>

      {(description || trend) && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
            marginTop: "1rem",
          }}
        >
          {description && (
            <span
              style={{
                fontSize: "0.78rem",
                color: "#64748b",
              }}
            >
              {description}
            </span>
          )}

          {trend && (
            <span
              style={{
                fontSize: "0.75rem",
                fontWeight: 700,
                color: "#059669",
              }}
            >
              {trend}
            </span>
          )}
        </div>
      )}
    </div>
  );
}