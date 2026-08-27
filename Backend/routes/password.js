const express = require('express')
const bcrypt = require('bcrypt')
const nodemailer = require('nodemailer')
const User = require('../models/User')

const router = express.Router()

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
})

router.post('/forgot', async (req, res) => {
  try {
    const { email } = req.body

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(404).json({ message: 'No account found with this email' })
    }

    const otp = generateOTP()
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000)

    user.resetOTP = otp
    user.resetOTPExpiry = otpExpiry
    await user.save()

    try {
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'CareerPath - Password Reset OTP',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 400px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #6C63FF;">Password Reset</h2>
            <p>Your OTP for password reset is:</p>
            <div style="background: #f4f4f4; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0;">
              <span style="font-size: 28px; font-weight: bold; color: #6C63FF; letter-spacing: 8px;">${otp}</span>
            </div>
            <p style="color: #666; font-size: 14px;">This OTP will expire in 10 minutes.</p>
            <p style="color: #666; font-size: 14px;">If you didn't request this, please ignore this email.</p>
          </div>
        `
      })
      res.json({ message: 'OTP sent to your email' })
    } catch (emailError) {
      console.log('Email failed, OTP for testing:', otp)
      res.json({ message: 'OTP generated. (Email service not configured - check server console)', otp: otp })
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(404).json({ message: 'No account found with this email' })
    }

    if (!user.resetOTP || !user.resetOTPExpiry) {
      return res.status(400).json({ message: 'No OTP request found. Please request a new one.' })
    }

    if (new Date() > user.resetOTPExpiry) {
      return res.status(400).json({ message: 'OTP has expired. Please request a new one.' })
    }

    if (user.resetOTP !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' })
    }

    res.json({ message: 'OTP verified successfully' })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.post('/reset', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(404).json({ message: 'No account found with this email' })
    }

    if (!user.resetOTP || !user.resetOTPExpiry) {
      return res.status(400).json({ message: 'No OTP request found. Please request a new one.' })
    }

    if (new Date() > user.resetOTPExpiry) {
      return res.status(400).json({ message: 'OTP has expired. Please request a new one.' })
    }

    if (user.resetOTP !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' })
    }

    const salt = await bcrypt.genSalt(10)
    user.password = await bcrypt.hash(newPassword, salt)
    user.resetOTP = ''
    user.resetOTPExpiry = null
    await user.save()

    res.json({ message: 'Password reset successful. You can now login.' })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

module.exports = router
