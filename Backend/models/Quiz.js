const mongoose = require('mongoose')

const quizSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  version: {
    type: Number,
    default: 1
  },
  answers: {
    type: [mongoose.Schema.Types.Mixed],
    default: []
  },
  dimensionScores: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  score: {
    type: Number,
    default: 0
  },
  topCategory: {
    type: String,
    default: ''
  },
  topDimension: {
    type: String,
    default: ''
  },
  recommendedCareers: [String],
  completedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true })

module.exports = mongoose.model('Quiz', quizSchema)
