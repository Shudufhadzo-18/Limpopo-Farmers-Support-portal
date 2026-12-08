import axiosInstance from "./axiosInstance";
import type { District } from "../types/district.types";

export const districtApi = {
    getAll: async (): Promise<District[]> => {
        const response = await axiosInstance.get<District[]>("/districts");
        return response.data;
    },


    getFarmerCounts: async (): Promise<Record<string, number>> => {
        const response = await axiosInstance.get<Record<string, number>>("/districts/farmer-counts");
        return response.data;
    },
};