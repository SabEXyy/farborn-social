const User = require('../models/User');
const Follow = require('../models/Follow');
const Post = require('../models/Post');
const { createNotification } = require('../utils/notifications');
const { checkContentSafety } = require('../utils/moderation');

/**
 * GET /api/users/search?q=...&limit=...
 */
async function searchUsers(req, res, next) {
  try {
    const q = String(req.query.q || '').trim();
    const limit = Math.min(Number(req.query.limit) || 20, 50);

    const filter = { isSuspended: false };
    if (q) {
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { username: regex }, { bio: regex }, { interests: regex }];
    }

    const users = await User.find(filter)
      .sort({ followersCount: -1, createdAt: -1 })
      .limit(limit)
      .lean();

    let followingSet = new Set();
    if (req.user) {
      const follows = await Follow.find({
        followerId: req.user._id,
        followingId: { $in: users.map((u) => u._id) },
      }).lean();
      followingSet = new Set(follows.map((f) => f.followingId.toString()));
    }

    const enriched = users.map((u) => ({
      ...u,
      isFollowing: followingSet.has(u._id.toString()),
    }));

    res.json({ users: enriched });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/users/:usernameOrId
 */
async function getUserProfile(req, res, next) {
  try {
    const param = String(req.params.usernameOrId).trim();
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(param);

    const user = await User.findOne(
      isObjectId ? { _id: param } : { username: param.toLowerCase() }
    ).lean();

    if (!user) {
      return res.status(404).json({ message: 'User profile not found.' });
    }

    const postsCount = await Post.countDocuments({ authorId: user._id, isRemoved: false });
    let isFollowing = false;
    if (req.user && req.user._id.toString() !== user._id.toString()) {
      const followDoc = await Follow.findOne({
        followerId: req.user._id,
        followingId: user._id,
      }).lean();
      isFollowing = Boolean(followDoc);
    }

    res.json({
      user: {
        ...user,
        postsCount,
        isFollowing,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/users/me
 * Supports optional multipart image upload (field: avatar) or JSON avatarUrl.
 */
async function updateProfile(req, res, next) {
  try {
    const { name, bio, location, interests, avatarUrl } = req.body;
    const safety = await checkContentSafety(name, bio, location);
    if (!safety.ok) {
      return res.status(400).json({ message: safety.reason });
    }

    const updates = {};
    if (name !== undefined) {
      const trimmed = String(name).trim();
      if (trimmed.length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters.' });
      }
      updates.name = trimmed;
    }
    if (bio !== undefined) updates.bio = String(bio).trim();
    if (location !== undefined) updates.location = String(location).trim();

    if (interests !== undefined) {
      if (Array.isArray(interests)) {
        updates.interests = interests.map((i) => String(i).trim()).filter(Boolean).slice(0, 12);
      } else if (typeof interests === 'string') {
        updates.interests = interests
          .split(',')
          .map((i) => i.trim())
          .filter(Boolean)
          .slice(0, 12);
      }
    }

    if (req.file) {
      updates.avatarUrl = `/uploads/${req.file.filename}`;
    } else if (avatarUrl !== undefined) {
      updates.avatarUrl = String(avatarUrl).trim();
    }

    const updated = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.json({ message: 'Profile updated.', user: updated.toJSON() });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/users/:id/follow
 * Toggles follow/unfollow and emits notification.
 */
async function toggleFollow(req, res, next) {
  try {
    const targetId = req.params.id;
    if (targetId === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot follow your own account.' });
    }

    const targetUser = await User.findById(targetId);
    if (!targetUser || targetUser.isSuspended) {
      return res.status(404).json({ message: 'Target user not found.' });
    }

    const existing = await Follow.findOne({
      followerId: req.user._id,
      followingId: targetId,
    });

    let following = false;
    if (existing) {
      await Follow.deleteOne({ _id: existing._id });
      await User.findByIdAndUpdate(req.user._id, { $inc: { followingCount: -1 } });
      await User.findByIdAndUpdate(targetId, { $inc: { followersCount: -1 } });
      following = false;
    } else {
      await Follow.create({ followerId: req.user._id, followingId: targetId });
      await User.findByIdAndUpdate(req.user._id, { $inc: { followingCount: 1 } });
      await User.findByIdAndUpdate(targetId, { $inc: { followersCount: 1 } });
      following = true;

      await createNotification({
        recipientId: targetId,
        actorId: req.user._id,
        type: 'follow',
        entityType: 'user',
        entityId: req.user._id,
        message: `@${req.user.username} started following your signal.`,
      });
    }

    const refreshed = await User.findById(targetId).lean();
    res.json({
      following,
      followersCount: Math.max(0, refreshed.followersCount),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/users/:id/followers
 */
async function getFollowers(req, res, next) {
  try {
    const follows = await Follow.find({ followingId: req.params.id })
      .sort({ createdAt: -1 })
      .populate('followerId', 'name username avatarUrl bio role followersCount followingCount isSuspended')
      .lean();

    const users = follows.map((f) => f.followerId).filter((u) => u && !u.isSuspended);
    res.json({ users });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/users/:id/following
 */
async function getFollowing(req, res, next) {
  try {
    const follows = await Follow.find({ followerId: req.params.id })
      .sort({ createdAt: -1 })
      .populate('followingId', 'name username avatarUrl bio role followersCount followingCount isSuspended')
      .lean();

    const users = follows.map((f) => f.followingId).filter((u) => u && !u.isSuspended);
    res.json({ users });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  searchUsers,
  getUserProfile,
  updateProfile,
  toggleFollow,
  getFollowers,
  getFollowing,
};
