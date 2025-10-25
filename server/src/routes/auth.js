const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { registerSchema, loginSchema } = require('../utils/validators');

function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// Register (User or Developer only)
router.post('/signup', async (req, res, next) => {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const exists = await User.findOne({ email: value.email });
    if (exists) return res.status(400).json({ message: 'Email already exists' });

    const role = req.body.role === "Developer" ? "Developer" : "User";

    const user = new User({
      name: value.name,
      email: value.email,
      password: value.password,
      role
    });

    await user.save();
    const token = signToken(user);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (err) {
    next(err);
  }
});

// Login
router.post('/login', async (req, res, next) => {
  try {
    console.log("🟡 Login route hit");
    console.log("📌 Loaded User model is:", User);

    const { error, value } = loginSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    // Debug email input
    console.log("🔍 Searching for email:", value.email);

    const user = await User.findOne({ email: value.email });
    console.log("✅ User found:", user);

    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const match = await user.comparePassword(value.password);
    console.log("🔐 Password match:", match);

    if (!match) return res.status(400).json({ message: 'Invalid credentials' });

    const token = signToken(user);

    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) { 
    console.error("❌ Login ERROR:", err);
    next(err); 
  }
});


module.exports = router;
