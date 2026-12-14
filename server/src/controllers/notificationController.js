const Notification = require('../models/Notification');

/**
 * GET /api/notifications
 */
async function getNotifications(req, res, next) {
  try {
    const notifications = await Notification.find({ recipientId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('actorId', 'name username avatarUrl')
      .lean();

    const unreadCount = await Notification.countDocuments({
      recipientId: req.user._id,
      readAt: null,
    });

    res.json({ notifications, unreadCount });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/notifications/:id/read
 * Toggles or sets read state.
 */
async function toggleNotificationRead(req, res, next) {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      recipientId: req.user._id,
    });

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found.' });
    }

    const markUnread = req.body && req.body.read === false;
    notification.readAt = markUnread ? null : new Date();
    await notification.save();

    const unreadCount = await Notification.countDocuments({
      recipientId: req.user._id,
      readAt: null,
    });

    res.json({ notification, unreadCount });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/notifications/read-all
 */
async function markAllRead(req, res, next) {
  try {
    await Notification.updateMany(
      { recipientId: req.user._id, readAt: null },
      { $set: { readAt: new Date() } }
    );

    res.json({ message: 'All notifications marked as read.', unreadCount: 0 });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getNotifications,
  toggleNotificationRead,
  markAllRead,
};
