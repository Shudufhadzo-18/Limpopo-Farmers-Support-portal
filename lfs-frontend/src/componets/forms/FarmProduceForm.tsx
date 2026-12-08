import { useState, type FormEvent } from "react";
import { getErrorMessage } from "../../api/getErrorMessage";
import type { ProduceType } from "../../types/enums";
import type { NewFarmProduceDto } from "../../types/farmer.types";


interface Props {
  onAdd: (dto: NewFarmProduceDto) => Promise<void>;
}

export default function FarmProduceForm({ onAdd }: Props) {
  const [type, setType] = useState<ProduceType>("Crop");
  const [name, setName] = useState("");
  const [quantityOrArea, setQuantityOrArea] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await onAdd({ type, name: name.trim(), quantityOrArea: quantityOrArea.trim() });
      // Clear only on success, so a failed submit keeps what the user typed.
      setName("");
      setQuantityOrArea("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="field-grid three">
        <div className="field">
          <label htmlFor="produceType">Type</label>
          <select id="produceType" value={type}
            onChange={(e) => setType(e.target.value as ProduceType)}>
            <option value="Crop">Crop</option>
            <option value="Livestock">Livestock</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="produceName">Name</label>
          <input id="produceName" required value={name}
            placeholder="e.g. Maize, Cattle"
            onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="produceQty">Quantity / area</label>
          <input id="produceQty" required value={quantityOrArea}
            placeholder="e.g. 2.5 ha or 40 head"
            onChange={(e) => setQuantityOrArea(e.target.value)} />
        </div>
      </div>
      <button className="btn" type="submit" disabled={submitting}>
        {submitting ? "Adding..." : "Add produce"}
      </button>
    </form>
  );
}