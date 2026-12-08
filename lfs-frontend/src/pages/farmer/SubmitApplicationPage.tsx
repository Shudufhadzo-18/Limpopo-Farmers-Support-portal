import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { farmerApi } from "../../api/farmerApi";
import { grantApplicationApi } from "../../api/grantApplicationApi";
import { getErrorMessage } from "../../api/getErrorMessage";
import { useAsyncData } from "../../hooks/useAsyncData";
import LoadingSpinner from "../../componets/common/LoadingSpinner";
import ErrorMessage from "../../componets/common/ErrorMessage";
import { humanize } from "../../utils/format";
import type { GrantType } from "../../types/enums";

const GRANT_TYPES: GrantType[] = ["Infrastructure", "Training", "ProductionInputs"];

export default function SubmitApplicationPage() {
  const navigate = useNavigate();
  
  const { data: profile, loading, error } = useAsyncData(() => farmerApi.getMyProfile());

  const [grantType, setGrantType] = useState<GrantType>("Infrastructure");
  const [amount, setAmount] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  
  if (profile?.status !== "Verified") {
    return (
      <div className="card">
        <h1 className="page-title">Apply for a Grant</h1>
        <div className="alert alert-warning">
          Only verified farmers can apply for a grant. An extension officer
          needs to verify your registration first.
        </div>
        <Link className="btn btn-secondary" to="/farmer/profile">Back to my profile</Link>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    setSubmitting(true);
    try {
      await grantApplicationApi.submit({ grantType, amountRequested: Number(amount) });
      navigate("/farmer/applications");
    } catch (err) {
      setSubmitError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card narrow">
      <h1 className="page-title">Apply for a Grant</h1>
      {submitError && <div className="alert alert-error">{submitError}</div>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="grantType">Grant type</label>
          <select id="grantType" value={grantType}
            onChange={(e) => setGrantType(e.target.value as GrantType)}>
            {GRANT_TYPES.map((g) => (
              <option key={g} value={g}>{humanize(g)}</option>
            ))}
          </select>
        </div>

        <div className="field" style={{ marginTop: "1rem" }}>
          <label htmlFor="amount">Amount requested (ZAR)</label>
          {/* max matches the backend's [Range(0, 1000000)] */}
          <input id="amount" type="number" required min="1" max="1000000" step="0.01"
            value={amount} onChange={(e) => setAmount(e.target.value)} />
        </div>

        <button className="btn" type="submit" disabled={submitting}
          style={{ marginTop: "1.25rem" }}>
          {submitting ? "Submitting..." : "Submit application"}
        </button>
      </form>
    </div>
  );
}