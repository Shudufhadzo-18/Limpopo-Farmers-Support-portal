import axiosInstance from "./axiosInstance";
import type {
  FarmerResponseDto,
  FarmerUpdateDto,
  FarmProduceDto,
  NewFarmProduceDto,
} from "../types/farmer.types";

export const farmerApi = {

  getMyProfile: async (): Promise<FarmerResponseDto> => {
    const { data } = await axiosInstance.get<FarmerResponseDto>("/farmers/me");
    return data;
  },

  updateMyProfile: async (dto: FarmerUpdateDto): Promise<FarmerResponseDto> => {
    const { data } = await axiosInstance.put<FarmerResponseDto>("/farmers/me", dto);
    return data;
  },

  addProduce: async (farmerId: number, dto: NewFarmProduceDto): Promise<FarmProduceDto> => {
    const { data } = await axiosInstance.post<FarmProduceDto>(`/farmers/${farmerId}/produce`, dto);
    return data;
  },

 
  getById: async (id: number): Promise<FarmerResponseDto> => {
    const { data } = await axiosInstance.get<FarmerResponseDto>(`/farmers/${id}`);
    return data;
  },

  getByDistrict: async (districtId: number): Promise<FarmerResponseDto[]> => {
    const { data } = await axiosInstance.get<FarmerResponseDto[]>(`/farmers/district/${districtId}`);
    return data;
  },

  getAll: async (): Promise<FarmerResponseDto[]> => {
    const { data } = await axiosInstance.get<FarmerResponseDto[]>("/farmers");
    return data;
  },

  verifyFarmer: async (id: number): Promise<FarmerResponseDto> => {
    const { data } = await axiosInstance.patch<FarmerResponseDto>(`/farmers/${id}/verify`);
    return data;
  },
};