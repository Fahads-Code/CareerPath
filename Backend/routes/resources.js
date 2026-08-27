const express = require('express')
const jwt = require('jsonwebtoken')
const Resource = require('../models/Resource')
const Rating = require('../models/Rating')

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

router.get('/', async (req, res) => {
  try {
    const { type, category, search } = req.query
    const filter = {}
    if (type) filter.type = type
    if (category) filter.category = category
    if (search) filter.title = { $regex: search, $options: 'i' }
    const resources = await Resource.find(filter).sort({ createdAt: -1 })
    res.json(resources)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id)
    if (!resource) return res.status(404).json({ message: 'Resource not found' })
    res.json(resource)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.get('/:id/related', async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id)
    if (!resource) return res.status(404).json({ message: 'Resource not found' })
    const related = await Resource.find({
      _id: { $ne: resource._id },
      $or: [
        { category: resource.category },
        { type: resource.type },
        { tags: { $in: resource.tags } }
      ]
    }).limit(5)
    res.json(related)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.post('/:id/rate', auth, async (req, res) => {
  try {
    const { stars, thumbsUp } = req.body
    const resourceId = req.params.id

    const resource = await Resource.findById(resourceId)
    if (!resource) return res.status(404).json({ message: 'Resource not found' })

    let rating = await Rating.findOne({ userId: req.userId, resourceId })
    const oldRating = rating ? { stars: rating.stars, thumbsUp: rating.thumbsUp } : null

    if (rating) {
      if (stars !== undefined) rating.stars = stars
      if (thumbsUp !== undefined) rating.thumbsUp = thumbsUp
      await rating.save()
    } else {
      rating = await Rating.create({
        userId: req.userId,
        resourceId,
        stars: stars || 0,
        thumbsUp: thumbsUp !== undefined ? thumbsUp : null
      })
    }

    const allRatings = await Rating.find({ resourceId })
    const ratedCount = allRatings.filter(r => r.stars > 0).length
    const avgStars = ratedCount > 0
      ? allRatings.reduce((sum, r) => sum + r.stars, 0) / ratedCount
      : 0

    const thumbsUpCount = allRatings.filter(r => r.thumbsUp === true).length
    const thumbsDownCount = allRatings.filter(r => r.thumbsUp === false).length

    resource.avgRating = Math.round(avgStars * 10) / 10
    resource.totalRatings = ratedCount
    resource.thumbsUp = thumbsUpCount
    resource.thumbsDown = thumbsDownCount
    await resource.save()

    res.json({
      rating,
      resource: {
        avgRating: resource.avgRating,
        totalRatings: resource.totalRatings,
        thumbsUp: resource.thumbsUp,
        thumbsDown: resource.thumbsDown
      }
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.get('/:id/my-rating', auth, async (req, res) => {
  try {
    const rating = await Rating.findOne({ userId: req.userId, resourceId: req.params.id })
    res.json(rating || { stars: 0, thumbsUp: null })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

module.exports = router
