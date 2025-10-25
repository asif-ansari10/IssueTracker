const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const Issue = require('../models/Issue');
const Comment = require('../models/Comment');
const User = require('../models/User');
const { issueSchema, commentSchema } = require('../utils/validators');

/**
 * Create issue (any authenticated user)
 */
router.post('/', auth, async (req, res, next) => {
  try {
    const { error, value } = issueSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const issue = new Issue({
      title: value.title,
      description: value.description,
      priority: value.priority || 'Medium',
      status: 'Open',
      reporter: req.user._id,
      assignee: req.user.role === 'Admin' ? value.assignee : undefined
    });

    issue.audit.push({
      action: 'created',
      by: req.user._id,
      at: new Date(),
      meta: { title: value.title }
    });

    await issue.save();

    const populated = await Issue.findById(issue._id)
      .populate('reporter', 'name email role')
      .populate('assignee', 'name email role');

    res.status(201).json(populated);
  } catch (err) { next(err); }
});

/**
 * Get all issues
 */
router.get('/', auth, async (req, res, next) => {
  try {
    const issues = await Issue.find()
      .populate('reporter', 'name email role')
      .populate('assignee', 'name email role')
      .sort({ createdAt: -1 });

    res.json(issues);
  } catch (err) { next(err); }
});

/**
 * Get single issue
 */
router.get('/:id', auth, async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id)
      .populate('reporter', 'name email role')
      .populate('assignee', 'name email role')
      .populate({
        path: 'comments',
        populate: { path: 'author', select: 'name role' }
      });

    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    res.json(issue);
  } catch (err) { next(err); }
});

/**
 * Update issue (role-based)
 */
router.put('/:id', auth, async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    const oldData = { ...issue._doc };
    const { title, description, priority, status, assignee } = req.body;

    if (req.user.role === 'Admin') {
      if (assignee) {
        const exists = await User.findById(assignee);
        if (!exists) return res.status(400).json({ message: 'Assignee not found' });
        issue.assignee = assignee;
      }

      if (title) issue.title = title;
      if (description) issue.description = description;
      if (priority) issue.priority = priority;
      if (status && ['Open', 'In-Progress', 'Resolved'].includes(status))
        issue.status = status;

      issue.audit.push({
        action: 'admin_update',
        by: req.user._id,
        at: new Date(),
        meta: { before: oldData, after: req.body }
      });

    } else if (req.user.role === 'Developer') {
      if (!status) {
        return res.status(403).json({ message: 'Developers can only change status' });
      }
      issue.status = status;

      issue.audit.push({
        action: 'developer_status_update',
        by: req.user._id,
        at: new Date(),
        meta: { status }
      });

    } else if (req.user.role === 'User') {
      if (!issue.reporter.equals(req.user._id)) {
        return res.status(403).json({ message: 'Forbidden' });
      }

      const updated = {};
      if (title) { updated.title = title; issue.title = title; }
      if (description) { updated.description = description; issue.description = description; }

      if (!Object.keys(updated).length) {
        return res.status(400).json({ message: 'Nothing to update' });
      }

      issue.audit.push({
        action: 'reporter_edit',
        by: req.user._id,
        at: new Date(),
        meta: updated
      });
    }

    await issue.save();

    const updated = await Issue.findById(issue._id)
      .populate('reporter', 'name email role')
      .populate('assignee', 'name email role');

    res.json(updated);

  } catch (err) { next(err); }
});

/**
 * Assign issue (Admin only)
 */
router.put('/:id/assign', auth, roles(['Admin']), async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    const assignee = req.body.assignee;

    issue.assignee = assignee || undefined;

    issue.audit.push({
      action: 'assigned',
      by: req.user._id,
      at: new Date(),
      meta: { assignee }
    });

    await issue.save();

    const updated = await Issue.findById(issue._id)
      .populate('reporter', 'name email role')
      .populate('assignee', 'name email role');

    res.json(updated);
  } catch (err) { next(err); }
});

/**
 * Status update (Admin + Developer)
 */
router.put('/:id/status', auth, roles(['Admin', 'Developer']), async (req, res, next) => {
  try {
    const status = req.body.status;
    if (!['Open', 'In-Progress', 'Resolved'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    issue.status = status;

    issue.audit.push({
      action: 'status_changed',
      by: req.user._id,
      at: new Date(),
      meta: { status }
    });

    await issue.save();

    const updated = await Issue.findById(issue._id)
      .populate('reporter', 'name email role')
      .populate('assignee', 'name email role');

    res.json(updated);
  } catch (err) { next(err); }
});

/**
 * Add comment
 */
router.post('/:id/comments', auth, async (req, res, next) => {
  try {
    const { error, value } = commentSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    const comment = new Comment({
      issue: issue._id,
      author: req.user._id,
      content: value.content
    });

    await comment.save();

    issue.comments.push(comment._id);
    issue.audit.push({
      action: 'comment_added',
      by: req.user._id,
      at: new Date(),
      meta: { comment: value.content }
    });

    await issue.save();

    const populated = await Comment.findById(comment._id)
      .populate('author', 'name role');

    res.status(201).json(populated);
  } catch (err) { next(err); }
});

/**
 * Delete issue (Admin only)
 */
router.delete('/:id', auth, roles(['Admin']), async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    issue.audit.push({
      action: 'deleted',
      by: req.user._id,
      at: new Date(),
      meta: { id: req.params.id }
    });

    await issue.save();
    await Issue.findByIdAndDelete(req.params.id);

    res.json({ message: 'Issue deleted successfully!' });
  } catch (err) { next(err); }
});

module.exports = router;
