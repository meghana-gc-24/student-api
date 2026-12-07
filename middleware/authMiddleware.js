const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
    console.log("AUTH MIDDLEWARE CALLED");
    
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Access denied. Please login."
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        console.log("Token received:", !!token);
        console.log("Secret loaded:", !!process.env.JWT_SECRET);

const decoded = jwt.verify(token, process.env.JWT_SECRET);
console.log("Token verified successfully");
        req.user = decoded;
        next();
    } catch (error) {
       console.log("JWT verification error:", error.name, error.message); 
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

module.exports = authMiddleware;