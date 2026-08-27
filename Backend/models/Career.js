const mongoose = require('mongoose')

const careerSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Technology', 'Healthcare', 'Business', 'Creative', 'Education', 'Engineering', 'Science', 'Social Services']
  },
  description: {
    type: String,
    required: true
  },
  salaryRange: {
    type: String,
    required: true
  },
  demandLevel: {
    type: String,
    enum: ['High', 'Medium', 'Low'],
    default: 'Medium'
  },
  skillsRequired: [String],
  icon: {
    type: String,
    default: '&#128187;'
  },
  trending: {
    type: Boolean,
    default: false
  },
  avgRating: {
    type: Number,
    default: 4.0
  }
}, { timestamps: true })

module.exports = mongoose.model('Career', careerSchema)
