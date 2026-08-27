const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const path = require('path')
const fs = require('fs')
require('dotenv').config()

const authRoutes = require('./routes/auth')
const passwordRoutes = require('./routes/password')
const profileRoutes = require('./routes/profile')
const careerRoutes = require('./routes/careers')
const quizRoutes = require('./routes/quiz')
const bookmarkRoutes = require('./routes/bookmarks')
const activityRoutes = require('./routes/activity')
const dashboardRoutes = require('./routes/dashboard')
const resourceRoutes = require('./routes/resources')
const adminRoutes = require('./routes/admin')
const feedbackRoutes = require('./routes/feedback')

const app = express()

const uploadsDir = path.join(__dirname, 'uploads')
try {
  fs.mkdirSync(uploadsDir, { recursive: true })
} catch (err) {
  console.error('Could not create uploads dir:', err.message)
}

app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(uploadsDir))

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err))

app.use('/api/auth', authRoutes)
app.use('/api/password', passwordRoutes)
app.use('/api/profile', profileRoutes)
app.use('/api/careers', careerRoutes)
app.use('/api/quiz', quizRoutes)
app.use('/api/bookmarks', bookmarkRoutes)
app.use('/api/activity', activityRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/resources', resourceRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/feedback', feedbackRoutes)

app.get('/', (req, res) => {
  res.send('CareerPath API running')
})

const PORT = process.env.PORT || 5000
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
  })
}

module.exports = app
