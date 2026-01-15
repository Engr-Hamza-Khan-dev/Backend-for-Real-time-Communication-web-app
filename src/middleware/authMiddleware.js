import jwt from "jsonwebtoken";

const authMiddleware = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const token = header.split(" ")[1];

    // Basic sanity checks to avoid jsonwebtoken errors for clearly invalid tokens
    if (!token || token === "null" || token === "undefined" || token.split('.').length !== 3) {
      return res.status(401).json({ message: "No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // attach full user data to req
    req.user = decoded;
    req.userId = decoded.id;

    next();
  } catch (error) {
    console.error("Token Error:", error);
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

export default authMiddleware;
