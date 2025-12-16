const adminMiddleware = async (req, res, next) => {
    if (req.user && req.user.role === 'ADMIN') {
        next();
    } else {
        res.status(403).json({ message: "Acces Denied, Admin Only!"})
    }
}

module.exports = adminMiddleware;