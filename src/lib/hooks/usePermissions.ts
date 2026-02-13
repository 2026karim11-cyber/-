
import { useAuthStore } from '../../features/auth/store';

/**
 * usePermissions Hook
 * Provides a centralized way to check for user capabilities (RBAC)
 */
export const usePermissions = () => {
    const { user } = useAuthStore();

    const permissions = user?.permissions || [];
    const roleCode = user?.role_code || '';

    /**
     * Check if user has a specific permission or is a super admin
     */
    const can = (permissionCode: string): boolean => {
        if (roleCode === 'super_admin' || roleCode === 'admin') return true;
        return permissions.includes(permissionCode);
    };

    /**
     * Check if user has ALL of the specified permissions
     */
    const canAll = (permissionCodes: string[]): boolean => {
        if (roleCode === 'super_admin' || roleCode === 'admin') return true;
        return permissionCodes.every(code => permissions.includes(code));
    };

    /**
     * Check if user has ANY of the specified permissions
     */
    const canAny = (permissionCodes: string[]): boolean => {
        if (roleCode === 'super_admin' || roleCode === 'admin') return true;
        return permissionCodes.some(code => permissions.includes(code));
    };

    /**
     * Check if user belongs to a certain role code
     */
    const hasRole = (code: string): boolean => {
        return roleCode === code;
    };

    return {
        can,
        canAll,
        canAny,
        hasRole,
        roleCode,
        permissions
    };
};
