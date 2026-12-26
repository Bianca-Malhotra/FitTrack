interface MomentumCardProps {
  score: number;
  title?: string;
  message?: string;
  completedItems?: number;
  totalItems?: number;
}

export default function MomentumCard({
  score,
  title = "Your Momentum",
  message = "Small actions are adding up. Keep going.",
  completedItems,
  totalItems,
}: MomentumCardProps) {
  const safeScore = Math.min(100, Math.max(0, score));

  const getStatus = () => {
    if (safeScore >= 80) return "Strong momentum";
    if (safeScore >= 50) return "Building momentum";
    return "Getting started";
  };

  return (
    <div className="ft-card">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
          flexWrap: "wrap",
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
            Consistency
          </p>

          <h2
            style={{
              margin: "0.35rem 0 0",
              fontSize: "1.35rem",
              fontWeight: 800,
              color: "#0f172a",
            }}
          >
            {title}
          </h2>
        </div>

        <div
          style={{
            width: "76px",
            height: "76px",
            position: "relative",
            display: "grid",
            placeItems: "center",
            borderRadius: "50%",
            background: `conic-gradient(
              #34d399 ${safeScore * 3.6}deg,
              #e2e8f0 ${safeScore * 3.6}deg
            )`,
          }}
        >
          <div
            style={{
              width: "60px",
              height: "60px",
              display: "grid",
              placeItems: "center",
              borderRadius: "50%",
              background: "#ffffff",
            }}
          >
            <span
              style={{
                fontSize: "1.1rem",
                fontWeight: 800,
                color: "#0f172a",
              }}
            >
              {Math.round(safeScore)}
            </span>
          </div>
        </div>
      </div>

      <div style={{ marginTop: "1.25rem" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1rem",
            marginBottom: "0.5rem",
          }}
        >
          <span
            style={{
              fontSize: "0.82rem",
              fontWeight: 700,
              color: "#059669",
            }}
          >
            {getStatus()}
          </span>

          <span
            style={{
              fontSize: "0.75rem",
              color: "#64748b",
            }}
          >
            {completedItems !== undefined &&
            totalItems !== undefined
              ? `${completedItems}/${totalItems} habits`
              : `${Math.round(safeScore)}%`}
          </span>
        </div>

        <div
          style={{
            height: "8px",
            borderRadius: "999px",
            background: "#e2e8f0",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${safeScore}%`,
              height: "100%",
              borderRadius: "999px",
              background:
                "linear-gradient(90deg, #22d3ee, #34d399)",
              transition: "width 0.4s ease",
            }}
          />
        </div>
      </div>

      <p
        style={{
          margin: "1rem 0 0",
          color: "#64748b",
          fontSize: "0.85rem",
          lineHeight: 1.6,
        }}
      >
        {message}
      </p>
    </div>
  );
}