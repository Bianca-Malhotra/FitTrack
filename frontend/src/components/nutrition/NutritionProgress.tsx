interface NutritionProgressProps {
  label: string;
  current: number;
  target: number;
  unit?: string;
}

export default function NutritionProgress({
  label,
  current,
  target,
  unit = "",
}: NutritionProgressProps) {
  const percentage =
    target > 0
      ? Math.min(100, Math.max(0, (current / target) * 100))
      : 0;

  return (
    <div>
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
            fontSize: "0.8rem",
            fontWeight: 700,
            color: "#475569",
          }}
        >
          {label}
        </span>

        <span
          style={{
            fontSize: "0.78rem",
            fontWeight: 700,
            color: "#64748b",
          }}
        >
          {current}
          {unit} / {target}
          {unit}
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
            width: `${percentage}%`,
            height: "100%",
            borderRadius: "999px",
            background:
              "linear-gradient(90deg, #f59e0b, #34d399)",
            transition: "width 0.4s ease",
          }}
        />
      </div>
    </div>
  );
}