// server/routes/profile.js
const router = require('express').Router();
const User = require('../models/User');
const auth = require('../middleware/auth');

router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.put('/me', auth, async (req, res) => {
  try {
    const { name, phone, city, skills, avatarUrl, bio } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, phone, city, skills, avatarUrl, bio },
      { new: true }
    ).select('-password');
    res.json(user);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
