interface MealCardProps {
  name: string;
  time: string;
  calories: number;
  protein: number;
  type?: string;
  onClick?: () => void;
}

export default function MealCard({
  name,
  time,
  calories,
  protein,
  type,
  onClick,
}: MealCardProps) {
  return (
    <div
      className="ft-card"
      onClick={onClick}
      style={{
        cursor: onClick ? "pointer" : "default",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "1rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "0.85rem",
            minWidth: 0,
          }}
        >
          <div
            style={{
              width: "44px",
              height: "44px",
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
              borderRadius: "12px",
              background: "#fef3c7",
              fontSize: "1.2rem",
            }}
          >
            🍽️
          </div>

          <div>
            <h3
              style={{
                margin: 0,
                fontSize: "0.95rem",
                fontWeight: 800,
                color: "#0f172a",
              }}
            >
              {name}
            </h3>

            <p
              style={{
                margin: "0.25rem 0 0",
                fontSize: "0.76rem",
                color: "#64748b",
              }}
            >
              {time}
              {type ? ` • ${type}` : ""}
            </p>
          </div>
        </div>

        <div
          style={{
            textAlign: "right",
            flexShrink: 0,
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: "0.95rem",
              fontWeight: 800,
              color: "#0f172a",
            }}
          >
            {calories} kcal
          </p>

          <p
            style={{
              margin: "0.25rem 0 0",
              fontSize: "0.75rem",
              color: "#059669",
              fontWeight: 700,
            }}
          >
            {protein}g protein
          </p>
        </div>
      </div>
    </div>
  );
}