import axiosInstance from "./axiosInstance";
import type { FarmerDocumentDto } from "../types/document.types";
import type { FarmerDocumentType } from "../types/enums";

export const documentApi = {
  getMine: async (): Promise<FarmerDocumentDto[]> => {
    const { data } = await axiosInstance.get<FarmerDocumentDto[]>("/farmers/me/documents");
    return data;
  },

  getByFarmer: async (farmerId: number): Promise<FarmerDocumentDto[]> => {
    const { data } = await axiosInstance.get<FarmerDocumentDto[]>(`/farmers/${farmerId}/documents`);
    return data;
  },

//   upload: async (docType: FarmerDocumentType, file: File): Promise<FarmerDocumentDto> => {
   
//     const form = new FormData();
//     form.append("docType", docType);
//     form.append("file", file);
//     const { data } = await axiosInstance.post<FarmerDocumentDto>("/farmers/me/documents", form);
//     return data;
//   },
upload: async (
  docType: FarmerDocumentType,
  file: File
): Promise<FarmerDocumentDto> => {
  const form = new FormData();

  form.append("DocType", docType);
  form.append("File", file, file.name);

  const { data } = await axiosInstance.post<FarmerDocumentDto>(
    "/farmers/me/documents",
    form,
    {
      headers: {
        "Content-Type": undefined,
      },
    }
  );

  return data;
},

  remove: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/documents/${id}`);
  },


  fetchFile: async (id: number): Promise<Blob> => {
    const { data } = await axiosInstance.get<Blob>(`/documents/${id}/file`, { responseType: "blob" });
    return data;
  },
};