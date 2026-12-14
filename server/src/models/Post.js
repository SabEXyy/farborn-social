const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    communityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Community',
      default: null,
      index: true,
    },
    title: {
      type: String,
      trim: true,
      maxlength: [140, 'Headline cannot exceed 140 characters'],
      default: '',
    },
    text: {
      type: String,
      trim: true,
      maxlength: [2500, 'Post text cannot exceed 2500 characters'],
      default: '',
    },
    mediaUrl: {
      type: String,
      trim: true,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 8,
        message: 'Maximum 8 tags allowed per post',
      },
    },
    visibility: {
      type: String,
      enum: ['public', 'community', 'followers'],
      default: 'public',
    },
    likesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    commentsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    bookmarksCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isRemoved: {
      type: Boolean,
      default: false,
      index: true,
    },
    removedReason: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

postSchema.index({ title: 'text', text: 'text', tags: 'text' });
postSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Post', postSchema);
