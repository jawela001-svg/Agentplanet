import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const JWT_SECRET = process.env.JWT_SECRET || 'agentplanet-super-secret-key';

export const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, orgId: user.orgId, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

export const authenticateToken = (req, res, next) => {
  const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
  
  if (!token) return res.status(401).json({ message: 'Access denied. No token provided.' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (ex) {
    res.status(400).json({ message: 'Invalid token.' });
  }
};

export const authorizeOrg = (req, res, next) => {
  const { orgId } = req.params;
  if (req.user.orgId !== orgId && req.user.role !== 'SUPERADMIN') {
    return res.status(403).json({ message: 'Forbidden. Access to this organization is restricted.' });
  }
  next();
};

export const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

export const comparePassword = async (password, hashed) => {
  return await bcrypt.compare(password, hashed);
};
