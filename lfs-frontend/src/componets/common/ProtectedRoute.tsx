import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { ROLE_HOME } from "../../utils/roleRoutes";
import type { UserRole } from "../../types/enums";

interface Props {
    allowedRoles: UserRole[];
    children: ReactNode;
}

// This is a UX guard, not security. The API's [Authorize] attributes and
// ownership checks are the real protection. This only stops someone seeing
// a page they can't use.
export default function ProtectedRoute({ allowedRoles, children }: Props) {
    const { isAuthenticated, role } = useAuth();

    if (!isAuthenticated) return <Navigate to="/login" replace />;

    // Wrong role: send them to their own home instead of an error page.
    // This can't loop, because every role's home allows that role.
    if (role && !allowedRoles.includes(role)) {
        return <Navigate to={ ROLE_HOME[role] } replace />;
    }

    return <>{ children } </>;
}