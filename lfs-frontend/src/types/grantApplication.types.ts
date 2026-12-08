
import type { ApplicationStatus, GrantType, UserRole } from "./enums";

export interface CreateGrantApplicationDto {
  grantType: GrantType;
  amountRequested: number;
}

export interface GrantApplicationResponseDto {
  id: number;
  farmerId: number;
  farmerName: string;
  registrationNumber: string;
  grantType: GrantType;
  amountRequested: number;
  status: ApplicationStatus;
  submittedAt: string; 
  reviewedByName: string; 
  reviewedAt: string | null;
  decisionNotes: string;
}

export interface UpdateApplicationStatusDto {
  status: ApplicationStatus;
  decisionNotes?: string;
}

export interface ApplicationStatusHistoryDto {
  id: number;
  fromStatus: ApplicationStatus | null; // null on the first entry
  toStatus: ApplicationStatus;
  changedByName: string;
  changedByRole: UserRole;
  changedAt: string;
  notes: string;
}