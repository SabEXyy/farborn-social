const Post = require('../models/Post');
const Like = require('../models/Like');
const Bookmark = require('../models/Bookmark');
const Comment = require('../models/Comment');
const Follow = require('../models/Follow');
const Community = require('../models/Community');
const CommunityMember = require('../models/CommunityMember');
const { checkContentSafety } = require('../utils/moderation');
const { createNotification } = require('../utils/notifications');

/**
 * Attaches likedByMe and bookmarkedByMe flags for the current authenticated user.
 */
async function hydratePosts(posts, currentUser) {
  if (!posts.length) return [];
  const postIds = posts.map((p) => p._id);

  let likedSet = new Set();
  let bookmarkedSet = new Set();

  if (currentUser) {
    const [likes, bookmarks] = await Promise.all([
      Like.find({ userId: currentUser._id, postId: { $in: postIds } }).lean(),
      Bookmark.find({ userId: currentUser._id, postId: { $in: postIds } }).lean(),
    ]);
    likedSet = new Set(likes.map((l) => l.postId.toString()));
    bookmarkedSet = new Set(bookmarks.map((b) => b.postId.toString()));
  }

  return posts.map((p) => ({
    ...p,
    likedByMe: likedSet.has(p._id.toString()),
    bookmarkedByMe: bookmarkedSet.has(p._id.toString()),
  }));
}

/**
 * POST /api/posts
 */
