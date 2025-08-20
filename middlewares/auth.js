const jwt = require("jsonwebtoken");

function auth(req, res, next) {
    const token = req.cookies?.token; // Ensure req.cookies exists

    if (!token) {
        return res.status(401).json({ message: "Unauthorized - No Token Provided" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Attach user data to request
        return next(); // Proceed to next middleware
    } catch (error) {
        console.error("JWT Verification Failed:", error.message);
        return res.status(401).json({ message: "Unauthorized - Invalid Token" });
    }
}

module.exports = auth;
