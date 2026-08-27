const mongoose = require('mongoose')

const resourceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['video', 'podcast', 'explainer'],
    required: true
  },
  category: {
    type: String,
    enum: ['Technology', 'Healthcare', 'Business', 'Creative', 'Education', 'Engineering', 'Science', 'Social Services', 'General'],
    default: 'General'
  },
  description: {
    type: String,
    required: true
  },
  url: {
    type: String,
    required: true
  },
  thumbnail: {
    type: String,
    default: ''
  },
  duration: {
    type: String,
    default: ''
  },
  transcript: {
    type: String,
    default: ''
  },
  tags: [String],
  avgRating: {
    type: Number,
    default: 0
  },
  totalRatings: {
    type: Number,
    default: 0
  },
  thumbsUp: {
    type: Number,
    default: 0
  },
  thumbsDown: {
    type: Number,
    default: 0
  }
}, { timestamps: true })

module.exports = mongoose.model('Resource', resourceSchema)
