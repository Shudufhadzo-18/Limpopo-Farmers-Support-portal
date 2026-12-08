import { Link } from "react-router-dom";
import { grantApplicationApi } from "../../api/grantApplicationApi";
import { useAsyncData } from "../../hooks/useAsyncData";
import LoadingSpinner from "../../componets/common/LoadingSpinner";
import ErrorMessage from "../../componets/common/ErrorMessage";
import StatusBadge from "../../componets/common/StatusBadge";
import ApplicationProgress from "../../componets/common/ApplicationProgress";
import ApplicationHistory from "../../componets/common/ApplicationHistory";
import { formatCurrency, formatDate, humanize } from "../../utils/format";

export default function MyApplicationsPage() {
  const { data: applications, loading, error } =
    useAsyncData(() => grantApplicationApi.getMyApplications());

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">My Grant Applications</h1>
        <Link className="btn" to="/farmer/apply">New application</Link>
      </div>

     
      {(!applications || applications.length === 0) && (
        <div className="card">
          <p className="muted">You haven't applied for a grant yet.</p>
        </div>
      )}

      {applications?.map((app) => (
        <section className="card" key={app.id}>
          <div className="page-header">
            <h2>{humanize(app.grantType)}</h2>
            <StatusBadge status={app.status} />
          </div>

          <dl className="detail-list">
            <div><dt>Amount requested</dt><dd>{formatCurrency(app.amountRequested)}</dd></div>
            <div><dt>Submitted</dt><dd>{formatDate(app.submittedAt)}</dd></div>
            {app.reviewedAt && (
              <div>
                <dt>Last reviewed</dt>
                <dd>{formatDate(app.reviewedAt)}{app.reviewedByName && ` by ${app.reviewedByName}`}</dd>
              </div>
            )}
          </dl>

          <ApplicationProgress status={app.status} />

          
          {app.decisionNotes && (
            <p className="decision-notes"><strong>Note from reviewer:</strong> {app.decisionNotes}</p>
          )}
          <ApplicationHistory applicationId={app.id} />
        </section>
      ))}
    </>
  );
}