const mongoose = require('mongoose');

const CommentSchema = new mongoose.Schema({
  issue: { type: mongoose.Schema.Types.ObjectId, ref: 'Issue', required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Comment' } // for threaded comments
}, { timestamps: true });

module.exports = mongoose.model('Comment', CommentSchema);
