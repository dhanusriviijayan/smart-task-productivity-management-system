const User = require('../models/User');
const createToken = require('../utils/token');
const asyncHandler = require('../utils/asyncHandler');

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const exists = await User.exists({ email: email.toLowerCase() });
  if (exists) return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
  const user = await User.create({ name, email, password });
  res.status(201).json({ success: true, data: { user: { id: user.id, name: user.name, email: user.email }, token: createToken(user.id) } });
});

const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(req.body.password))) {
    return res.status(401).json({ success: false, message: 'Email or password is incorrect.' });
  }
  res.json({ success: true, data: { user: { id: user.id, name: user.name, email: user.email }, token: createToken(user.id) } });
});

const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: { id: req.user.id, name: req.user.name, email: req.user.email } } });
});

module.exports = { register, login, me };