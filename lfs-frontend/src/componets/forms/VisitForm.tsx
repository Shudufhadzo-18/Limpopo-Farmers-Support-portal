import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { visitApi } from "../../api/visitApi";
import { getErrorMessage } from "../../api/getErrorMessage";
import { todayIso } from "../../utils/format";

export default function VisitForm({ farmerId }: { farmerId: number }) {
  const navigate = useNavigate();
  const [visitDate, setVisitDate] = useState(todayIso);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

   
    if (!notes.trim()) {
      setError("Please describe what you observed during the visit.");
      return;
    }

    setSubmitting(true);
    try {
      await visitApi.create({ farmerId, visitDate, notes: notes.trim() });
      navigate("/officer/visits");
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="field-grid">
        <div className="field">
          <label htmlFor="visitDate">Visit date</label>
         
          <input id="visitDate" type="date" required max={todayIso()}
            value={visitDate} onChange={(e) => setVisitDate(e.target.value)} />
        </div>

        <div className="field full">
          <label htmlFor="notes">Visit notes</label>
          <textarea id="notes" rows={5} required value={notes}
            placeholder="Crop and livestock condition, issues found, advice given..."
            onChange={(e) => setNotes(e.target.value)} />
        </div>
      </div>

      <button className="btn" type="submit" disabled={submitting}>
        {submitting ? "Saving..." : "Save visit"}
      </button>
    </form>
  );
}