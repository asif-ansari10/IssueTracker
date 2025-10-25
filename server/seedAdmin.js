const mongoose = require("mongoose");
const User = require("./src/models/User");
require("dotenv").config();

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("DB Connected ✅");

    const exists = await User.findOne({ email: "admin@example.com" });
    if (exists) return console.log("Admin already exists!");

    const admin = new User({
      name: "Super Admin",
      email: "admin@example.com",
      password: "admin123",
      role: "Admin"
    });

    await admin.save();
    console.log("✅ Admin Created:");
    console.log("Email: admin@example.com");
    console.log("Password: admin123");

    process.exit();
  } catch (err) {
    console.log(err);
    process.exit();
  }
}

createAdmin();
