import express from 'express';
import jwt from 'jsonwebtoken';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const router = express.Router();
const __dir  = dirname(fileURLToPath(import.meta.url));

function loadUsers() {
  try {
    return JSON.parse(readFileSync(join(__dir, '../users.json'), 'utf8'));
  } catch {
    return [];
  }
}

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: 'Email and password are required' });

  const users = loadUsers();
  const user  = users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ error: 'Invalid email or password' });

  const token = jwt.sign(
    { id: user.id, name: user.name, role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  );

  res.json({
    token,
    user: { id: user.id, name: user.name, role: user.role, email: user.email },
  });
});

export default router;
