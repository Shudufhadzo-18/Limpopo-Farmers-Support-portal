import axios from "axios";

export const AUTH_STORAGE_KEY = "lfsp_auth";

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: { "Content-Type": "application/json" },
});

axiosInstance.interceptors.request.use((config) => {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    if (stored) {
        try {
            const { token } = JSON.parse(stored);
            if (token) config.headers.Authorization = `Bearer ${token}`;
        } catch {
      
        }
    }
    return config;
});

axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        const isLoginCall = error.config?.url?.includes("/auth/login");

        if (error.response?.status === 401 && !isLoginCall) {
            localStorage.removeItem(AUTH_STORAGE_KEY);
            window.location.href = "/login";
        }
        return Promise.reject(error);
    }
);

export default axiosInstance;