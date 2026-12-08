import type { FarmerDocumentType } from "./enums";

export interface FarmerDocumentDto {
  id: number;
  farmerId: number;
  docType: FarmerDocumentType;
  originalFileName: string;
  contentType: string;
  sizeBytes: number;
  uploadedAt: string;
}