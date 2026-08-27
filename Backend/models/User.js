const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['student', 'graduate', 'professional', 'admin'],
    default: 'student'
  },
  education: [{
    degree: { type: String, trim: true },
    institution: { type: String, trim: true },
    year: { type: String, trim: true }
  }],
  skills: [{ type: String, trim: true }],
  interests: [{ type: String, trim: true }],
  workExperience: [{
    company: { type: String, trim: true },
    role: { type: String, trim: true },
    duration: { type: String, trim: true },
    description: { type: String, trim: true }
  }],
  resume: { type: String, default: '' },
  resetOTP: { type: String, default: '' },
  resetOTPExpiry: { type: Date, default: null }
}, { timestamps: true })

module.exports = mongoose.model('User', userSchema)
