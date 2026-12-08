import { createContext } from "react";
import type { AuthResponseDto } from "../types/auth.types";
import type { UserRole } from "../types/enums";

export interface AuthContextValue {
    user: AuthResponseDto | null;
    role: UserRole | null;
    farmerId: number | null;
    isAuthenticated: boolean;
    login: (auth: AuthResponseDto) => void;
    logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);