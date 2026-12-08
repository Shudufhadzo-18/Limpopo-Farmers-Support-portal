import type { FarmerStatus, LandTenureType, ProduceType } from "./enums";

export interface FarmProduceDto {
  id: number;
  type: ProduceType;
  name: string;
  quantityOrArea: string;
}

// Why Omit: when adding produce the server assigns the id, so the form never has one.
export type NewFarmProduceDto = Omit<FarmProduceDto, "id">;

export interface FarmerResponseDto {
  id: number;
  registrationNumber: string;
  fullName: string;
  idNumber: string;
  districtName: string;
  ward: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  landTenure: LandTenureType;
  farmSizeHectares: number;
  status: FarmerStatus;
  produce: FarmProduceDto[];
}

// Mirrors the backend's deliberately narrow FarmerUpdateDto: no IdNumber,
// RegistrationNumber or Status, so a farmer can't edit those.
export interface FarmerUpdateDto {
  address: string;
  latitude: number | null;
  longitude: number | null;
  farmSizeHectares: number;
}

