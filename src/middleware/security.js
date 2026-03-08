// RBAC Middleware: Role-Based Access Control
export const authorize = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: 'Access Denied: You do not have the required permissions.'
            });
        }
        next();
    };
};

// Tenant Middleware: Enforcement of strict tenant isolation
export const tenantEnforcer = (req, res, next) => {
    const headerTenantId = req.headers['x-tenant-id'];
    const userTenantId = req.user?.tenantId;

    // 1. Critical Guard: Does the ID exist?
    if (!headerTenantId) {
        return res.status(400).json({
            message: 'Multi-Tenant Error: Tenant ID required in headers.'
        });
    }

    // 2. Security Guard: Horiztonal Privilege Escalation Prevention
    // Ensure the ID in the header matches the ID encoded in the authenticated user's JWT
    if (req.user?.role !== 'SAAS_ADMIN' && headerTenantId !== userTenantId) {
        console.error(`🚨 SECURITY TRIGGER: Unauthorized cross-tenant access attempt by user ${req.user?.id}`);
        return res.status(403).json({
            message: 'Security Violation: Cross-tenant data access is strictly prohibited.'
        });
    }

    // Attach verified tenant context to the request for DB queries
    req.tenantId = headerTenantId;
    next();
};
