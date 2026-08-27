const mongoose = require('mongoose')

const activitySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['career_view', 'quiz_taken', 'resource_viewed', 'bookmark_added', 'bookmark_removed', 'profile_updated']
  },
  description: {
    type: String,
    required: true
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, { timestamps: true })

activitySchema.index({ userId: 1, createdAt: -1 })

module.exports = mongoose.model('Activity', activitySchema)
