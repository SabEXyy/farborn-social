const mongoose = require('mongoose');

const blockedWordSchema = new mongoose.Schema(
  {
    word: {
      type: String,
      required: [true, 'Blocked word is required'],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [2, 'Word must be at least 2 characters'],
      maxlength: [50, 'Word cannot exceed 50 characters'],
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('BlockedWord', blockedWordSchema);
