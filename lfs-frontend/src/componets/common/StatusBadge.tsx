import { humanize } from "../../utils/format";

const TONE: Record<string, "green" | "amber" | "red" | "blue" | "grey"> = {
  // FarmerStatus
  PendingVerification: "amber",
  Verified: "green",
  Inactive: "grey",
  // ApplicationStatus
  Submitted: "blue",
  UnderReview: "amber",
  SiteVisitScheduled: "blue",
  Approved: "green",
  Rejected: "red",
  Disbursed: "green",
  // VisitStatus
  Scheduled: "blue",
  Completed: "green",
  Missed: "red",
};

export default function StatusBadge({ status }: { status: string }) {
  return <span className={`badge badge-${TONE[status] ?? "grey"}`}>{humanize(status)}</span>;
}