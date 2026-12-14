const express = require('express');
const {
  getNotifications,
  toggleNotificationRead,
  markAllRead,
} = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/', getNotifications);
router.patch('/read-all', markAllRead);
router.patch('/:id/read', toggleNotificationRead);

module.exports = router;
