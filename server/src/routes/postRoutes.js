const express = require('express');
const {
  createPost,
  getPosts,
  getSavedPosts,
  getPostById,
  updatePost,
  deletePost,
  toggleLike,
  toggleBookmark,
} = require('../controllers/postController');
const { getCommentsForPost, createComment } = require('../controllers/commentController');
const { protect, optionalAuth } = require('../middleware/auth');
const { uploadImage } = require('../middleware/upload');

const router = express.Router();

router.get('/', optionalAuth, getPosts);
router.post('/', protect, uploadImage.single('media'), createPost);
router.get('/saved', protect, getSavedPosts);
router.get('/:id', optionalAuth, getPostById);
router.put('/:id', protect, uploadImage.single('media'), updatePost);
router.delete('/:id', protect, deletePost);
router.post('/:id/like', protect, toggleLike);
router.post('/:id/bookmark', protect, toggleBookmark);

// Nested comment routes for a post
router.get('/:postId/comments', getCommentsForPost);
router.post('/:postId/comments', protect, createComment);

module.exports = router;
