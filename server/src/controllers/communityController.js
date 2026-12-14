const Community = require('../models/Community');
const CommunityMember = require('../models/CommunityMember');
const Post = require('../models/Post');
const { checkContentSafety } = require('../utils/moderation');
const { createNotification } = require('../utils/notifications');

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

/**
 * GET /api/communities?q=...&topic=...
 */
async function listCommunities(req, res, next) {
  try {
    const q = String(req.query.q || '').trim();
    const topic = String(req.query.topic || '').trim();

    const filter = {};
    if (q) {
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { topic: regex }, { description: regex }];
    }
    if (topic) {
      filter.topic = new RegExp(`^${topic.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    }

    const communities = await Community.find(filter)
      .sort({ membersCount: -1, createdAt: -1 })
      .populate('ownerId', 'name username avatarUrl')
      .lean();

    let membershipMap = new Map();
    if (req.user) {
      const memberships = await CommunityMember.find({
        userId: req.user._id,
        communityId: { $in: communities.map((c) => c._id) },
      }).lean();
      membershipMap = new Map(memberships.map((m) => [m.communityId.toString(), m.role]));
    }

    const enriched = communities.map((c) => ({
      ...c,
      isMember: membershipMap.has(c._id.toString()),
      memberRole: membershipMap.get(c._id.toString()) || null,
    }));

    res.json({ communities: enriched });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/communities
 */
async function createCommunity(req, res, next) {
  try {
    const { name, topic, description, rules, accentColor } = req.body;
    if (!name || !topic || !description) {
      return res.status(400).json({ message: 'Community name, topic, and description are required.' });
    }

    const safety = await checkContentSafety(name, topic, description);
    if (!safety.ok) {
      return res.status(400).json({ message: safety.reason });
    }

    const baseSlug = slugify(name);
    if (!baseSlug) {
      return res.status(400).json({ message: 'Community name must contain alphanumeric characters.' });
    }

    const existing = await Community.findOne({ slug: baseSlug });
    const slug = existing ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

    const parsedRules = Array.isArray(rules)
      ? rules.map((r) => String(r).trim()).filter(Boolean)
      : typeof rules === 'string'
      ? rules
          .split('\n')
          .map((r) => r.trim())
          .filter(Boolean)
      : undefined;

    const community = await Community.create({
      name: String(name).trim(),
      slug,
      topic: String(topic).trim(),
      description: String(description).trim(),
      ...(parsedRules && parsedRules.length ? { rules: parsedRules } : {}),
      accentColor: ['#2C3E2D', '#F5005C', '#000000', '#00FF85'].includes(accentColor)
        ? accentColor
        : '#2C3E2D',
      ownerId: req.user._id,
      membersCount: 1,
    });

    await CommunityMember.create({
      communityId: community._id,
      userId: req.user._id,
      role: 'owner',
    });

    const populated = await Community.findById(community._id)
      .populate('ownerId', 'name username avatarUrl')
      .lean();

    res.status(201).json({
      message: 'Community channel initialized.',
      community: { ...populated, isMember: true, memberRole: 'owner' },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/communities/:slugOrId
 */
async function getCommunityDetail(req, res, next) {
  try {
    const param = String(req.params.slugOrId).trim();
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(param);

    const community = await Community.findOne(
      isObjectId ? { _id: param } : { slug: param.toLowerCase() }
    )
      .populate('ownerId', 'name username avatarUrl')
      .lean();

    if (!community) {
      return res.status(404).json({ message: 'Community not found.' });
    }

    const members = await CommunityMember.find({ communityId: community._id })
      .sort({ createdAt: 1 })
      .limit(50)
      .populate('userId', 'name username avatarUrl bio role isSuspended')
      .lean();

    let memberRole = null;
    if (req.user) {
      const membership = await CommunityMember.findOne({
        communityId: community._id,
        userId: req.user._id,
      }).lean();
      memberRole = membership ? membership.role : null;
    }

    res.json({
      community: {
        ...community,
        isMember: Boolean(memberRole),
        memberRole,
      },
      members: members
        .filter((m) => m.userId && !m.userId.isSuspended)
        .map((m) => ({
          ...m.userId,
          communityRole: m.role,
          joinedAt: m.createdAt,
        })),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/communities/:id/join
 * Toggles join/leave for a community.
 */
async function toggleJoinCommunity(req, res, next) {
  try {
    const community = await Community.findById(req.params.id);
    if (!community) {
      return res.status(404).json({ message: 'Community not found.' });
    }

    const existing = await CommunityMember.findOne({
      communityId: community._id,
      userId: req.user._id,
    });

    if (existing) {
      if (existing.role === 'owner') {
        return res.status(400).json({ message: 'Community owner cannot leave without transferring ownership.' });
      }
      await CommunityMember.deleteOne({ _id: existing._id });
      community.membersCount = Math.max(0, community.membersCount - 1);
      await community.save();
      return res.json({ joined: false, membersCount: community.membersCount });
    }

    await CommunityMember.create({
      communityId: community._id,
      userId: req.user._id,
      role: 'member',
    });
    community.membersCount += 1;
    await community.save();

    await createNotification({
      recipientId: community.ownerId,
      actorId: req.user._id,
      type: 'community_join',
      entityType: 'community',
      entityId: community._id,
      message: `@${req.user.username} joined community /${community.slug}.`,
    });

    res.json({ joined: true, membersCount: community.membersCount });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/communities/:id
 */
async function deleteCommunity(req, res, next) {
  try {
    const community = await Community.findById(req.params.id);
    if (!community) {
      return res.status(404).json({ message: 'Community not found.' });
    }

    if (community.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: only the owner or an admin can delete this community.' });
    }

    await Promise.all([
      CommunityMember.deleteMany({ communityId: community._id }),
      Post.updateMany({ communityId: community._id }, { $set: { communityId: null } }),
      Community.deleteOne({ _id: community._id }),
    ]);

    res.json({ message: 'Community removed.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listCommunities,
  createCommunity,
  getCommunityDetail,
  toggleJoinCommunity,
  deleteCommunity,
};
