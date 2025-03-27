import { usePage } from "@inertiajs/react";

const useRolePermissions = () => {    

    const { roles, permissions } = usePage().props.auth;
    
    if (!roles || !permissions) {
        return {
            roles: [],
            permissions: [],
            hasRole: () => false,
            hasAnyRole: () => false,
            can: () => false,
            hasAllPermissions: () => false,
            hasAnyPermission: () => false,
        };
    }

    const hasRole = (requiredRole) => {
        return roles.includes(requiredRole);
    };

    const hasAnyRole = (requiredRoles) => {
        return requiredRoles.some(role => roles.includes(role));
    };

    const can = (requiredPermission) => {
        if (roles.includes('Super Admin')) {
            return true;
        }
        return permissions.includes(requiredPermission);
    };

    const hasAllPermissions = (requiredPermissions) => {
        if (roles.includes('Super Admin')) {
            return true;
        }
        return requiredPermissions.every(permission => permissions.includes(permission));
    };

    const hasAnyPermission = (requiredPermissions) => {
        if (roles.includes('Super Admin')) {
            return true;
        }
        return requiredPermissions.length === 0 || requiredPermissions.some(permission => permissions.includes(permission));
    };

    return {
        hasRole,
        hasAnyRole,
        can,
        hasAllPermissions,
        hasAnyPermission,
    };
};

export default useRolePermissions;