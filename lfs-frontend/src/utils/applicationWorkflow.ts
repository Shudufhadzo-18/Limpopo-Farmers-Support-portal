import type { ApplicationStatus } from "../types/enums";

export interface Transition {
  status: ApplicationStatus;
  label: string;        
  confirmLabel: string; 
  notesRequired: boolean;
  notesHint: string;
  danger?: boolean;
}

export const TRANSITIONS: Record<ApplicationStatus, Transition[]> = {
  Submitted: [
    {
      status: "UnderReview",
      label: "Start review",
      confirmLabel: "Start review",
      notesRequired: false,
      notesHint: "Optional. e.g. Documents received, checking eligibility.",
    },
  ],
  UnderReview: [
    {
      status: "SiteVisitScheduled",
      label: "Schedule site visit",
      confirmLabel: "Schedule visit",
      notesRequired: false,

      notesHint: "Optional. e.g. Site visit planned for 12 November.",
    },
    {
      status: "Rejected",
      label: "Reject",
      confirmLabel: "Reject application",
      notesRequired: true,
      notesHint: "Explain why, so the farmer knows what to fix.",
      danger: true,
    },
  ],
  SiteVisitScheduled: [
    {
      status: "Approved",
      label: "Approve",
      confirmLabel: "Approve application",
      notesRequired: false,
      notesHint: "Optional. e.g. Approved for the full amount requested.",
    },
    {
      status: "Rejected",
      label: "Reject",
      confirmLabel: "Reject application",
      notesRequired: true,
      notesHint: "Explain why, so the farmer knows what to fix.",
      danger: true,
    },
  ],
  Approved: [
    {
      status: "Disbursed",
      label: "Mark as disbursed",
      confirmLabel: "Confirm disbursement",
      notesRequired: false,
      notesHint: "Optional. e.g. Payment reference.",
    },
  ],
 
  Rejected: [],
  Disbursed: [],
};


export const STATUS_ORDER: ApplicationStatus[] = [
  "Submitted",
  "UnderReview",
  "SiteVisitScheduled",
  "Approved",
  "Disbursed",
  "Rejected",
];