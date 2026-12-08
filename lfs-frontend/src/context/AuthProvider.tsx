import { useState, type ReactNode } from "react";
import { AuthContext } from "./authContext";
import { AUTH_STORAGE_KEY } from "../api/axiosInstance";
import type { AuthResponseDto } from "../types/auth.types";

function isTokenExpired(token: string): boolean {
    try {
        const payload = token.split(".")[1];

        if (!payload) {
            return true;
        }

        const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
        const paddedBase64 = base64.padEnd(
            Math.ceil(base64.length / 4) * 4,
            "="
        );

        const { exp } = JSON.parse(atob(paddedBase64));

        if (typeof exp !== "number" || !Number.isFinite(exp)) {
            return true;
        }

        return exp * 1000 <= Date.now();
    } catch {
        return true;
    }
}

function loadStoredAuth(): AuthResponseDto | null {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);

    if (!stored) {
        return null;
    }

    try {
        const auth: AuthResponseDto = JSON.parse(stored);

        if (!auth || isTokenExpired(auth.token)) {
            localStorage.removeItem(AUTH_STORAGE_KEY);
            return null;
        }

        return auth;
    } catch {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        return null;
    }
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthResponseDto | null>(loadStoredAuth);

    const login = (auth: AuthResponseDto) => {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
        setUser(auth);
    };

    const logout = () => {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        setUser(null);
    };

    return (
        <AuthContext.Provider
      value= {{
        user,
            role: user?.role ?? null,
                farmerId: user?.farmerId ?? null,
                    isAuthenticated: user !== null,
                        login,
                        logout,
      }
}
    >
{ children }
    </AuthContext.Provider>
  );
}