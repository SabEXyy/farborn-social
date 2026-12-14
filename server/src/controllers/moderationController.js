const Report = require('../models/Report');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');
const Community = require('../models/Community');
const BlockedWord = require('../models/BlockedWord');
const { createNotification } = require('../utils/notifications');

/**
 * POST /api/reports
 * Any authenticated user can report a post, comment, or user.
 */
async function createReport(req, res, next) {
  try {
    const { targetType, targetId, reason, details } = req.body;

    if (!['post', 'user', 'comment'].includes(targetType) || !targetId || !reason) {
      return res.status(400).json({ message: 'Target type, target ID, and reason are required.' });
    }

    if (targetType === 'user' && targetId === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot report your own account.' });
    }

    const existing = await Report.findOne({
      reporterId: req.user._id,
      targetType,
      targetId,
      status: 'pending',
    });
    if (existing) {
      return res.status(409).json({ message: 'You already have an active report pending for this item.' });
    }

    const report = await Report.create({
      reporterId: req.user._id,
      targetType,
      targetId,
      reason,
      details: details ? String(details).trim() : '',
    });

    res.status(201).json({
      message: 'Report logged and queued for moderator review.',
      report,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/overview
 * Admin/Moderator dashboard summary + reports queue + user list + blocked words.
 */
async function getAdminOverview(req, res, next) {
  try {
    const [
      usersCount,
      suspendedUsersCount,
      postsCount,
      removedPostsCount,
      communitiesCount,
      pendingReportsCount,
      reports,
      users,
      blockedWords,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isSuspended: true }),
      Post.countDocuments({ isRemoved: false }),
      Post.countDocuments({ isRemoved: true }),
      Community.countDocuments(),
      Report.countDocuments({ status: 'pending' }),
      Report.find()
        .sort({ status: 1, createdAt: -1 })
        .limit(50)
        .populate('reporterId', 'name username')
        .populate('reviewedBy', 'name username')
        .lean(),
      User.find()
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
      BlockedWord.find().sort({ word: 1 }).lean(),
    ]);

    // Hydrate target previews for reports
    const enrichedReports = await Promise.all(
      reports.map(async (r) => {
        let targetPreview = null;
        if (r.targetType === 'post') {
          targetPreview = await Post.findById(r.targetId)
            .populate('authorId', 'username name')
            .select('title text mediaUrl isRemoved authorId')
            .lean();
        } else if (r.targetType === 'user') {
          targetPreview = await User.findById(r.targetId)
            .select('name username email isSuspended role')
            .lean();
        } else if (r.targetType === 'comment') {
          targetPreview = await Comment.findById(r.targetId)
            .populate('authorId', 'username name')
            .select('body isRemoved authorId postId')
            .lean();
        }
        return { ...r, targetPreview };
      })
    );

    res.json({
      stats: {
        usersCount,
        suspendedUsersCount,
        postsCount,
        removedPostsCount,
        communitiesCount,
        pendingReportsCount,
      },
      reports: enrichedReports,
      users,
      blockedWords,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/admin/reports/:id
 * Actions: 'dismiss' | 'remove_content' | 'suspend_user'
 */
async function reviewReport(req, res, next) {
  try {
    const { action, note } = req.body;
    if (!['dismiss', 'remove_content', 'suspend_user'].includes(action)) {
      return res.status(400).json({ message: 'Valid action required: dismiss, remove_content, or suspend_user.' });
    }

    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Report not found.' });
    }

    const reasonText = note ? String(note).trim() : `Moderation review (${report.reason})`;

    if (action === 'dismiss') {
      report.status = 'dismissed';
      report.actionTaken = 'Report dismissed by moderator';
    } else if (action === 'remove_content') {
      if (report.targetType === 'post') {
        const post = await Post.findByIdAndUpdate(
          report.targetId,
          { isRemoved: true, removedReason: reasonText },
          { new: true }
        );
        if (post) {
          await createNotification({
            recipientId: post.authorId,
            actorId: req.user._id,
            type: 'moderation',
            entityType: 'post',
            entityId: post._id,
            message: `Your signal was removed by moderation: ${reasonText}`,
          });
        }
      } else if (report.targetType === 'comment') {
        const comment = await Comment.findByIdAndUpdate(
          report.targetId,
          { isRemoved: true, removedReason: reasonText },
          { new: true }
        );
        if (comment) {
          await createNotification({
            recipientId: comment.authorId,
            actorId: req.user._id,
            type: 'moderation',
            entityType: 'post',
            entityId: comment.postId,
            message: `Your comment was removed by moderation: ${reasonText}`,
          });
        }
      }
      report.status = 'resolved';
      report.actionTaken = `Content removed: ${reasonText}`;
    } else if (action === 'suspend_user') {
      let targetUserId = report.targetType === 'user' ? report.targetId : null;
      if (report.targetType === 'post') {
        const post = await Post.findById(report.targetId);
        if (post) {
          post.isRemoved = true;
          post.removedReason = reasonText;
          await post.save();
          targetUserId = post.authorId;
        }
      } else if (report.targetType === 'comment') {
        const comment = await Comment.findById(report.targetId);
        if (comment) {
          comment.isRemoved = true;
          comment.removedReason = reasonText;
          await comment.save();
          targetUserId = comment.authorId;
        }
      }

      if (targetUserId) {
        if (targetUserId.toString() === req.user._id.toString()) {
          return res.status(400).json({ message: 'You cannot suspend your own admin account.' });
        }
        await User.findByIdAndUpdate(targetUserId, {
          isSuspended: true,
          suspensionReason: reasonText,
        });
      }
      report.status = 'resolved';
      report.actionTaken = `Account suspended: ${reasonText}`;
    }

    report.reviewedBy = req.user._id;
    report.reviewedAt = new Date();
    await report.save();

    res.json({ message: 'Moderation decision applied.', report });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/admin/users/:id/suspend
 */
async function toggleUserSuspension(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot suspend your own account.' });
    }
    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot suspend another admin account.' });
    }

    const suspend = req.body.suspend !== undefined ? Boolean(req.body.suspend) : !user.isSuspended;
    user.isSuspended = suspend;
    user.suspensionReason = suspend ? String(req.body.reason || 'Suspended by moderator').trim() : '';
    await user.save();

    res.json({
      message: suspend ? `@${user.username} suspended.` : `@${user.username} reinstated.`,
      user: user.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/admin/blocked-words
 */
async function addBlockedWord(req, res, next) {
  try {
    const word = String(req.body.word || '').trim().toLowerCase();
    if (word.length < 2) {
      return res.status(400).json({ message: 'Blocked word must be at least 2 characters.' });
    }

    const existing = await BlockedWord.findOne({ word });
    if (existing) {
      return res.status(409).json({ message: 'That word is already in the blocked list.' });
    }

    const created = await BlockedWord.create({ word, addedBy: req.user._id });
    res.status(201).json({ message: `"${word}" added to content filter.`, blockedWord: created });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/admin/blocked-words/:id
 */
async function removeBlockedWord(req, res, next) {
  try {
    const deleted = await BlockedWord.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Blocked word not found.' });
    }
    res.json({ message: `"${deleted.word}" removed from filter.` });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createReport,
  getAdminOverview,
  reviewReport,
  toggleUserSuspension,
  addBlockedWord,
  removeBlockedWord,
};
