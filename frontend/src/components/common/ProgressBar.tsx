interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  height?: number;
}

export default function ProgressBar({
  value,
  max = 100,
  label,
  showValue = true,
  height = 8,
}: ProgressBarProps) {
  const percentage = Math.min(
    100,
    Math.max(0, (value / max) * 100),
  );

  return (
    <div style={{ width: "100%" }}>
      {(label || showValue) && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "0.5rem",
            gap: "1rem",
          }}
        >
          {label && (
            <span
              style={{
                fontSize: "0.8rem",
                fontWeight: 700,
                color: "#475569",
              }}
            >
              {label}
            </span>
          )}

          {showValue && (
            <span
              style={{
                fontSize: "0.8rem",
                fontWeight: 700,
                color: "#64748b",
              }}
            >
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}

      <div
        style={{
          width: "100%",
          height: `${height}px`,
          borderRadius: "999px",
          background: "#e2e8f0",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${percentage}%`,
            height: "100%",
            borderRadius: "999px",
            background:
              "linear-gradient(90deg, #22d3ee, #34d399)",
            transition: "width 0.4s ease",
          }}
        />
      </div>
    </div>
  );
}