interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({
  icon = "○",
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "3rem 1.5rem",
        borderRadius: "16px",
        background: "#f8fafc",
        border: "1px dashed #cbd5e1",
      }}
    >
      <div
        style={{
          width: "56px",
          height: "56px",
          display: "grid",
          placeItems: "center",
          marginBottom: "1rem",
          borderRadius: "16px",
          background: "#e0f2fe",
          color: "#0369a1",
          fontSize: "1.5rem",
        }}
      >
        {icon}
      </div>

      <h3
        style={{
          margin: 0,
          fontSize: "1rem",
          fontWeight: 800,
          color: "#0f172a",
        }}
      >
        {title}
      </h3>

      {description && (
        <p
          style={{
            maxWidth: "420px",
            margin: "0.5rem 0 0",
            color: "#64748b",
            fontSize: "0.9rem",
            lineHeight: 1.6,
          }}
        >
          {description}
        </p>
      )}

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          style={{
            marginTop: "1.25rem",
            border: "none",
            borderRadius: "10px",
            padding: "0.7rem 1rem",
            background: "#111827",
            color: "#ffffff",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}