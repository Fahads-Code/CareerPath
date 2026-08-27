const express = require('express')
const jwt = require('jsonwebtoken')
const Quiz = require('../models/Quiz')
const Career = require('../models/Career')
const Activity = require('../models/Activity')
const { quizQuestions, dimensionCategoryMap } = require('../quizData')

const router = express.Router()

const GEMINI_API_KEY = process.env.GEMINI_API_KEY
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent'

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

const dimensionLabels = {
  technical: 'Technical', creative: 'Creative', social: 'Social',
  business: 'Business', research: 'Research', practical: 'Practical'
}

async function generateAIPhase2(phase1Answers, detectedDimensions) {
  const answerSummary = phase1Answers.map((a, i) => {
    const q = quizQuestions.phase1[i]
    return `Q: ${q.question}\nA: ${a.selectedOption}`
  }).join('\n\n')

  const dimSummary = detectedDimensions.map(d => `${dimensionLabels[d]} (${d})`).join(', ')

  const prompt = `You are an intelligent career counselor AI. Based on a student's initial quiz responses, generate 8 personalized follow-up questions to better understand their career interests.

STUDENT'S PHASE 1 ANSWERS:
${answerSummary}

DETECTED TOP DIMENSIONS: ${dimSummary}

Generate exactly 8 questions. Mix of these types:
- 3 "slider" type (rate 1-10 scale)
- 3 "likert" type (5 options from Strongly Disagree to Strongly Agree)
- 2 "mcq" type (4 options each)

IMPORTANT RULES:
1. Questions must be SPECIFIC to this student's detected dimensions, not generic
2. Each question must test a different aspect of their personality/interests
3. Questions should get progressively more specific and insightful
4. MCQ options should be nuanced, not obvious right/wrong answers
5. Questions should feel like a real career counselor is asking

Return ONLY a valid JSON array, no markdown, no explanation. Each question object must have exactly this format:

For slider type:
{"id": <unique_number_101-199>, "type": "slider", "question": "<question_text>", "min": 1, "max": 10, "leftLabel": "<label_for_1>", "rightLabel": "<label_for_10>", "dimensions": {"<dimension_name>": <weight_float>}}

For likert type:
{"id": <unique_number_201-299>, "type": "likert", "question": "<statement>", "options": ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"], "dimensions": {"<dimension_name>": <weight_float>}}

For mcq type:
{"id": <unique_number_301-399>, "type": "mcq", "question": "<question_text>", "options": [{"text": "<option1>", "dimensions": {"<dim>": <weight>}}, {"text": "<option2>", "dimensions": {"<dim>": <weight>}}, {"text": "<option3>", "dimensions": {"<dim>": <weight>}}, {"text": "<option4>", "dimensions": {"<dim>": <weight>}}]}

Dimension names must be one of: technical, creative, social, business, research, practical
Weights should be between 0.5 and 2.0

Return ONLY the JSON array.`

  try {
    const response = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': GEMINI_API_KEY
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 4096
        }
      })
    })

    if (!response.ok) {
      const errBody = await response.text()
      console.error('Gemini API error:', response.status, errBody)
      return null
    }

    const data = await response.json()
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text
    if (!text) return null

    let cleaned = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim()

    const start = cleaned.indexOf('[')
    const end = cleaned.lastIndexOf(']')
    if (start === -1 || end === -1) return null

    let jsonStr = cleaned.substring(start, end + 1)

    jsonStr = jsonStr.replace(/,\s*([\]}])/g, '$1')

    const questions = JSON.parse(jsonStr)

    if (!Array.isArray(questions) || questions.length === 0) return null

    return questions.slice(0, 8)
  } catch (error) {
    console.error('AI generation failed:', error.message)
    return null
  }
}

function getFallbackPhase2(detectedDimensions) {
  const phase2Questions = []
  detectedDimensions.forEach(dim => {
    const pool = quizQuestions.phase2Pool[dim] || []
    phase2Questions.push(...pool)
  })
  return phase2Questions.sort(() => Math.random() - 0.5).slice(0, 8)
}

router.get('/questions', auth, (req, res) => {
  const questions = quizQuestions.phase1.map(q => ({
    id: q.id,
    type: q.type,
    question: q.question,
    options: q.options.map(o => ({ text: o.text }))
  }))
  res.json({ phase: 1, questions })
})

