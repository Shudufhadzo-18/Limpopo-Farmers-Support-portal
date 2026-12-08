import type { UserRole } from "../types/enums";

export const ROLE_HOME: Record<UserRole, string> = {
    Farmer: "/farmer/profile",
    ExtensionOfficer: "/officer/visits",
    DistrictCoordinator: "/coordinator/review",
    ProvincialAdmin: "/admin/dashboard",
};