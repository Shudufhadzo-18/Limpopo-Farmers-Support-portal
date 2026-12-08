import { Link } from "react-router-dom";
import { visitApi } from "../../api/visitApi";
import { useAsyncData } from "../../hooks/useAsyncData";
import LoadingSpinner from "../../componets/common/LoadingSpinner";
import ErrorMessage from "../../componets/common/ErrorMessage";
import StatusBadge from "../../componets/common/StatusBadge";
import { formatDate } from "../../utils/format";

export default function MyVisitsPage() {
  const { data: visits, loading, error } = useAsyncData(() => visitApi.getMyVisits());

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  const farmersVisited = new Set(visits?.map((v) => v.farmerId)).size;

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">My Visits</h1>
        <Link className="btn" to="/officer/visits/new">Log a visit</Link>
      </div>

      {(!visits || visits.length === 0) ? (
        <div className="card">
          <p className="muted">You haven't logged any visits yet.</p>
        </div>
      ) : (
        <>
          <p className="muted">
            {visits.length} visit{visits.length === 1 ? "" : "s"} logged across{" "}
            {farmersVisited} farmer{farmersVisited === 1 ? "" : "s"}.
          </p>

          {visits.map((v) => (
            <section className="card" key={v.id}>
              <div className="page-header">
                <h2>{v.farmerName}</h2>
                <StatusBadge status={v.status} />
              </div>
              <p className="muted">{formatDate(v.visitDate)}</p>
              {/* pre-wrap keeps the line breaks the officer typed */}
              <p className="pre-wrap">{v.notes}</p>
            </section>
          ))}
        </>
      )}
    </>
  );
}