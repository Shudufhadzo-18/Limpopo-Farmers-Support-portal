import axiosInstance from "./axiosInstance";
import type { CreateVisitDto, VisitResponseDto } from "../types/visit.types";
import type { VisitStatus } from "../types/enums";

export const visitApi = {
  create: async (dto: CreateVisitDto): Promise<VisitResponseDto> => {
    const { data } = await axiosInstance.post<VisitResponseDto>("/visits", dto);
    return data;
  },

  
  getMyVisits: async (): Promise<VisitResponseDto[]> => {
    const { data } = await axiosInstance.get<VisitResponseDto[]>("/visits/my-visits");
    return data;
  },

  getByFarmer: async (farmerId: number): Promise<VisitResponseDto[]> => {
    const { data } = await axiosInstance.get<VisitResponseDto[]>(`/visits/farmer/${farmerId}`);
    return data;
  },

  
  markStatus: async (id: number, status: VisitStatus): Promise<VisitResponseDto> => {
    const { data } = await axiosInstance.patch<VisitResponseDto>(
      `/visits/${id}/status`,
      JSON.stringify(status)
    );
    return data;
  },
};