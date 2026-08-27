const express = require('express')
const jwt = require('jsonwebtoken')
const Bookmark = require('../models/Bookmark')
const Career = require('../models/Career')
const Activity = require('../models/Activity')

const router = express.Router()

const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    if (!token) return res.status(401).json({ message: 'No token' })
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.userId = decoded.id
    next()
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' })
  }
}

router.get('/', auth, async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ userId: req.userId })
      .populate('careerId')
      .sort({ createdAt: -1 })
    const careers = bookmarks.map(b => b.careerId).filter(Boolean)
    res.json(careers)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.post('/:careerId', auth, async (req, res) => {
  try {
    const { careerId } = req.params
    const career = await Career.findById(careerId)
    if (!career) return res.status(404).json({ message: 'Career not found' })

    const existing = await Bookmark.findOne({ userId: req.userId, careerId })
    if (existing) {
      await Bookmark.findByIdAndDelete(existing._id)
      await Activity.create({
        userId: req.userId,
        type: 'bookmark_removed',
        description: `Removed ${career.title} from bookmarks`,
        metadata: { careerId: career._id, careerTitle: career.title }
      })
      return res.json({ bookmarked: false, message: 'Bookmark removed' })
    }

    await Bookmark.create({ userId: req.userId, careerId })
    await Activity.create({
      userId: req.userId,
      type: 'bookmark_added',
      description: `Bookmarked ${career.title}`,
      metadata: { careerId: career._id, careerTitle: career.title }
    })

    res.json({ bookmarked: true, message: 'Career bookmarked' })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.get('/check/:careerId', auth, async (req, res) => {
  try {
    const bookmark = await Bookmark.findOne({
      userId: req.userId,
      careerId: req.params.careerId
    })
    res.json({ bookmarked: !!bookmark })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

module.exports = router
