const mongoose = require('mongoose');

const communitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Community name is required'],
      trim: true,
      minlength: [3, 'Community name must be at least 3 characters'],
      maxlength: [60, 'Community name cannot exceed 60 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    topic: {
      type: String,
      required: [true, 'Topic is required'],
      trim: true,
      maxlength: [40, 'Topic cannot exceed 40 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [600, 'Description cannot exceed 600 characters'],
    },
    rules: {
      type: [String],
      default: [
        'Respect fellow community members and keep feedback constructive.',
        'Stay on-topic within this channel signal.',
        'Zero spam, harassment, or malicious links.',
      ],
    },
    accentColor: {
      type: String,
      enum: ['#2C3E2D', '#F5005C', '#000000', '#00FF85'],
      default: '#2C3E2D',
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    membersCount: {
      type: Number,
      default: 1,
      min: 0,
    },
    postsCount: {
      type: Number,
      default: 0,
      min: 0,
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

communitySchema.index({ name: 'text', topic: 'text', description: 'text' });

module.exports = mongoose.model('Community', communitySchema);