async function createPost(req, res, next) {
  try {
    const { title, text, communityId, visibility, tags, mediaUrl } = req.body;
    const uploadedPath = req.file ? `/uploads/${req.file.filename}` : '';
    const finalMediaUrl = uploadedPath || (mediaUrl ? String(mediaUrl).trim() : '');
    const cleanTitle = title ? String(title).trim() : '';
    const cleanText = text ? String(text).trim() : '';

    if (!cleanText && !finalMediaUrl) {
      return res.status(400).json({ message: 'Post must contain text or an image.' });
    }

    const safety = await checkContentSafety(cleanTitle, cleanText);
    if (!safety.ok) {
      return res.status(400).json({ message: safety.reason });
    }

    let validCommunity = null;
    if (communityId) {
      validCommunity = await Community.findById(communityId);
      if (!validCommunity) {
        return res.status(404).json({ message: 'Selected community not found.' });
      }
      const isMember = await CommunityMember.findOne({
        communityId: validCommunity._id,
        userId: req.user._id,
      });
      if (!isMember) {
        return res.status(403).json({ message: 'Join this community before posting inside it.' });
      }
    }

    const parsedTags = Array.isArray(tags)
      ? tags.map((t) => String(t).trim().replace(/^#/, '').toLowerCase()).filter(Boolean).slice(0, 8)
      : typeof tags === 'string'
      ? tags
          .split(',')
          .map((t) => t.trim().replace(/^#/, '').toLowerCase())
          .filter(Boolean)
          .slice(0, 8)
      : [];

    const post = await Post.create({
      authorId: req.user._id,
      communityId: validCommunity ? validCommunity._id : null,
      title: cleanTitle,
      text: cleanText,
      mediaUrl: finalMediaUrl,
      tags: parsedTags,
      visibility: ['public', 'community', 'followers'].includes(visibility)
        ? visibility
        : validCommunity
        ? 'community'
        : 'public',
    });

    if (validCommunity) {
      await Community.findByIdAndUpdate(validCommunity._id, { $inc: { postsCount: 1 } });
      await createNotification({
        recipientId: validCommunity.ownerId,
        actorId: req.user._id,
        type: 'community_post',
        entityType: 'post',
        entityId: post._id,
        message: `@${req.user.username} published a new signal in /${validCommunity.slug}.`,
      });
    }

    const populated = await Post.findById(post._id)
      .populate('authorId', 'name username avatarUrl role')
      .populate('communityId', 'name slug accentColor')
      .lean();

    const [hydrated] = await hydratePosts([populated], req.user);
    res.status(201).json({ message: 'Signal published.', post: hydrated });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/posts
 * Supports ?tab=following|latest|discover, ?q=..., ?tag=..., ?communityId=..., ?authorId=..., ?page=1, ?limit=10
 */
async function getPosts(req, res, next) {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 30);
    const tab = String(req.query.tab || 'latest');
    const q = String(req.query.q || '').trim();
    const tag = String(req.query.tag || '').trim().toLowerCase().replace(/^#/, '');
    const communityId = req.query.communityId;
    const authorId = req.query.authorId;

    const filter = { isRemoved: false };

    if (communityId) {
      filter.communityId = communityId;
    }
    if (authorId) {
      filter.authorId = authorId;
    }

    if (tab === 'following' && req.user && !authorId && !communityId) {
      const [follows, memberships] = await Promise.all([
        Follow.find({ followerId: req.user._id }).lean(),
        CommunityMember.find({ userId: req.user._id }).lean(),
      ]);
      const followingIds = follows.map((f) => f.followingId);
      const joinedCommunityIds = memberships.map((m) => m.communityId);

      filter.$or = [
        { authorId: { $in: [...followingIds, req.user._id] } },
        ...(joinedCommunityIds.length ? [{ communityId: { $in: joinedCommunityIds } }] : []),
      ];
    }

    if (q) {
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const searchCond = [{ title: regex }, { text: regex }, { tags: regex }];
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchCond }];
        delete filter.$or;
      } else {
        filter.$or = searchCond;
      }
    }

    if (tag) {
      filter.tags = tag;
    }

    const sort =
      tab === 'discover'
        ? { likesCount: -1, commentsCount: -1, createdAt: -1 }
        : { createdAt: -1 };

    const [total, rawPosts] = await Promise.all([
      Post.countDocuments(filter),
      Post.find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('authorId', 'name username avatarUrl role isSuspended')
        .populate('communityId', 'name slug accentColor')
        .lean(),
    ]);

    const activePosts = rawPosts.filter((p) => p.authorId && !p.authorId.isSuspended);
    const posts = await hydratePosts(activePosts, req.user);

    res.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
        hasMore: page * limit < total,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/posts/saved
 */
async function getSavedPosts(req, res, next) {
  try {
    const bookmarks = await Bookmark.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    const postIds = bookmarks.map((b) => b.postId);
    const rawPosts = await Post.find({ _id: { $in: postIds }, isRemoved: false })
      .populate('authorId', 'name username avatarUrl role')
      .populate('communityId', 'name slug accentColor')
      .lean();

    // Preserve bookmark recency order
    const postMap = new Map(rawPosts.map((p) => [p._id.toString(), p]));
    const ordered = postIds.map((id) => postMap.get(id.toString())).filter(Boolean);

    const posts = await hydratePosts(ordered, req.user);
    res.json({ posts });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/posts/:id
 */
async function getPostById(req, res, next) {
  try {
    const post = await Post.findById(req.params.id)
      .populate('authorId', 'name username avatarUrl bio role followersCount')
      .populate('communityId', 'name slug description accentColor')
      .lean();

    if (!post || post.isRemoved) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const [hydrated] = await hydratePosts([post], req.user);
    res.json({ post: hydrated });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/posts/:id
 * Author ownership check enforced on backend.
 */
async function updatePost(req, res, next) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post || post.isRemoved) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    if (post.authorId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: only the author can edit this post.' });
    }

    const { title, text, visibility, tags, mediaUrl } = req.body;
    const safety = await checkContentSafety(title, text);
    if (!safety.ok) {
      return res.status(400).json({ message: safety.reason });
    }

    if (title !== undefined) post.title = String(title).trim();
    if (text !== undefined) post.text = String(text).trim();
    if (visibility && ['public', 'community', 'followers'].includes(visibility)) {
      post.visibility = visibility;
    }
    if (tags !== undefined) {
      post.tags = Array.isArray(tags)
        ? tags.map((t) => String(t).trim().replace(/^#/, '').toLowerCase()).filter(Boolean).slice(0, 8)
        : String(tags)
            .split(',')
            .map((t) => t.trim().replace(/^#/, '').toLowerCase())
            .filter(Boolean)
            .slice(0, 8);
    }
    if (req.file) {
      post.mediaUrl = `/uploads/${req.file.filename}`;
    } else if (mediaUrl !== undefined) {
      post.mediaUrl = String(mediaUrl).trim();
    }

    if (!post.text && !post.mediaUrl) {
      return res.status(400).json({ message: 'Post must contain text or an image.' });
    }

    await post.save();
    const populated = await Post.findById(post._id)
      .populate('authorId', 'name username avatarUrl role')
      .populate('communityId', 'name slug accentColor')
      .lean();

    const [hydrated] = await hydratePosts([populated], req.user);
    res.json({ message: 'Post updated.', post: hydrated });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/posts/:id
 */
async function deletePost(req, res, next) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    if (post.authorId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: you cannot delete this post.' });
    }

    await Promise.all([
      Comment.deleteMany({ postId: post._id }),
      Like.deleteMany({ postId: post._id }),
      Bookmark.deleteMany({ postId: post._id }),
      Post.deleteOne({ _id: post._id }),
    ]);

    if (post.communityId) {
      await Community.findByIdAndUpdate(post.communityId, { $inc: { postsCount: -1 } });
    }

    res.json({ message: 'Post deleted permanently.' });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/posts/:id/like
 */
async function toggleLike(req, res, next) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post || post.isRemoved) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const existing = await Like.findOne({ userId: req.user._id, postId: post._id });
    let liked = false;

    if (existing) {
      await Like.deleteOne({ _id: existing._id });
      post.likesCount = Math.max(0, post.likesCount - 1);
      liked = false;
    } else {
      await Like.create({ userId: req.user._id, postId: post._id });
      post.likesCount += 1;
      liked = true;

      await createNotification({
        recipientId: post.authorId,
        actorId: req.user._id,
        type: 'like',
        entityType: 'post',
        entityId: post._id,
        message: `@${req.user.username} endorsed your signal${post.title ? `: "${post.title}"` : '.'}`,
      });
    }

    await post.save();
    res.json({ liked, likesCount: post.likesCount });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/posts/:id/bookmark
 */
async function toggleBookmark(req, res, next) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post || post.isRemoved) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const existing = await Bookmark.findOne({ userId: req.user._id, postId: post._id });
    let bookmarked = false;

    if (existing) {
      await Bookmark.deleteOne({ _id: existing._id });
      post.bookmarksCount = Math.max(0, post.bookmarksCount - 1);
      bookmarked = false;
    } else {
      await Bookmark.create({ userId: req.user._id, postId: post._id });
      post.bookmarksCount += 1;
      bookmarked = true;
    }

    await post.save();
    res.json({ bookmarked, bookmarksCount: post.bookmarksCount });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createPost,
  getPosts,
  getSavedPosts,
  getPostById,
  updatePost,
  deletePost,
  toggleLike,
  toggleBookmark,
};
