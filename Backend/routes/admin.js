const express = require('express')
const router = express.Router()
const { adminAuth } = require('../middleware/auth')
const User = require('../models/User')
const Career = require('../models/Career')
const Resource = require('../models/Resource')
const Quiz = require('../models/Quiz')
const Activity = require('../models/Activity')
const Bookmark = require('../models/Bookmark')
const Feedback = require('../models/Feedback')
const Rating = require('../models/Rating')
const bcrypt = require('bcrypt')

router.use(adminAuth)

// ── Dashboard Stats ────────────────────────────

router.get('/dashboard', async (req, res) => {
  try {
    const [
      totalUsers,
      activeUsers,
      totalCareers,
      totalResources,
      totalQuizzes,
      totalBookmarks,
      recentUsers,
      recentQuizzes,
      categoryStats,
      roleStats,
      topResources,
      quizAttemptsByDay
    ] = await Promise.all([
      User.countDocuments({ role: { $ne: 'admin' } }),
      User.countDocuments({ role: { $ne: 'admin' }, updatedAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } }),
      Career.countDocuments(),
      Resource.countDocuments(),
      Quiz.countDocuments(),
      Bookmark.countDocuments(),
      User.find({ role: { $ne: 'admin' } }).select('firstName lastName email role createdAt').sort({ createdAt: -1 }).limit(5),
      Quiz.find().populate('userId', 'firstName lastName email').sort({ createdAt: -1 }).limit(5),
      Career.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      User.aggregate([
        { $match: { role: { $ne: 'admin' } } },
        { $group: { _id: '$role', count: { $sum: 1 } } }
      ]),
      Resource.find().select('title type avgRating totalRatings views').sort({ totalRatings: -1 }).limit(5),
      Quiz.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
            avgScore: { $avg: '$score' }
          }
        },
        { $sort: { _id: -1 } },
        { $limit: 14 }
      ])
    ])

    res.json({
      totalUsers,
      activeUsers,
      totalCareers,
      totalResources,
      totalQuizzes,
      totalBookmarks,
      recentUsers,
      recentQuizzes,
      categoryStats,
      roleStats,
      topResources,
      quizAttemptsByDay
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// ── Users CRUD ─────────────────────────────────

router.get('/users', async (req, res) => {
  try {
    const { search, role, page = 1, limit = 20 } = req.query
    const filter = { role: { $ne: 'admin' } }
    if (role && role !== 'all') filter.role = role
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ]
    }
    const users = await User.find(filter)
      .select('-password -resetOTP -resetOTPExpiry')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
    const total = await User.countDocuments(filter)
    res.json({ users, total, page: parseInt(page), pages: Math.ceil(total / limit) })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -resetOTP -resetOTPExpiry')
    if (!user) return res.status(404).json({ message: 'User not found' })
    const quizCount = await Quiz.countDocuments({ userId: user._id })
    const bookmarkCount = await Bookmark.countDocuments({ userId: user._id })
    res.json({ ...user.toObject(), quizCount, bookmarkCount })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.put('/users/:id', async (req, res) => {
  try {
    const { firstName, lastName, email, role } = req.body
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { firstName, lastName, email, role },
      { new: true, runValidators: true }
    ).select('-password -resetOTP -resetOTPExpiry')
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json(user)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    await Promise.all([
      Quiz.deleteMany({ userId: req.params.id }),
      Bookmark.deleteMany({ userId: req.params.id }),
      Activity.deleteMany({ userId: req.params.id }),
      Rating.deleteMany({ userId: req.params.id }),
      Feedback.deleteMany({ userId: req.params.id })
    ])
    res.json({ message: 'User deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// ── Careers CRUD ───────────────────────────────

router.get('/careers', async (req, res) => {
  try {
    const { search, category, page = 1, limit = 20 } = req.query
    const filter = {}
    if (category && category !== 'all') filter.category = category
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ]
    }
    const careers = await Career.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
    const total = await Career.countDocuments(filter)
    res.json({ careers, total, page: parseInt(page), pages: Math.ceil(total / limit) })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.get('/careers/:id', async (req, res) => {
  try {
    const career = await Career.findById(req.params.id)
    if (!career) return res.status(404).json({ message: 'Career not found' })
    res.json(career)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.post('/careers', async (req, res) => {
  try {
    const career = await Career.create(req.body)
    res.status(201).json(career)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.put('/careers/:id', async (req, res) => {
  try {
    const career = await Career.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!career) return res.status(404).json({ message: 'Career not found' })
    res.json(career)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.delete('/careers/:id', async (req, res) => {
  try {
    const career = await Career.findByIdAndDelete(req.params.id)
    if (!career) return res.status(404).json({ message: 'Career not found' })
    await Bookmark.deleteMany({ careerId: req.params.id })
    res.json({ message: 'Career deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// ── Resources CRUD ─────────────────────────────

router.get('/resources', async (req, res) => {
  try {
    const { search, type, category, page = 1, limit = 20 } = req.query
    const filter = {}
    if (type && type !== 'all') filter.type = type
    if (category && category !== 'all') filter.category = category
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ]
    }
    const resources = await Resource.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
    const total = await Resource.countDocuments(filter)
    res.json({ resources, total, page: parseInt(page), pages: Math.ceil(total / limit) })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.get('/resources/:id', async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id)
    if (!resource) return res.status(404).json({ message: 'Resource not found' })
    res.json(resource)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.post('/resources', async (req, res) => {
  try {
    const resource = await Resource.create(req.body)
    res.status(201).json(resource)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.put('/resources/:id', async (req, res) => {
  try {
    const resource = await Resource.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!resource) return res.status(404).json({ message: 'Resource not found' })
    res.json(resource)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.delete('/resources/:id', async (req, res) => {
  try {
    const resource = await Resource.findByIdAndDelete(req.params.id)
    if (!resource) return res.status(404).json({ message: 'Resource not found' })
    await Rating.deleteMany({ resourceId: req.params.id })
    res.json({ message: 'Resource deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// ── Quiz Management ────────────────────────────

router.get('/quiz/attempts', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query
    const attempts = await Quiz.find()
      .populate('userId', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
    const total = await Quiz.countDocuments()
    res.json({ attempts, total, page: parseInt(page), pages: Math.ceil(total / limit) })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.get('/quiz/stats', async (req, res) => {
  try {
    const [
      totalAttempts,
      avgScore,
      dimensionAverages,
      topCategories,
      scoreDistribution
    ] = await Promise.all([
      Quiz.countDocuments(),
      Quiz.aggregate([{ $group: { _id: null, avg: { $avg: '$score' } } }]),
      Quiz.aggregate([
        { $unwind: '$dimensionScores' },
        {
          $group: {
            _id: { $ifNull: [{ $arrayElemAt: [{ $objectToArray: '$dimensionScores' }, 0] }, null] },
            avg: { $avg: { $ifNull: [{ $arrayElemAt: [{ $arrayElemAt: ['$dimensionScores.k', 0] }, 0] }, 0] } }
          }
        }
      ]),
      Quiz.aggregate([
        { $group: { _id: '$topCategory', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]),
      Quiz.aggregate([
        {
          $bucket: {
            groupBy: '$score',
            boundaries: [0, 20, 40, 60, 80, 101],
            default: 'Other',
            output: { count: { $sum: 1 }, avgScore: { $avg: '$score' } }
          }
        }
      ])
    ])

    res.json({
      totalAttempts,
      avgScore: avgScore[0]?.avg || 0,
      topCategories,
      scoreDistribution
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.delete('/quiz/:id', async (req, res) => {
  try {
    const quiz = await Quiz.findByIdAndDelete(req.params.id)
    if (!quiz) return res.status(404).json({ message: 'Quiz attempt not found' })
    res.json({ message: 'Quiz attempt deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// ── Feedback / Success Stories ─────────────────

router.get('/feedback', async (req, res) => {
  try {
    const { type, approved, status, category, priority, page = 1, limit = 20 } = req.query
    const filter = {}
    if (type && type !== 'all') filter.type = type
    if (approved !== undefined) filter.approved = approved === 'true'
    if (status && status !== 'all') filter.status = status
    if (category && category !== 'all') filter.category = category
    if (priority && priority !== 'all') filter.priority = priority
    const feedback = await Feedback.find(filter)
      .populate('userId', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
    const total = await Feedback.countDocuments(filter)
    res.json({ feedback, total, page: parseInt(page), pages: Math.ceil(total / limit) })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.put('/feedback/:id/approve', async (req, res) => {
  try {
    const fb = await Feedback.findByIdAndUpdate(req.params.id, { approved: true }, { new: true })
    if (!fb) return res.status(404).json({ message: 'Feedback not found' })
    res.json(fb)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.put('/feedback/:id/reject', async (req, res) => {
  try {
    const fb = await Feedback.findByIdAndUpdate(req.params.id, { approved: false }, { new: true })
    if (!fb) return res.status(404).json({ message: 'Feedback not found' })
    res.json(fb)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.put('/feedback/:id/feature', async (req, res) => {
  try {
    const fb = await Feedback.findById(req.params.id)
    if (!fb) return res.status(404).json({ message: 'Feedback not found' })
    fb.featured = !fb.featured
    await fb.save()
    res.json(fb)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.put('/feedback/:id/status', async (req, res) => {
  try {
    const { status } = req.body
    if (!['new', 'under_review', 'responded', 'resolved'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' })
    }
    const fb = await Feedback.findByIdAndUpdate(req.params.id, { status }, { new: true })
    if (!fb) return res.status(404).json({ message: 'Feedback not found' })
    res.json(fb)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.put('/feedback/:id/category', async (req, res) => {
  try {
    const { category } = req.body
    const fb = await Feedback.findByIdAndUpdate(req.params.id, { category }, { new: true })
    if (!fb) return res.status(404).json({ message: 'Feedback not found' })
    res.json(fb)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.put('/feedback/:id/priority', async (req, res) => {
  try {
    const { priority } = req.body
    const fb = await Feedback.findByIdAndUpdate(req.params.id, { priority }, { new: true })
    if (!fb) return res.status(404).json({ message: 'Feedback not found' })
    res.json(fb)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.put('/feedback/:id/reply', async (req, res) => {
  try {
    const { reply } = req.body
    if (!reply || !reply.trim()) return res.status(400).json({ message: 'Reply is required' })
    const fb = await Feedback.findByIdAndUpdate(req.params.id, {
      adminReply: reply,
      adminRepliedAt: new Date(),
      status: 'responded'
    }, { new: true })
    if (!fb) return res.status(404).json({ message: 'Feedback not found' })
    res.json(fb)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.delete('/feedback/:id', async (req, res) => {
  try {
    const fb = await Feedback.findByIdAndDelete(req.params.id)
    if (!fb) return res.status(404).json({ message: 'Feedback not found' })
    res.json({ message: 'Feedback deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router
