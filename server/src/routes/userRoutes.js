const express = require('express');
const {
  searchUsers,
  getUserProfile,
  updateProfile,
  toggleFollow,
  getFollowers,
  getFollowing,
} = require('../controllers/userController');
const { protect, optionalAuth } = require('../middleware/auth');
const { uploadImage } = require('../middleware/upload');

const router = express.Router();

router.get('/search', optionalAuth, searchUsers);
router.patch('/me', protect, uploadImage.single('avatar'), updateProfile);
router.get('/:usernameOrId', optionalAuth, getUserProfile);
router.post('/:id/follow', protect, toggleFollow);
router.get('/:id/followers', getFollowers);
router.get('/:id/following', getFollowing);

module.exports = router;
