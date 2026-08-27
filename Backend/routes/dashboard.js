const express = require('express')
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const Career = require('../models/Career')
const Activity = require('../models/Activity')
const Quiz = require('../models/Quiz')
const Bookmark = require('../models/Bookmark')
const Resource = require('../models/Resource')
const { dimensionCategoryMap } = require('../quizData')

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

const getGreeting = () => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
}

router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password -resetOTP -resetOTPExpiry')
    if (!user) return res.status(404).json({ message: 'User not found' })

    const [recentActivity, latestQuiz, bookmarks, trendingCareers, recommendedCareers, careerCount, quizCount, bookmarkCount] = await Promise.all([
      Activity.find({ userId: req.userId }).sort({ createdAt: -1 }).limit(5),
      Quiz.findOne({ userId: req.userId }).sort({ completedAt: -1 }),
      Bookmark.find({ userId: req.userId }).populate('careerId').limit(6).sort({ createdAt: -1 }),
      Career.find({ trending: true }).limit(6),
      getRecommendedCareers(user),
      Activity.countDocuments({ userId: req.userId, type: 'career_view' }),
      Quiz.countDocuments({ userId: req.userId }),
      Bookmark.countDocuments({ userId: req.userId })
    ])

    const videoRecommendations = await getVideoRecommendations(user)

    res.json({
      greeting: getGreeting(),
      user: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        skills: user.skills,
        interests: user.interests
      },
      stats: {
        careersExplored: careerCount,
        quizzesCompleted: quizCount,
        bookmarks: bookmarkCount
      },
      recentActivity,
      latestQuiz,
      bookmarkedCareers: bookmarks.map(b => b.careerId).filter(Boolean),
      trendingCareers,
      recommendedForYou: recommendedCareers,
      videoRecommendations
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

async function getRecommendedCareers(user) {
  const userSkills = (user.skills || []).map(s => s.toLowerCase().trim())
  const userInterests = (user.interests || []).map(i => i.toLowerCase().trim())
  const allUserInput = [...userSkills, ...userInterests]

  const latestQuiz = await Quiz.findOne({ userId: user._id }).sort({ completedAt: -1 })
  const allCareers = await Career.find()

  const scored = allCareers.map(career => {
    let score = 0
    const careerSkills = career.skillsRequired.map(s => s.toLowerCase())
    const careerTitle = career.title.toLowerCase()
    const careerCategory = career.category.toLowerCase()

    allUserInput.forEach(input => {
      if (careerTitle.includes(input) || input.includes(careerTitle)) {
        score += 4
      }
    })

    userSkills.forEach(s => {
      if (careerSkills.includes(s)) {
        score += 3
      } else {
        const matched = careerSkills.some(cs => cs.includes(s) || s.includes(cs))
        if (matched) score += 1.5
      }
    })

    userInterests.forEach(i => {
      if (careerCategory.includes(i) || i.includes(careerCategory)) {
        score += 2
      }
      if (careerTitle.includes(i) || i.includes(careerTitle)) {
        score += 1
      }
      careerSkills.forEach(cs => {
        if (cs.includes(i) || i.includes(cs)) score += 0.5
      })
    })

    if (latestQuiz && latestQuiz.topDimension) {
      const mappedCategories = dimensionCategoryMap[latestQuiz.topDimension] || []
      if (mappedCategories.includes(career.category)) {
        score += 2
      }
      if (latestQuiz.dimensionScores) {
        const topDims = Object.entries(latestQuiz.dimensionScores)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
        topDims.forEach(([dim]) => {
          const cats = dimensionCategoryMap[dim] || []
          if (cats.includes(career.category)) score += 1
        })
      }
    }

    if (career.trending) score += 0.5

    return { career, score }
  })

  scored.sort((a, b) => b.score - a.score)
  const result = scored.slice(0, 6).map(s => s.career)

  if (result.length === 0 || result.every(s => s.score === 0)) {
    return await Career.find().sort({ trending: -1, avgRating: -1 }).limit(6)
  }
  return result
}

async function getVideoRecommendations(user) {
  try {
    const interests = (user.interests || []).map(i => i.toLowerCase().trim())
    const skills = (user.skills || []).map(s => s.toLowerCase().trim())
    const all = [...interests, ...skills]

    const resources = await Resource.find()

    if (resources.length === 0) return []

    if (all.length === 0) {
      return resources.sort(() => Math.random() - 0.5).slice(0, 4).map(formatResource)
    }

    const scored = resources.map(r => {
      let score = 0
      const rCategory = r.category.toLowerCase()
      const rTitle = r.title.toLowerCase()
      const rDesc = r.description.toLowerCase()
      const rTags = (r.tags || []).map(t => t.toLowerCase())

      all.forEach(input => {
        if (rCategory.includes(input) || input.includes(rCategory)) score += 4
        if (rTitle.includes(input) || input.includes(rTitle)) score += 3
        if (rDesc.includes(input)) score += 1
        rTags.forEach(tag => {
          if (tag === input || tag.includes(input) || input.includes(tag)) score += 2
        })
      })

      if (r.avgRating > 0) score += r.avgRating * 0.3

      return { resource: r, score }
    })

    scored.sort((a, b) => b.score - a.score)

    const topScored = scored.filter(s => s.score > 0).slice(0, 4)
    if (topScored.length > 0) {
      return topScored.map(s => formatResource(s.resource))
    }

    return resources.slice(0, 4).map(formatResource)
  } catch (err) {
    return []
  }
}

function formatResource(r) {
  return {
    _id: r._id,
    title: r.title,
    category: r.category,
    type: r.type,
    thumbnail: r.thumbnail,
    url: r.url,
    duration: r.duration,
    avgRating: r.avgRating,
    totalRatings: r.totalRatings
  }
}

module.exports = router
