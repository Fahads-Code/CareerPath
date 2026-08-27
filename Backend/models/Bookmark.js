const mongoose = require('mongoose')

const bookmarkSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  careerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Career',
    required: true
  }
}, { timestamps: true })

bookmarkSchema.index({ userId: 1, careerId: 1 }, { unique: true })

module.exports = mongoose.model('Bookmark', bookmarkSchema)
