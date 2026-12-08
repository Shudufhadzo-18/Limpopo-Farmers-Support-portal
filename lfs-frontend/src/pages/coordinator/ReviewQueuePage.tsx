import { useState } from "react";
import { grantApplicationApi } from "../../api/grantApplicationApi";
import { useAsyncData } from "../../hooks/useAsyncData";
import LoadingSpinner from "../../componets/common/LoadingSpinner";
import ErrorMessage from "../../componets/common/ErrorMessage";
import ApplicationCard from "../../componets/coordinator/ApplicationCard";
import { STATUS_ORDER } from "../../utils/applicationWorkflow";
import { daysSince, formatCurrency, humanize } from "../../utils/format";
import type { ApplicationStatus } from "../../types/enums";
import type { GrantApplicationResponseDto } from "../../types/grantApplication.types";


const WORK_IN_PROGRESS: ApplicationStatus[] = ["Submitted", "UnderReview", "SiteVisitScheduled"];

export default function ReviewQueuePage() {

  const { data: applications, setData, loading, error } = useAsyncData(async () => {
    const lists = await Promise.all(
      STATUS_ORDER.map((status) => grantApplicationApi.getByStatus(status))
    );
    return lists.flat();
  });

  // Hooks stay above the early returns below. Hooks must run in the same order every render.
  const [tab, setTab] = useState<ApplicationStatus>("Submitted");
  const [notice, setNotice] = useState<{ text: string; status: ApplicationStatus } | null>(null);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  const all = applications ?? [];
  const byStatus = (status: ApplicationStatus) => all.filter((a) => a.status === status);

  const submitted = byStatus("Submitted");
  const inProgress = byStatus("UnderReview").length + byStatus("SiteVisitScheduled").length;
  const approved = byStatus("Approved");
  const approvedTotal = approved.reduce((sum, a) => sum + a.amountRequested, 0);

  const oldestWaiting = submitted.length > 0
    ? Math.max(...submitted.map((a) => daysSince(a.submittedAt)))
    : 0;

 
  const visible = [...byStatus(tab)].sort((a, b) =>
    WORK_IN_PROGRESS.includes(tab)
      ? a.submittedAt.localeCompare(b.submittedAt)
      : b.submittedAt.localeCompare(a.submittedAt)
  );

  const handleUpdated = (updated: GrantApplicationResponseDto) => {
    
    setData((prev) => prev && prev.map((a) => (a.id === updated.id ? updated : a)));
    setNotice({
      text: `${updated.farmerName}'s application moved to ${humanize(updated.status)}.`,
      status: updated.status,
    });
  };

  const switchTab = (status: ApplicationStatus) => {
    setTab(status);
    setNotice(null);
  };

  return (
    <>
      <h1 className="page-title">Application Review Queue</h1>

      <div className="stats">
        <div className="stat">
          <div className="stat-value">{submitted.length}</div>
          <div className="stat-label">Waiting for review</div>
          {submitted.length > 0 && (
            <div className="stat-sub">Oldest: {oldestWaiting} day{oldestWaiting === 1 ? "" : "s"}</div>
          )}
        </div>
        <div className="stat">
          <div className="stat-value">{inProgress}</div>
          <div className="stat-label">In progress</div>
        </div>
        <div className="stat">
          <div className="stat-value">{approved.length}</div>
          <div className="stat-label">Approved, awaiting payment</div>
          {approved.length > 0 && <div className="stat-sub">{formatCurrency(approvedTotal)}</div>}
        </div>
      </div>

    
      {notice && (
        <div className="alert alert-success">
          {notice.text}{" "}
          <button className="link-button" onClick={() => switchTab(notice.status)}>
            View in {humanize(notice.status)}
          </button>
        </div>
      )}

      <div className="tabs" role="tablist">
        {STATUS_ORDER.map((status) => (
          <button key={status} role="tab" aria-selected={tab === status}
            className={tab === status ? "tab active" : "tab"}
            onClick={() => switchTab(status)}>
            {humanize(status)}
            <span className="tab-count">{byStatus(status).length}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="card">
          <p className="muted">No applications in "{humanize(tab)}".</p>
        </div>
      ) : (
        visible.map((app) => (
          <ApplicationCard key={app.id} application={app} onUpdated={handleUpdated} />
        ))
      )}
    </>
  );
}