import { usePage } from '@inertiajs/react';

const teams = {
    it: 4,
    sales: 2,
    support: 5,
    accounts: 1,
    management: 6,
};

const useRolePermissions = () => {
    const { roles, permissions, user } = usePage().props.auth;
    if (!roles || !permissions) {
        return {
            roles: [],
            permissions: [],
            hasRole: () => false,
            hasAnyRole: () => false,
            can: () => false,
            hasAllPermissions: () => false,
            hasAnyPermission: () => false,
            hasTeam: () => false,
        };
    }

    const hasTeam = (teamname) => {
        if (roles.includes('Super Admin')) {
            return true;
        }

        const getTeamNameById = (id) => {
            for (const [name, teamId] of Object.entries(teams)) {
                if (teamId === id) {
                    return name;
                }
            }
            return null; // Not found
        };

        const currentUserTeamName = getTeamNameById(user.team_id);

        if (teamname == currentUserTeamName) {
            return true;
        } else {
            return false;
        }
    };

    const hasRole = (requiredRole) => {
        if (roles.includes('Super Admin')) {
            return true;
        }
        return roles.includes(requiredRole);
    };

    const hasAnyRole = (requiredRoles) => {
        return requiredRoles.some((role) => roles.includes(role));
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
        return requiredPermissions.every((permission) => permissions.includes(permission));
    };

    const hasAnyPermission = (requiredPermissions) => {
        if (roles.includes('Super Admin')) {
            return true;
        }
        return requiredPermissions.length === 0 || requiredPermissions.some((permission) => permissions.includes(permission));
    };

    return {
        hasRole,
        hasAnyRole,
        can,
        hasAllPermissions,
        hasAnyPermission,
        hasTeam,
    };
};

export default useRolePermissions;
