export function adminAuth(req, res, next) {
    const configuredToken = process.env.ADMIN_API_TOKEN || 'change-me-admin-token';
    const headerToken = req.headers['x-admin-token'];
    const authHeader = req.headers.authorization || '';
    const bearerToken = authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : null;

    const providedToken = headerToken || bearerToken;

    if (!providedToken || providedToken !== configuredToken) {
        return res.status(401).json({
            success: false,
            error: 'Unauthorized admin access'
        });
    }

    next();
}
