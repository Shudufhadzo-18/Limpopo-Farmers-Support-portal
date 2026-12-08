import type { VisitStatus } from "./enums";

export interface CreateVisitDto {
  farmerId: number;
  visitDate: string; // "YYYY-MM-DD"
  notes: string;
}

export interface VisitResponseDto {
  id: number;
  farmerId: number;
  farmerName: string;
  officerName: string;
  visitDate: string;
  notes: string;
  status: VisitStatus;
  photoUrls: string[];
}