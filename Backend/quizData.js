const quizQuestions = {
  phase1: [
    {
      id: 1,
      type: 'mcq',
      question: 'What kind of problems energize you the most?',
      options: [
        { text: 'Technical puzzles - debugging, building systems, optimization', dimensions: { technical: 2, practical: 1 } },
        { text: 'Human challenges - helping people, teaching, resolving conflicts', dimensions: { social: 2, business: 0.5 } },
        { text: 'Creative problems - design, storytelling, visual communication', dimensions: { creative: 2 } },
        { text: 'Analytical problems - research, data, uncovering patterns', dimensions: { research: 2, technical: 0.5 } }
      ]
    },
    {
      id: 2,
      type: 'mcq',
      question: 'When you learn something new, you prefer to...',
      options: [
        { text: 'Build a project or prototype to understand it hands-on', dimensions: { practical: 2, technical: 1 } },
        { text: 'Read deeply, watch lectures, and understand the theory', dimensions: { research: 2 } },
        { text: 'Discuss it with others and teach it to someone', dimensions: { social: 2 } },
        { text: 'Apply it to a business idea or real-world scenario', dimensions: { business: 2 } }
      ]
    },
    {
      id: 3,
      type: 'mcq',
      question: 'Your ideal work environment is one where...',
      options: [
        { text: 'You have autonomy and can work deeply on complex problems', dimensions: { technical: 2, research: 1 } },
        { text: 'You collaborate with diverse teams on meaningful projects', dimensions: { social: 1, business: 1 } },
        { text: 'You have creative freedom to experiment and iterate', dimensions: { creative: 2 } },
        { text: 'There is structure, clear goals, and measurable outcomes', dimensions: { business: 1, practical: 1 } }
      ]
    },
    {
      id: 4,
      type: 'mcq',
      question: 'Which statement resonates most with you?',
      options: [
        { text: 'Technology will solve the biggest challenges of our time', dimensions: { technical: 2, research: 1 } },
        { text: 'Every person deserves care, support, and opportunity', dimensions: { social: 2 } },
        { text: 'Great design changes how people experience the world', dimensions: { creative: 2 } },
        { text: 'Strong organizations create lasting positive change', dimensions: { business: 2 } }
      ]
    },
    {
      id: 5,
      type: 'mcq',
      question: 'On a weekend, you are most likely to...',
      options: [
        { text: 'Tinker with a personal project or learn a new tool', dimensions: { technical: 1, practical: 1 } },
        { text: 'Spend time with friends, family, or community', dimensions: { social: 2 } },
        { text: 'Create something - write, draw, design, photograph', dimensions: { creative: 2 } },
        { text: 'Read about industry trends, business news, or strategy', dimensions: { business: 1, research: 1 } }
      ]
    },
    {
      id: 6,
      type: 'mcq',
      question: 'What matters most to you in a career?',
      options: [
        { text: 'Intellectual challenge and continuous learning', dimensions: { research: 2, technical: 0.5 } },
        { text: 'Making a direct, visible impact on people\'s lives', dimensions: { social: 2 } },
        { text: 'Financial growth and building something of scale', dimensions: { business: 2 } },
        { text: 'Self-expression and doing work I am proud of', dimensions: { creative: 2 } }
      ]
    }
  ],

  phase2Pool: {
    technical: [
      { id: 101, type: 'slider', question: 'How excited are you about writing code and building software?', min: 1, max: 10, leftLabel: 'Not my thing', rightLabel: 'Love it', dimensions: { technical: 1.2 } },
      { id: 102, type: 'slider', question: 'How much do you enjoy working with data, algorithms, or systems?', min: 1, max: 10, leftLabel: 'Not at all', rightLabel: 'Fascinated', dimensions: { technical: 1, research: 0.5 } },
      { id: 103, type: 'likert', question: 'I get excited when I solve a problem that others find too difficult.', options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'], dimensions: { technical: 1.5 } },
      { id: 104, type: 'likert', question: 'I would enjoy a career that requires me to constantly learn new technologies.', options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'], dimensions: { technical: 1.2 } },
    ],
    creative: [
      { id: 201, type: 'slider', question: 'How important is creative expression in your ideal career?', min: 1, max: 10, leftLabel: 'Not important', rightLabel: 'Essential', dimensions: { creative: 1.2 } },
      { id: 202, type: 'slider', question: 'How much do you enjoy visual design, writing, or storytelling?', min: 1, max: 10, leftLabel: 'Not much', rightLabel: 'Passionately', dimensions: { creative: 1.2 } },
      { id: 203, type: 'likert', question: 'I prefer roles where I can bring new ideas rather than follow existing processes.', options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'], dimensions: { creative: 1.5 } },
      { id: 204, type: 'likert', question: 'Aesthetics and design quality matter deeply to me.', options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'], dimensions: { creative: 1.3 } },
    ],
    social: [
      { id: 301, type: 'slider', question: 'How much do you enjoy working directly with people?', min: 1, max: 10, leftLabel: 'Prefer alone', rightLabel: 'Prefer people', dimensions: { social: 1.2 } },
      { id: 302, type: 'slider', question: 'How drawn are you to teaching, mentoring, or coaching others?', min: 1, max: 10, leftLabel: 'Not drawn', rightLabel: 'Very drawn', dimensions: { social: 1.2 } },
      { id: 303, type: 'likert', question: 'I feel most fulfilled when I help someone overcome a challenge.', options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'], dimensions: { social: 1.5 } },
      { id: 304, type: 'likert', question: 'I am energized by teamwork and group discussions.', options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'], dimensions: { social: 1.3 } },
    ],
    business: [
      { id: 401, type: 'slider', question: 'How interested are you in leading teams or managing projects?', min: 1, max: 10, leftLabel: 'Not interested', rightLabel: 'Very interested', dimensions: { business: 1.2 } },
      { id: 402, type: 'slider', question: 'How much do you enjoy strategy, planning, and decision-making?', min: 1, max: 10, leftLabel: 'Not much', rightLabel: 'Love it', dimensions: { business: 1.2 } },
      { id: 403, type: 'likert', question: 'I am comfortable taking calculated risks to achieve a goal.', options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'], dimensions: { business: 1.5 } },
      { id: 404, type: 'likert', question: 'I enjoy negotiating, persuading, and influencing others.', options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'], dimensions: { business: 1.3 } },
    ],
    research: [
      { id: 501, type: 'slider', question: 'How much do you enjoy deep research, experiments, or analysis?', min: 1, max: 10, leftLabel: 'Not much', rightLabel: 'Deeply enjoy', dimensions: { research: 1.2 } },
      { id: 502, type: 'slider', question: 'How curious are you about how things work at a fundamental level?', min: 1, max: 10, leftLabel: 'Not curious', rightLabel: 'Extremely curious', dimensions: { research: 1.2 } },
      { id: 503, type: 'likert', question: 'I find satisfaction in methodical, detail-oriented work.', options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'], dimensions: { research: 1.5 } },
      { id: 504, type: 'likert', question: 'I would thrive in a role that requires evidence-based thinking.', options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'], dimensions: { research: 1.3 } },
    ],
    practical: [
      { id: 601, type: 'slider', question: 'How much do you prefer hands-on, physical, or field work?', min: 1, max: 10, leftLabel: 'Not at all', rightLabel: 'Very much', dimensions: { practical: 1.2 } },
      { id: 602, type: 'slider', question: 'How satisfying is it to build or fix something tangible?', min: 1, max: 10, leftLabel: 'Not satisfying', rightLabel: 'Very satisfying', dimensions: { practical: 1.2 } },
      { id: 603, type: 'likert', question: 'I prefer working with tools, machines, or physical systems over abstract concepts.', options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'], dimensions: { practical: 1.5 } },
      { id: 604, type: 'likert', question: 'I enjoy outdoor or on-site work more than desk work.', options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'], dimensions: { practical: 1.3 } },
    ]
  }
}

const dimensionCategoryMap = {
  technical: ['Technology'],
  creative: ['Creative'],
  social: ['Social Services', 'Education', 'Healthcare'],
  business: ['Business'],
  research: ['Science', 'Healthcare'],
  practical: ['Engineering']
}

module.exports = { quizQuestions, dimensionCategoryMap }