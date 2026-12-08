import axiosInstance from "./axiosInstance";
import type {
  CreateGrantApplicationDto,
  GrantApplicationResponseDto,
  UpdateApplicationStatusDto,
  ApplicationStatusHistoryDto,
} from "../types/grantApplication.types";
import type { ApplicationStatus } from "../types/enums";
import { STATUS_ORDER } from "../utils/applicationWorkflow";

export const grantApplicationApi = {
  submit: async (dto: CreateGrantApplicationDto): Promise<GrantApplicationResponseDto> => {
    const { data } = await axiosInstance.post<GrantApplicationResponseDto>("/grant-applications", dto);
    return data;
  },

  getMyApplications: async (): Promise<GrantApplicationResponseDto[]> => {
    const { data } = await axiosInstance.get<GrantApplicationResponseDto[]>("/grant-applications/my-applications");
    return data;
  },

  getById: async (id: number): Promise<GrantApplicationResponseDto> => {
    const { data } = await axiosInstance.get<GrantApplicationResponseDto>(`/grant-applications/${id}`);
    return data;
  },

  getAll: async (): Promise<GrantApplicationResponseDto[]> => {
    const lists = await Promise.all(
      STATUS_ORDER.map((status) => grantApplicationApi.getByStatus(status))
    );
    return lists.flat();
  },
  
  getByStatus: async (status: ApplicationStatus): Promise<GrantApplicationResponseDto[]> => {
    const { data } = await axiosInstance.get<GrantApplicationResponseDto[]>(`/grant-applications/status/${status}`);
    return data;
  },

  updateStatus: async (id: number, dto: UpdateApplicationStatusDto): Promise<GrantApplicationResponseDto> => {
    const { data } = await axiosInstance.patch<GrantApplicationResponseDto>(`/grant-applications/${id}/status`, dto);
    return data;
  },
   getHistory: async (id: number): Promise<ApplicationStatusHistoryDto[]> => {
    const { data } = await axiosInstance.get<ApplicationStatusHistoryDto[]>(`/grant-applications/${id}/history`);
    return data;
  },
};