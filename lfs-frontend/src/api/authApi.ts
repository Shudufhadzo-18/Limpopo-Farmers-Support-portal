import axiosInstance from "./axiosInstance";
import type { AuthResponseDto, CreateStaffUserDto, LoginDto, RegisterFarmerDto } from "../types/auth.types";


export const authApi = {
    login: async (dto: LoginDto): Promise<AuthResponseDto> => {
        const response = await axiosInstance.post<AuthResponseDto>("/auth/login", dto);
        return response.data;
    },

    registerFarmer: async (dto: RegisterFarmerDto): Promise<AuthResponseDto> => {
        const response = await axiosInstance.post<AuthResponseDto>("/auth/register-farmer", dto);
        return response.data;
    },

 
    createStaff: async (dto: CreateStaffUserDto): Promise<AuthResponseDto> => {
        const response = await axiosInstance.post<AuthResponseDto>("/auth/create-staff", dto);
        return response.data;
    },
};