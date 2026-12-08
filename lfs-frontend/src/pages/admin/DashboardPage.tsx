import { districtApi } from "../../api/districtApi";
import { farmerApi } from "../../api/farmerApi";
import { grantApplicationApi } from "../../api/grantApplicationApi";
import { useAsyncData } from "../../hooks/useAsyncData";
import LoadingSpinner from "../../componets/common/LoadingSpinner";
import ErrorMessage from "../../componets/common/ErrorMessage";
import StatusBadge from "../../componets/common/StatusBadge";
import { STATUS_ORDER } from "../../utils/applicationWorkflow";
import { daysSince, formatCurrency, humanize } from "../../utils/format";
import type { GrantType } from "../../types/enums";
import type { GrantApplicationResponseDto } from "../../types/grantApplication.types";

const GRANT_TYPES: GrantType[] = ["Infrastructure", "Training", "ProductionInputs"];

const sumAmount = (list: GrantApplicationResponseDto[]) =>
  list.reduce((total, a) => total + a.amountRequested, 0);

export default function DashboardPage() {
  // Three independent requests, run side by side so the page loads in the time of the slowest.
  const { data, loading, error } = useAsyncData(async () => {
    const [districts, farmers, applications] = await Promise.all([
      districtApi.getAll(),
      farmerApi.getAll(),
      grantApplicationApi.getAll(),
    ]);
    return { districts, farmers, applications };
  });

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  const { districts, farmers, applications } = data;

  // ---- Farmers ----
  const verified = farmers.filter((f) => f.status === "Verified").length;
  const pendingVerification = farmers.filter((f) => f.status === "PendingVerification").length;

  // Start from the districts list so a district with ZERO farmers still gets a
  // row. Counting from farmers alone would silently drop it from the chart.
  const perDistrict = districts
    .map((d) => ({ name: d.name, count: farmers.filter((f) => f.districtName === d.name).length }))
    .sort((a, b) => b.count - a.count);

  // ---- Grants ----
  const byStatus = STATUS_ORDER.map((status) => {
    const list = applications.filter((a) => a.status === status);
    return { status, count: list.length, amount: sumAmount(list) };
  });
  const byType = GRANT_TYPES.map((type) => {
    const list = applications.filter((a) => a.grantType === type);
    return { type, count: list.length, amount: sumAmount(list) };
  });

  const approved = applications.filter((a) => a.status === "Approved");
  const disbursed = applications.filter((a) => a.status === "Disbursed");
  const waiting = applications.filter((a) => a.status === "Submitted");
  // Guarded because Math.max() of an empty list is -Infinity.
  const oldestWaiting = waiting.length > 0
    ? Math.max(...waiting.map((a) => daysSince(a.submittedAt)))
    : 0;

  return (
    <>
      <h1 className="page-title">Provincial Dashboard</h1>

      <div className="stats">
        <div className="stat">
          <div className="stat-value">{farmers.length}</div>
          <div className="stat-label">Registered farmers</div>
          <div className="stat-sub">{verified} verified</div>
        </div>
        <div className="stat">
          <div className="stat-value">{pendingVerification}</div>
          <div className="stat-label">Awaiting verification</div>
        </div>
        <div className="stat">
          <div className="stat-value">{applications.length}</div>
          <div className="stat-label">Grant applications</div>
          {waiting.length > 0 && (
            <div className="stat-sub">
              {waiting.length} waiting for review (oldest {oldestWaiting} day{oldestWaiting === 1 ? "" : "s"})
            </div>
          )}
        </div>
        <div className="stat">
          <div className="stat-value">{formatCurrency(sumAmount(approved))}</div>
          <div className="stat-label">Approved, awaiting payment</div>
          <div className="stat-sub">{approved.length} application{approved.length === 1 ? "" : "s"}</div>
        </div>
        <div className="stat">
          <div className="stat-value">{formatCurrency(sumAmount(disbursed))}</div>
          <div className="stat-label">Disbursed</div>
          <div className="stat-sub">{disbursed.length} application{disbursed.length === 1 ? "" : "s"}</div>
        </div>
      </div>

      <section className="card">
        <h2>Farmers per district</h2>
        <DistrictBars rows={perDistrict} />
      </section>

      <div className="two-col">
        <section className="card">
          <h2>Applications by status</h2>
          <table className="table">
            <thead><tr><th>Status</th><th>Count</th><th>Amount requested</th></tr></thead>
            <tbody>
              {byStatus.map((row) => (
                <tr key={row.status}>
                  <td><StatusBadge status={row.status} /></td>
                  <td>{row.count}</td>
                  <td>{formatCurrency(row.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="card">
          <h2>Applications by grant type</h2>
          <table className="table">
            <thead><tr><th>Grant type</th><th>Count</th><th>Amount requested</th></tr></thead>
            <tbody>
              {byType.map((row) => (
                <tr key={row.type}>
                  <td>{humanize(row.type)}</td>
                  <td>{row.count}</td>
                  <td>{formatCurrency(row.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}

// A plain CSS bar chart: no chart library for five bars.
function DistrictBars({ rows }: { rows: { name: string; count: number }[] }) {
  // Math.max(1, ...) avoids dividing by zero when no farmers exist yet.
  const max = Math.max(1, ...rows.map((r) => r.count));

  return (
    <div className="bars">
      {rows.map((row) => (
        <div className="bar-row" key={row.name}>
          <span className="bar-label">{row.name}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${(row.count / max) * 100}%` }} />
          </div>
          <span className="bar-value">{row.count}</span>
        </div>
      ))}
    </div>
  );
}