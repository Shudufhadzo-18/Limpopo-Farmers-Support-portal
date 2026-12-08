import { useState, type FormEvent } from "react";
import { grantApplicationApi } from "../../api/grantApplicationApi";
import { getErrorMessage } from "../../api/getErrorMessage";
import StatusBadge from "../common/StatusBadge";
import ApplicationProgress from "../common/ApplicationProgress";
import FarmerSnapshot from "./FarmerSnapshot";
import { TRANSITIONS, type Transition } from "../../utils/applicationWorkflow";
import { daysSince, formatCurrency, formatDate, formatDays, humanize } from "../../utils/format";
import type { GrantApplicationResponseDto } from "../../types/grantApplication.types";
import ApplicationHistory from "../../componets/common/ApplicationHistory";

interface Props {
  application: GrantApplicationResponseDto;
  onUpdated: (updated: GrantApplicationResponseDto) => void;
}

export default function ApplicationCard({ application, onUpdated }: Props) {
  const [showFarmer, setShowFarmer] = useState(false);

  const [pending, setPending] = useState<Transition | null>(null);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const transitions = TRANSITIONS[application.status];

  const startAction = (transition: Transition) => {
    setPending(transition);

    setNotes(application.decisionNotes);
    setError("");
  };

  const handleConfirm = async (e: FormEvent) => {
    e.preventDefault();
    if (!pending) return;

    if (pending.notesRequired && !notes.trim()) {
      setError("Please give a reason. The farmer will see it.");
      return;
    }

    setError("");
    setSaving(true);
    try {
      const updated = await grantApplicationApi.updateStatus(application.id, {
        status: pending.status,
        decisionNotes: notes.trim() || undefined,
      });
      onUpdated(updated);
      
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <section className="card">
      <div className="page-header">
        <div>
          <h2 style={{ marginBottom: "0.1rem" }}>{application.farmerName}</h2>
          <p className="muted" style={{ margin: 0 }}>
            {application.registrationNumber} · {humanize(application.grantType)}
          </p>
        </div>
        <StatusBadge status={application.status} />
      </div>

      <dl className="detail-list" style={{ marginTop: "1rem" }}>
        <div><dt>Amount requested</dt><dd>{formatCurrency(application.amountRequested)}</dd></div>
        <div>
          <dt>Submitted</dt>
          <dd>{formatDate(application.submittedAt)} ({formatDays(daysSince(application.submittedAt))})</dd>
        </div>
        {application.reviewedAt && (
          <div>
            <dt>Last reviewed</dt>
            <dd>
              {formatDate(application.reviewedAt)}
              {application.reviewedByName && ` by ${application.reviewedByName}`}
            </dd>
          </div>
        )}
      </dl>

      <ApplicationProgress status={application.status} />

      {application.decisionNotes && (
        <p className="decision-notes">
          <strong>Current note:</strong> {application.decisionNotes}
        </p>
      )}

      <button type="button" className="link-button" onClick={() => setShowFarmer((s) => !s)}>
        {showFarmer ? "Hide farmer details" : "View farmer details"}
      </button>
      {showFarmer && <FarmerSnapshot farmerId={application.farmerId} />}
      <ApplicationHistory applicationId={application.id} />


      {!pending && transitions.length > 0 && (
        <div className="card-actions">
          {transitions.map((t) => (
            <button key={t.status} type="button"
              className={t.danger ? "btn btn-danger" : "btn"}
              onClick={() => startAction(t)}>
              {t.label}
            </button>
          ))}
        </div>
      )}

      {pending && (
        <form className="decision-panel" onSubmit={handleConfirm}>
          <h3>{pending.label}</h3>
          {error && <div className="alert alert-error">{error}</div>}

          <div className="field">
            <label htmlFor={`notes-${application.id}`}>
              Note for the farmer {pending.notesRequired ? "(required)" : "(optional)"}
            </label>
            <textarea id={`notes-${application.id}`} rows={3} value={notes}
              placeholder={pending.notesHint}
              onChange={(e) => setNotes(e.target.value)} maxLength={1000} />
          </div>

          <div className="card-actions">
            <button type="submit" disabled={saving}
              className={pending.danger ? "btn btn-danger" : "btn"}>
              {saving ? "Saving..." : pending.confirmLabel}
            </button>
            <button type="button" className="btn btn-secondary" disabled={saving}
              onClick={() => setPending(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}