const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const roles = require("../middleware/roles");
const User = require("../models/User");

router.get("/", auth, roles(["Admin"]), async (req, res, next) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    next(err);
  }
});

router.put("/:id/role", auth, roles(["Admin"]), async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!["User", "Developer", "Admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (req.user.id === user._id.toString()) {
      return res.status(400).json({ message: "You cannot change your own role" });
    }

    user.role = role;
    await user.save();
    res.json({ message: "Role updated", user });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
