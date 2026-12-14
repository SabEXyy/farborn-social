const express = require('express');
const {
  listCommunities,
  createCommunity,
  getCommunityDetail,
  toggleJoinCommunity,
  deleteCommunity,
} = require('../controllers/communityController');
const { protect, optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', optionalAuth, listCommunities);
router.post('/', protect, createCommunity);
router.get('/:slugOrId', optionalAuth, getCommunityDetail);
router.post('/:id/join', protect, toggleJoinCommunity);
router.delete('/:id', protect, deleteCommunity);

module.exports = router;
