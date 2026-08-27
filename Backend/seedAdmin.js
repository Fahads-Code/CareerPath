const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
require('dotenv').config()
const User = require('./models/User')

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('Connected to MongoDB')

    const existing = await User.findOne({ email: 'admin@careerpath.com' })
    if (existing) {
      console.log('Admin user already exists: admin@careerpath.com')
      process.exit(0)
    }

    const hashedPassword = await bcrypt.hash('admin123', 10)
    const admin = await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@careerpath.com',
      password: hashedPassword,
      role: 'admin'
    })

    console.log('Admin user created:')
    console.log('  Email: admin@careerpath.com')
    console.log('  Password: admin123')
    console.log('  Role: admin')
    process.exit(0)
  } catch (error) {
    console.error('Error seeding admin:', error.message)
    process.exit(1)
  }
}

seedAdmin()
