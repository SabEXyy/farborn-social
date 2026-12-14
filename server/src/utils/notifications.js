const Notification = require('../models/Notification');

/**
 * Creates a persistent notification unless recipient and actor are the same user.
 */
async function createNotification({ recipientId, actorId, type, entityType, entityId, message }) {
  if (!recipientId || !actorId) return null;
  if (recipientId.toString() === actorId.toString()) return null;

  return Notification.create({
    recipientId,
    actorId,
    type,
    entityType,
    entityId,
    message: message.slice(0, 240),
  });
}

module.exports = { createNotification };
