const mongoose = require("mongoose");

const auditSchema = new mongoose.Schema({
  action: String,
  by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  meta: Object,
  at: { type: Date, default: Date.now }
});

const issueSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
    status: { type: String, enum: ["Open", "In-Progress", "Resolved"], default: "Open" },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    comments: [{ type: mongoose.Schema.Types.ObjectId, ref: "Comment" }],
    audit: [auditSchema]
  },
  { timestamps: true }
);

// ✅ Ensure every audit log has timestamp
issueSchema.pre("save", function (next) {
  this.audit.forEach(a => {
    if (!a.at) a.at = new Date();
  });
  next();
});

module.exports = mongoose.model("Issue", issueSchema);
