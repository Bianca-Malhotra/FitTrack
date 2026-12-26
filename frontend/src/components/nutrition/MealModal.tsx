import { useState } from "react";
import Modal from "../common/Modal";
import Button from "../common/Button";

interface MealModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (meal: {
    name: string;
    time: string;
    calories: number;
    protein: number;
    type: string;
  }) => void;
}

export default function MealModal({
  isOpen,
  onClose,
  onSave,
}: MealModalProps) {
  const [name, setName] = useState("");
  const [time, setTime] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [type, setType] = useState("Breakfast");

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();

    if (!name || !time || !calories || !protein) {
      return;
    }

    onSave({
      name,
      time,
      calories: Number(calories),
      protein: Number(protein),
      type,
    });

    setName("");
    setTime("");
    setCalories("");
    setProtein("");
    setType("Breakfast");

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add a Meal"
    >
      <form
        onSubmit={(event) => handleSubmit(event.nativeEvent)}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        <div>
          <label
            style={{
              display: "block",
              marginBottom: "0.4rem",
              fontSize: "0.8rem",
              fontWeight: 700,
              color: "#475569",
            }}
          >
            Meal name
          </label>

          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Paneer Bhurji + Roti"
            style={inputStyle}
          />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "0.75rem",
          }}
        >
          <div>
            <label style={labelStyle}>Time</label>

            <input
              type="time"
              value={time}
              onChange={(event) => setTime(event.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Meal type</label>

            <select
              value={type}
              onChange={(event) => setType(event.target.value)}
              style={inputStyle}
            >
              <option>Breakfast</option>
              <option>Lunch</option>
              <option>Snack</option>
              <option>Dinner</option>
            </select>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "0.75rem",
          }}
        >
          <div>
            <label style={labelStyle}>Calories</label>

            <input
              type="number"
              min="0"
              value={calories}
              onChange={(event) =>
                setCalories(event.target.value)
              }
              placeholder="500"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Protein (g)</label>

            <input
              type="number"
              min="0"
              value={protein}
              onChange={(event) =>
                setProtein(event.target.value)
              }
              placeholder="20"
              style={inputStyle}
            />
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "0.75rem",
            marginTop: "0.5rem",
          }}
        >
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
          >
            Cancel
          </Button>

          <Button type="submit">
            Add Meal
          </Button>
        </div>
      </form>
    </Modal>
  );
}

const labelStyle: React.CSSProperties = {
  display: "block",
  marginBottom: "0.4rem",
  fontSize: "0.8rem",
  fontWeight: 700,
  color: "#475569",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "0.75rem",
  borderRadius: "10px",
  border: "1px solid #cbd5e1",
  background: "#ffffff",
  fontSize: "0.9rem",
  outline: "none",
};