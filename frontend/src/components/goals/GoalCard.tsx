import GoalProgress from "./GoalProgress";

interface GoalCardProps {
  title: string;
  description?: string;
  current: string | number;
  target: string | number;
  unit?: string;
  progress: number;
  type?: "SHORT_TERM" | "LONG_TERM";
  status?: "On Track" | "Needs Attention" | "Completed";
  onComplete?: () => void;
}

export default function GoalCard({
  title,
  description,
  current,
  target,
  unit,
  progress,
  type = "SHORT_TERM",
  status = "On Track",
  onComplete,
}: GoalCardProps) {
  const isCompleted = status === "Completed";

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
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                padding: "0.25rem 0.55rem",
                borderRadius: "999px",
                background:
                  type === "LONG_TERM"
                    ? "#ede9fe"
                    : "#e0f2fe",
                color:
                  type === "LONG_TERM"
                    ? "#6d28d9"
                    : "#0369a1",
                fontSize: "0.68rem",
                fontWeight: 800,
              }}
            >
              {type === "LONG_TERM"
                ? "LONG TERM"
                : "SHORT TERM"}
            </span>

            <span
              style={{
                padding: "0.25rem 0.55rem",
                borderRadius: "999px",
                background: isCompleted
                  ? "#dcfce7"
                  : status === "Needs Attention"
                    ? "#fef3c7"
                    : "#ecfdf5",
                color: isCompleted
                  ? "#15803d"
                  : status === "Needs Attention"
                    ? "#b45309"
                    : "#047857",
                fontSize: "0.68rem",
                fontWeight: 800,
              }}
            >
              {status}
            </span>
          </div>

          <h3
            style={{
              margin: "0.7rem 0 0",
              fontSize: "1.05rem",
              fontWeight: 800,
              color: "#0f172a",
            }}
          >
            {title}
          </h3>

          {description && (
            <p
              style={{
                margin: "0.4rem 0 0",
                color: "#64748b",
                fontSize: "0.82rem",
                lineHeight: 1.5,
              }}
            >
              {description}
            </p>
          )}
        </div>

        {!isCompleted && onComplete && (
          <button
            type="button"
            onClick={onComplete}
            style={{
              flexShrink: 0,
              border: "1px solid #cbd5e1",
              borderRadius: "10px",
              padding: "0.55rem 0.75rem",
              background: "#ffffff",
              color: "#334155",
              fontSize: "0.75rem",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Complete
          </button>
        )}
      </div>

      <div style={{ marginTop: "1.25rem" }}>
        <GoalProgress
          progress={progress}
          current={current}
          target={target}
          unit={unit}
        />
      </div>
    </div>
  );
}