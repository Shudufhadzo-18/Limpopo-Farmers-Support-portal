import axios from "axios";

export function getErrorMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
       
        if (!error.response) {
            return "Cannot reach the server. Check that the API is running.";
        }
        
    if (error.response.status === 413) return "That file is too large. The maximum size is 5 MB.";

     if (error.response.status === 403) return "You don't have permission to do that.";

        const data = error.response.data as {
            message?: string;
            errors?: Record<string, string[]>;
        };

        if (data?.message) return data.message;

        if (data?.errors) {
            
            const first = Object.values(data.errors).flat()[0];
            if (first) return first;
        }
    }
    return "Something went wrong. Please try again.";
}