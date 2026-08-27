const mongoose = require('mongoose')

const ratingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  resourceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resource',
    required: true
  },
  stars: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  thumbsUp: {
    type: Boolean,
    default: null
  }
}, { timestamps: true })

ratingSchema.index({ userId: 1, resourceId: 1 }, { unique: true })

module.exports = mongoose.model('Rating', ratingSchema)
