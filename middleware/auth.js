import jwt from 'jsonwebtoken';

const auth = (req, res, next) => {  // Must include 'next'
  try {
    const token = req.header('Authorization'); // Get token from request header
    if (!token) return res.status(401).json({ message: 'No token, authorization denied' });

    // Verify token using JWT_SECRET
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user info to request
    req.user = { id: decoded.id };

    next();
  } catch (error) {
    console.error('Auth middleware error:', error.message);
    res.status(401).json({ message: 'Token is not valid' });
  }
};

export default auth;