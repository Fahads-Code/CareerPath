const express = require('express')
const router = express.Router()
const { auth } = require('../middleware/auth')
const Feedback = require('../models/Feedback')

router.post('/', auth, async (req, res) => {
  try {
    const { type, title, content, rating, category, priority, domain, education, challenges, outcome, currentRole, yearsExp } = req.body
    const feedback = await Feedback.create({
      userId: req.userId,
      type: type || 'feedback',
      title,
      content,
      category: category || 'general',
      priority: priority || 'medium',
      domain: domain || '',
      education: education || '',
      challenges: challenges || '',
      outcome: outcome || '',
      currentRole: currentRole || '',
      yearsExp: yearsExp || 0,
      rating: rating || 5
    })
    res.status(201).json(feedback)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.get('/', auth, async (req, res) => {
  try {
    const feedback = await Feedback.find({ approved: true })
      .populate('userId', 'firstName lastName')
      .sort({ featured: -1, createdAt: -1 })
      .limit(20)
    res.json(feedback)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.get('/my-feedback', auth, async (req, res) => {
  try {
    const feedback = await Feedback.find({ userId: req.userId, type: 'feedback' })
      .sort({ createdAt: -1 })
    res.json(feedback)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.get('/success-stories', auth, async (req, res) => {
  try {
    const { domain, page = 1, limit = 12 } = req.query
    const filter = { type: 'success_story', approved: true }
    if (domain && domain !== 'all') filter.domain = domain
    const stories = await Feedback.find(filter)
      .populate('userId', 'firstName lastName')
      .sort({ featured: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
    const total = await Feedback.countDocuments(filter)
    const domains = await Feedback.distinct('domain', { type: 'success_story', approved: true, domain: { $ne: '' } })
    res.json({ stories, total, page: parseInt(page), pages: Math.ceil(total / limit), domains })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router
