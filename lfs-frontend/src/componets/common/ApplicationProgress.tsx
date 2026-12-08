import type { ApplicationStatus } from "../../types/enums";
import { humanize } from "../../utils/format";


const STEPS: ApplicationStatus[] = [
  "Submitted",
  "UnderReview",
  "SiteVisitScheduled",
  "Approved",
  "Disbursed",
];

export default function ApplicationProgress({ status }: { status: ApplicationStatus }) {
  
  if (status === "Rejected") {
    return <p className="progress-rejected">This application was not approved.</p>;
  }

  const currentIndex = STEPS.indexOf(status);

  return (
    <ol className="progress">
      {STEPS.map((step, index) => (
        <li
          key={step}
          className={
            index < currentIndex ? "done" : index === currentIndex ? "current" : ""
          }
        >
          <span className="progress-dot" />
          <span className="progress-label">{humanize(step)}</span>
        </li>
      ))}
    </ol>
  );
}