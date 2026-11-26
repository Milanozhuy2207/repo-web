import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import User from '../models/User.js';
import { signToken, requireAdmin } from '../middleware/auth.js';
import { notifyAdmin } from '../services/notify.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Quá nhiều lần thử, vui lòng thử lại sau 15 phút' },
});

router.post('/login', loginLimiter, async (req, res) => {
  const { username, password } = req.body || {};
  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Thiếu tên đăng nhập hoặc mật khẩu' });
  }

  const user = await User.findOne({ username: username.trim() });
  if (!user || !(await user.checkPassword(password))) {
    return res.status(401).json({ message: 'Tên đăng nhập hoặc mật khẩu không đúng' });
  }

  notifyAdmin(`Quản trị viên "${user.username}" vừa đăng nhập (IP ${req.ip}).`);

  res.json({ token: signToken(user), user: { username: user.username, role: user.role } });
});

router.get('/me', requireAdmin, async (req, res) => {
  const user = await User.findById(req.user.sub);
  if (!user) return res.status(401).json({ message: 'Tài khoản không tồn tại' });
  res.json({ user: { username: user.username, role: user.role } });
});

export default router;
