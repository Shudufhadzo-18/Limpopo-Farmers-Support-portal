import { documentApi } from "../api/documentApi";
import type { FarmerDocumentDto } from "../types/document.types";

export async function openDocument(doc: FarmerDocumentDto): Promise<void> {

  const tab = window.open("", "_blank");

  try {
    const blob = await documentApi.fetchFile(doc.id);
    const url = URL.createObjectURL(blob);

    if (tab) {
      tab.location.href = url;
    } else {
      
      const link = document.createElement("a");
      link.href = url;
      link.download = doc.originalFileName;
      link.click();
    }

   
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch (err) {
    tab?.close();
    throw err;
  }
}