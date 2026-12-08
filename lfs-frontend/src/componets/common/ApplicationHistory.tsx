import { useState } from "react";
import { grantApplicationApi } from "../../api/grantApplicationApi";
import { useAsyncData } from "../../hooks/useAsyncData";
import LoadingSpinner from "./LoadingSpinner";
import ErrorMessage from "./ErrorMessage";
import StatusBadge from "./StatusBadge";
import { formatDateTime, humanize } from "../../utils/format";


export default function ApplicationHistory({ applicationId }: { applicationId: number }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className="link-button" onClick={() => setOpen((o) => !o)}>
        {open ? "Hide history" : "View history"}
      </button>
      {open && <Timeline applicationId={applicationId} />}
    </>
  );
}

function Timeline({ applicationId }: { applicationId: number }) {
  const { data: entries, loading, error } =
    useAsyncData(() => grantApplicationApi.getHistory(applicationId));

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  if (!entries || entries.length === 0) {
    return <p className="muted">No history recorded for this application.</p>;
  }

  return (
    <ol className="timeline">
      {entries.map((entry) => (
        <li key={entry.id}>
          <div className="timeline-head">
            <StatusBadge status={entry.toStatus} />
            <span className="muted">
              {entry.fromStatus ? `from ${humanize(entry.fromStatus)}` : "Application submitted"}
            </span>
          </div>
          <div className="timeline-meta">
            {formatDateTime(entry.changedAt)} · {entry.changedByName} ({humanize(entry.changedByRole)})
          </div>
          {entry.notes && <p className="timeline-notes pre-wrap">{entry.notes}</p>}
        </li>
      ))}
    </ol>
  );
}