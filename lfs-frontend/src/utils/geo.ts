import type { FarmerStatus } from "../types/enums";
import type { FarmerResponseDto } from "../types/farmer.types";

export type LocatedFarmer = FarmerResponseDto & { latitude: number; longitude: number };


export function hasLocation(f: FarmerResponseDto): f is LocatedFarmer {
  return f.latitude !== null && f.longitude !== null;
}


export function isInLimpopo(lat: number, lng: number): boolean {
  return lat >= -26 && lat <= -22 && lng >= 26 && lng <= 32;
}

export const LIMPOPO_CENTER: [number, number] = [-23.4, 29.4];


export const FARMER_STATUS_COLOR: Record<FarmerStatus, string> = {
  Verified: "#2e8b2e",
  PendingVerification: "#e0a100",
  Inactive: "#8a8f88",
};