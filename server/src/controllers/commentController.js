const Comment = require('../models/Comment');
const Post = require('../models/Post');
const { checkContentSafety } = require('../utils/moderation');
const { createNotification } = require('../utils/notifications');

/**
 * GET /api/posts/:postId/comments
 * Returns threaded comments for a post.
 */
async function getCommentsForPost(req, res, next) {
  try {
    const comments = await Comment.find({
      postId: req.params.postId,
      isRemoved: false,
    })
      .sort({ createdAt: 1 })
      .populate('authorId', 'name username avatarUrl role')
      .lean();

    res.json({ comments });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/posts/:postId/comments
 */
async function createComment(req, res, next) {
  try {
    const { body, parentCommentId } = req.body;
    const cleanBody = String(body || '').trim();
    if (!cleanBody) {
      return res.status(400).json({ message: 'Comment text cannot be empty.' });
    }

    const safety = await checkContentSafety(cleanBody);
    if (!safety.ok) {
      return res.status(400).json({ message: safety.reason });
    }

    const post = await Post.findById(req.params.postId);
    if (!post || post.isRemoved) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    let parentComment = null;
    if (parentCommentId) {
      parentComment = await Comment.findById(parentCommentId);
      if (!parentComment || parentComment.postId.toString() !== post._id.toString()) {
        return res.status(404).json({ message: 'Parent comment not found.' });
      }
    }

    const comment = await Comment.create({
      postId: post._id,
      authorId: req.user._id,
      body: cleanBody,
      parentCommentId: parentComment ? parentComment._id : null,
    });

    post.commentsCount += 1;
    await post.save();

    if (parentComment) {
      await createNotification({
        recipientId: parentComment.authorId,
        actorId: req.user._id,
        type: 'reply',
        entityType: 'post',
        entityId: post._id,
        message: `@${req.user.username} replied to your comment: "${cleanBody.slice(0, 70)}"`,
      });
    } else {
      await createNotification({
        recipientId: post.authorId,
        actorId: req.user._id,
        type: 'comment',
        entityType: 'post',
        entityId: post._id,
        message: `@${req.user.username} commented on your signal: "${cleanBody.slice(0, 70)}"`,
      });
    }

    const populated = await Comment.findById(comment._id)
      .populate('authorId', 'name username avatarUrl role')
      .lean();

    res.status(201).json({
      message: 'Comment added.',
      comment: populated,
      commentsCount: post.commentsCount,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/comments/:id
 */
async function deleteComment(req, res, next) {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    if (comment.authorId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: cannot delete this comment.' });
    }

    const childReplies = await Comment.countDocuments({ parentCommentId: comment._id });
    await Comment.deleteMany({
      $or: [{ _id: comment._id }, { parentCommentId: comment._id }],
    });

    await Post.findByIdAndUpdate(comment.postId, {
      $inc: { commentsCount: -(1 + childReplies) },
    });

    res.json({ message: 'Comment deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCommentsForPost,
  createComment,
  deleteComment,
};