router.post('/phase1', auth, async (req, res) => {
  try {
    const { answers } = req.body
    if (!answers || answers.length === 0) {
      return res.status(400).json({ message: 'No answers provided' })
    }

    const dimensionScores = { technical: 0, creative: 0, social: 0, business: 0, research: 0, practical: 0 }

    answers.forEach(a => {
      const question = quizQuestions.phase1.find(q => q.id === a.questionId)
      if (!question) return
      const opt = question.options.find(o => o.text === a.selectedOption)
      if (!opt) return
      Object.entries(opt.dimensions).forEach(([dim, weight]) => {
        dimensionScores[dim] = (dimensionScores[dim] || 0) + weight
      })
    })

    const sorted = Object.entries(dimensionScores).sort((a, b) => b[1] - a[1])
    const topDimensions = sorted.slice(0, 3).map(([dim]) => dim)

    let phase2Questions = null
    let aiGenerated = false

    if (GEMINI_API_KEY && GEMINI_API_KEY !== 'your_gemini_api_key_here') {
      phase2Questions = await generateAIPhase2(answers, topDimensions)
      if (phase2Questions) aiGenerated = true
    }

    if (!phase2Questions) {
      phase2Questions = getFallbackPhase2(topDimensions)
    }

    const responseQuestions = phase2Questions.map(q => {
      const base = { id: q.id, type: q.type, question: q.question }
      if (q.dimensions) base.dimensions = q.dimensions
      if (q.type === 'slider') {
        base.min = q.min
        base.max = q.max
        base.leftLabel = q.leftLabel
        base.rightLabel = q.rightLabel
      } else if (q.type === 'likert') {
        base.options = q.options
      } else if (q.type === 'mcq') {
        base.options = q.options.map(o => typeof o === 'string' ? { text: o } : o)
      }
      return base
    })

    res.json({
      phase: 2,
      detectedDimensions: topDimensions,
      aiGenerated,
      questions: responseQuestions
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.post('/submit', auth, async (req, res) => {
  try {
    const { phase1Answers, phase2Answers, detectedDimensions } = req.body

    if ((!phase1Answers || phase1Answers.length === 0) && (!phase2Answers || phase2Answers.length === 0)) {
      return res.status(400).json({ message: 'No answers provided' })
    }

    const dimensionScores = { technical: 0, creative: 0, social: 0, business: 0, research: 0, practical: 0 }
    const allProcessedAnswers = []

    if (phase1Answers) {
      phase1Answers.forEach(a => {
        const question = quizQuestions.phase1.find(q => q.id === a.questionId)
        if (!question) return
        const opt = question.options.find(o => o.text === a.selectedOption)
        if (!opt) return
        Object.entries(opt.dimensions).forEach(([dim, weight]) => {
          dimensionScores[dim] = (dimensionScores[dim] || 0) + weight
        })
        allProcessedAnswers.push({
          questionId: question.id, type: 'mcq',
          question: question.question, selectedOption: a.selectedOption,
          dimensions: opt.dimensions
        })
      })
    }

    if (phase2Answers) {
      phase2Answers.forEach(a => {
        let question = null
        let dims = {}

        for (const dim of Object.keys(quizQuestions.phase2Pool)) {
          const found = quizQuestions.phase2Pool[dim].find(q => q.id === a.questionId)
          if (found) { question = found; dims = found.dimensions || {}; break }
        }

        if (question && question.type === 'slider') {
          const value = Math.max(question.min, Math.min(question.max, Number(a.value) || question.min))
          const normalized = (value - question.min) / (question.max - question.min)
          Object.entries(dims).forEach(([dim, weight]) => {
            dimensionScores[dim] = (dimensionScores[dim] || 0) + (normalized * weight * 2)
          })
          allProcessedAnswers.push({
            questionId: question.id, type: 'slider',
            question: question.question, value, dimensions: dims
          })
        } else if (question && question.type === 'likert') {
          const value = Math.max(1, Math.min(5, Number(a.value) || 1))
          const normalized = (value - 1) / 4
          Object.entries(dims).forEach(([dim, weight]) => {
            dimensionScores[dim] = (dimensionScores[dim] || 0) + (normalized * weight * 2)
          })
          allProcessedAnswers.push({
            questionId: question.id, type: 'likert',
            question: question.question, value, dimensions: dims
          })
        } else {
          if (a.dimensions) {
            if (a.type === 'slider' && a.value != null) {
              const normalized = Math.max(0, Math.min(1, (Number(a.value) - 1) / 9))
              Object.entries(a.dimensions).forEach(([dim, weight]) => {
                dimensionScores[dim] = (dimensionScores[dim] || 0) + (normalized * (weight || 1) * 2)
              })
            } else if (a.type === 'likert' && a.value != null) {
              const normalized = Math.max(0, Math.min(1, (Number(a.value) - 1) / 4))
              Object.entries(a.dimensions).forEach(([dim, weight]) => {
                dimensionScores[dim] = (dimensionScores[dim] || 0) + (normalized * (weight || 1) * 2)
              })
            } else {
              Object.entries(a.dimensions).forEach(([dim, weight]) => {
                dimensionScores[dim] = (dimensionScores[dim] || 0) + (weight || 1)
              })
            }
          }
          allProcessedAnswers.push({
            questionId: a.questionId, type: a.type || 'unknown',
            question: a.question || '', value: a.value || null,
            selectedOption: a.selectedOption || null,
            dimensions: a.dimensions || {}
          })
        }
      })
    }

    const maxDimScore = Math.max(...Object.values(dimensionScores), 0.1)
    const normalizedScores = {}
    Object.entries(dimensionScores).forEach(([dim, score]) => {
      normalizedScores[dim] = Math.round((score / maxDimScore) * 100)
    })

    const sortedDimensions = Object.entries(dimensionScores).sort((a, b) => b[1] - a[1])
    const topDimension = sortedDimensions[0] ? sortedDimensions[0][0] : 'technical'
    const top3 = sortedDimensions.slice(0, 3).map(([dim]) => dim)

    const allMatchedCats = new Set()
    top3.forEach(dim => {
      const cats = dimensionCategoryMap[dim] || []
      cats.forEach(c => allMatchedCats.add(c))
    })

    const matchingCareers = await Career.find({ category: { $in: [...allMatchedCats] } })
      .sort({ avgRating: -1 }).limit(8)

    const recommendedCareers = matchingCareers.map(c => {
      const matchedDims = []
      top3.forEach(dim => {
        const cats = dimensionCategoryMap[dim] || []
        if (cats.includes(c.category)) matchedDims.push(dim)
      })
      return {
        title: c.title,
        category: c.category,
        reasoning: matchedDims.length > 0
          ? `Strong ${matchedDims.map(d => dimensionLabels[d]).join(' and ')} profile aligns with ${c.category} careers`
          : `Your diverse profile makes ${c.category} a versatile option`,
        skillsRequired: c.skillsRequired || [],
        salaryRange: c.salaryRange,
        demandLevel: c.demandLevel
      }
    })

    const totalAnswers = allProcessedAnswers.length
    const score = Math.round((maxDimScore / (totalAnswers * 2 || 1)) * 100)

    const quiz = new Quiz({
      userId: req.userId, version: 2,
      answers: allProcessedAnswers, dimensionScores: normalizedScores,
      score, topCategory: dimensionCategoryMap[topDimension]?.[0] || 'Technology',
      topDimension, recommendedCareers: recommendedCareers.map(c => c.title)
    })
    await quiz.save()

    await Activity.create({
      userId: req.userId, type: 'quiz_taken',
      description: `Completed Interest Quiz - Top match: ${dimensionCategoryMap[topDimension]?.[0] || 'Technology'}`,
      metadata: { quizId: quiz._id, score, topDimension }
    })

    const labels = top3.map(d => dimensionLabels[d] || d)
    let profileSummary = ''
    if (labels.length >= 3) {
      profileSummary = `You have a strong ${labels[0]} profile with notable ${labels[1]} and ${labels[2]} inclinations. This combination opens doors to careers that blend analytical thinking with your other strengths.`
    } else if (labels.length === 2) {
      profileSummary = `Your profile is driven by ${labels[0]} and ${labels[1]} strengths. Careers that combine both areas will give you the most satisfaction.`
    } else {
      profileSummary = `Your strongest dimension is ${labels[0] || 'Technical'}. Focus on careers that let you leverage this core strength.`
    }

    res.json({
      score, topCategory: dimensionCategoryMap[topDimension]?.[0] || 'Technology',
      topDimension, dimensionScores: normalizedScores, profileSummary,
      recommendedCareers,
      dimensionBreakdown: sortedDimensions.map(([dim]) => ({
        dimension: dim, score: normalizedScores[dim]
      }))
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.get('/history', auth, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ userId: req.userId })
      .sort({ completedAt: -1 }).limit(20)
    res.json(quizzes)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.get('/analytics', auth, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ userId: req.userId }).sort({ completedAt: -1 })
    if (quizzes.length === 0) {
      return res.json({
        totalAttempts: 0, avgScore: 0, trend: [],
        avgDimensions: {}, topDimension: null, improvement: null
      })
    }
    const totalAttempts = quizzes.length
    const avgScore = Math.round(quizzes.reduce((s, q) => s + q.score, 0) / totalAttempts)
    const trend = quizzes.slice(0, 10).reverse().map(q => ({
      date: q.completedAt, score: q.score,
      topCategory: q.topCategory, topDimension: q.topDimension
    }))
    const avgDimensions = {}
    const dims = ['technical', 'creative', 'social', 'business', 'research', 'practical']
    dims.forEach(dim => {
      const vals = quizzes.filter(q => q.dimensionScores && q.dimensionScores.get(dim)).map(q => q.dimensionScores.get(dim))
      avgDimensions[dim] = vals.length > 0 ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0
    })
    const sortedDims = Object.entries(avgDimensions).sort((a, b) => b[1] - a[1])
    const topDimension = sortedDims[0] ? sortedDims[0][0] : null
    let improvement = null
    if (quizzes.length >= 2) {
      improvement = quizzes[0].score - quizzes[1].score
    }
    res.json({ totalAttempts, avgScore, trend, avgDimensions, topDimension, improvement })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

module.exports = router