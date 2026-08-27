const mongoose = require('mongoose')

const feedbackSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['feedback', 'success_story'],
    default: 'feedback'
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['general', 'bug_report', 'feature_request', 'complaint', ''],
    default: 'general'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', ''],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['new', 'under_review', 'responded', 'resolved'],
    default: 'new'
  },
  adminReply: {
    type: String,
    default: ''
  },
  adminRepliedAt: {
    type: Date
  },
  domain: {
    type: String,
    trim: true,
    default: ''
  },
  education: {
    type: String,
    trim: true,
    default: ''
  },
  challenges: {
    type: String,
    default: ''
  },
  outcome: {
    type: String,
    default: ''
  },
  currentRole: {
    type: String,
    trim: true,
    default: ''
  },
  yearsExp: {
    type: Number,
    default: 0
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    default: 5
  },
  approved: {
    type: Boolean,
    default: false
  },
  featured: {
    type: Boolean,
    default: false
  }
}, { timestamps: true })

module.exports = mongoose.model('Feedback', feedbackSchema)
