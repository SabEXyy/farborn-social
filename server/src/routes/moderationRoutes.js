const express = require('express');
const {
  createReport,
  getAdminOverview,
  reviewReport,
  toggleUserSuspension,
  addBlockedWord,
  removeBlockedWord,
} = require('../controllers/moderationController');
const { deleteComment } = require('../controllers/commentController');
const { protect, requireRole } = require('../middleware/auth');

const reportRouter = express.Router();
reportRouter.post('/', protect, createReport);

const adminRouter = express.Router();
adminRouter.use(protect, requireRole('admin'));
adminRouter.get('/overview', getAdminOverview);
adminRouter.patch('/reports/:id', reviewReport);
adminRouter.patch('/users/:id/suspend', toggleUserSuspension);
adminRouter.post('/blocked-words', addBlockedWord);
adminRouter.delete('/blocked-words/:id', removeBlockedWord);

const commentRouter = express.Router();
commentRouter.delete('/:id', protect, deleteComment);

module.exports = { reportRouter, adminRouter, commentRouter };
