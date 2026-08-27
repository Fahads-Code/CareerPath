const express = require('express')
const jwt = require('jsonwebtoken')
const Career = require('../models/Career')
const Activity = require('../models/Activity')
const User = require('../models/User')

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
    const { category, search } = req.query
    const filter = {}
    if (category) filter.category = category
    if (search) filter.title = { $regex: search, $options: 'i' }
    const careers = await Career.find(filter).sort({ trending: -1, avgRating: -1 })
    res.json(careers)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.get('/trending', async (req, res) => {
  try {
    const careers = await Career.find({ trending: true }).limit(6)
    res.json(careers)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.get('/recommended', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
    if (!user) return res.status(404).json({ message: 'User not found' })

    const userSkills = (user.skills || []).map(s => s.toLowerCase())
    const userInterests = (user.interests || []).map(i => i.toLowerCase())

    let careers = await Career.find()

    const scored = careers.map(career => {
      let score = 0
      const careerSkills = career.skillsRequired.map(s => s.toLowerCase())
      userSkills.forEach(s => {
        if (careerSkills.includes(s)) score += 3
      })
      userInterests.forEach(i => {
        if (career.category.toLowerCase().includes(i)) score += 2
        if (career.title.toLowerCase().includes(i)) score += 1
      })
      return { career, score }
    })

    scored.sort((a, b) => b.score - a.score)
    const recommended = scored.slice(0, 6).map(s => s.career)

    if (recommended.length === 0) {
      recommended.push(...await Career.find().sort({ avgRating: -1 }).limit(6))
    }

    res.json(recommended)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const career = await Career.findById(req.params.id)
    if (!career) return res.status(404).json({ message: 'Career not found' })
    res.json(career)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.post('/:id/view', auth, async (req, res) => {
  try {
    const career = await Career.findById(req.params.id)
    if (!career) return res.status(404).json({ message: 'Career not found' })

    await Activity.create({
      userId: req.userId,
      type: 'career_view',
      description: `You explored ${career.title}`,
      metadata: { careerId: career._id, careerTitle: career.title }
    })

    res.json({ message: 'Activity logged' })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

module.exports = router
