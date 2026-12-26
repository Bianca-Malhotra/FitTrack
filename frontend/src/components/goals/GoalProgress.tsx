interface GoalProgressProps {
  progress: number;
  current?: string | number;
  target?: string | number;
  unit?: string;
  showLabels?: boolean;
}

export default function GoalProgress({
  progress,
  current,
  target,
  unit,
  showLabels = true,
}: GoalProgressProps) {
  const safeProgress = Math.min(
    100,
    Math.max(0, progress),
  );

  return (
    <div style={{ width: "100%" }}>
      {showLabels && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
            marginBottom: "0.5rem",
          }}
        >
          <span
            style={{
              fontSize: "0.78rem",
              fontWeight: 700,
              color: "#64748b",
            }}
          >
            Progress
          </span>

          <span
            style={{
              fontSize: "0.78rem",
              fontWeight: 800,
              color: "#059669",
            }}
          >
            {Math.round(safeProgress)}%
          </span>
        </div>
      )}

      <div
        style={{
          width: "100%",
          height: "8px",
          borderRadius: "999px",
          background: "#e2e8f0",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${safeProgress}%`,
            height: "100%",
            borderRadius: "999px",
            background:
              "linear-gradient(90deg, #22d3ee, #34d399)",
            transition: "width 0.4s ease",
          }}
        />
      </div>

      {(current !== undefined || target !== undefined) && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "0.5rem",
            fontSize: "0.75rem",
            color: "#64748b",
          }}
        >
          <span>
            Current:{" "}
            <strong style={{ color: "#334155" }}>
              {current}
              {unit ? ` ${unit}` : ""}
            </strong>
          </span>

          <span>
            Target:{" "}
            <strong style={{ color: "#334155" }}>
              {target}
              {unit ? ` ${unit}` : ""}
            </strong>
          </span>
        </div>
      )}
    </div>
  );
}