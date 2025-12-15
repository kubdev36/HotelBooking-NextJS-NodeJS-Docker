// middleware/roleMiddleware.js
const authorize = (roles = []) => {
    if (typeof roles === 'string') {
        roles = [roles];
    }

    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                message: 'Bạn không có quyền truy cập chức năng này.'
            });
        }
        next();
    };
};

module.exports = authorize;