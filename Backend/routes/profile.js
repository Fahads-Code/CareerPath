const express = require('express')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const os = require('os')
const jwt = require('jsonwebtoken')
const User = require('../models/User')

const router = express.Router()

const isServerless = process.env.VERCEL === '1'
const uploadsDir = isServerless
  ? path.join(os.tmpdir(), 'uploads')
  : path.join(__dirname, '../uploads')
try {
  fs.mkdirSync(uploadsDir, { recursive: true })
} catch (err) {
  console.error('Could not create uploads dir:', err.message)
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir)
  },
  filename: (req, file, cb) => {
    cb(null, req.userId + '-' + Date.now() + path.extname(file.originalname))
  }
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true)
    } else {
      cb(new Error('Only PDF files are allowed'))
    }
  }
})

const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    if (!token) {
      return res.status(401).json({ message: 'No token provided' })
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.userId = decoded.id
    next()
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' })
  }
}

router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password -resetOTP -resetOTPExpiry')
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    res.json(user)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.put('/', auth, async (req, res) => {
  try {
    const { education, skills, interests, workExperience } = req.body

    const user = await User.findById(req.userId)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    if (education !== undefined) user.education = education
    if (skills !== undefined) user.skills = skills
    if (interests !== undefined) user.interests = interests
    if (workExperience !== undefined) user.workExperience = workExperience

    await user.save()

    const updatedUser = await User.findById(req.userId).select('-password -resetOTP -resetOTPExpiry')
    res.json(updatedUser)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.post('/resume', auth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' })
    }

    const user = await User.findById(req.userId)
    user.resume = req.file.filename
    await user.save()

    res.json({ message: 'Resume uploaded successfully', filename: req.file.filename })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

module.exports = router
