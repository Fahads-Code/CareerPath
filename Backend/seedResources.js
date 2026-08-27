const mongoose = require('mongoose')
require('dotenv').config()

const Resource = require('./models/Resource')

const resources = [
  {
    title: "Web Development Full Course - HTML, CSS, JavaScript",
    type: "video",
    category: "Technology",
    description: "Complete beginner-friendly web development tutorial by CodeWithHarry. Learn HTML, CSS, and JavaScript from scratch to build real websites.",
    url: "https://www.youtube.com/embed/6mbwJ2xhgzM",
    thumbnail: "https://img.youtube.com/vi/6mbwJ2xhgzM/mqdefault.jpg",
    duration: "18:27",
    transcript: "Welcome to the complete web development course by CodeWithHarry. In this video, we'll learn HTML, CSS, and JavaScript from the very beginning.\n\nHow websites work:\n- HTML provides the structure and content of a webpage\n- CSS adds styling and visual beauty\n- JavaScript adds interactivity and brain to the website\n\nHTML (HyperText Markup Language) is the standard markup language for creating web pages. Every website you see is built using HTML at its core.\n\nCSS (Cascading Style Sheets) controls the visual presentation - colors, layouts, fonts, spacing, and responsive design.\n\nJavaScript is a high-level, dynamic, interpreted programming language. It runs in the browser and handles user interactions, data processing, and dynamic content updates.\n\nTogether these three technologies form the foundation of modern web development. Start learning all three simultaneously and practice by building real projects.",
    tags: ["web development", "HTML", "CSS", "JavaScript", "coding", "beginner"],
    avgRating: 0,
    totalRatings: 0,
    thumbsUp: 0,
    thumbsDown: 0
  },
  {
    title: "React Tutorial for Beginners - Complete Course",
    type: "video",
    category: "Technology",
    description: "Full React.js tutorial by CodeWithHarry. Build modern user interfaces with React hooks, components, and state management.",
    url: "https://www.youtube.com/embed/RGKi6LSPDLU",
    thumbnail: "https://img.youtube.com/vi/RGKi6LSPDLU/mqdefault.jpg",
    duration: "3:45:00",
    transcript: "Welcome to the complete React tutorial by CodeWithHarry. React is one of the most popular JavaScript libraries for building user interfaces.\n\nWhat you'll learn:\n- Components and JSX\n- State and Props\n- React Hooks (useState, useEffect, useContext)\n- React Router for navigation\n- Building complete projects\n\nReact was developed by Facebook and is now used by millions of developers worldwide. It allows you to build reusable UI components that efficiently update when data changes.\n\nKey concepts:\n1. Virtual DOM - React uses a virtual representation of the DOM for faster updates\n2. Component-based architecture - Build encapsulated components that manage their own state\n3. One-way data flow - Data flows down through props, making it easier to debug\n\nBy the end of this course, you'll be able to build complete React applications from scratch.",
    tags: ["React", "JavaScript", "web development", "frontend", "hooks"],
    avgRating: 0,
    totalRatings: 0,
    thumbsUp: 0,
    thumbsDown: 0
  },
  {
    title: "Is It Still Worth Learning to Code in 2026?",
    type: "podcast",
    category: "Technology",
    description: "CodeWithHarry discusses whether coding is still relevant in the AI era. Practical career advice for aspiring developers navigating the tech landscape.",
    url: "https://www.youtube.com/embed/2jmiNO3jwrA",
    thumbnail: "https://img.youtube.com/vi/2jmiNO3jwrA/mqdefault.jpg",
    duration: "16:46",
    transcript: "In this video, CodeWithHarry addresses the big question: Is it still worth learning to code in 2026?\n\nKey points discussed:\n- AI is a tool, not a replacement for developers\n- Strong fundamentals in problem-solving and communication still matter deeply\n- People who use AI as a tool will grow faster in their careers\n- Coding is not obsolete - it's evolving\n\nCareer advice for students:\n1. If you're in college learning C/C++/Java, continue with it\n2. If starting fresh, begin with Python - it's beginner-friendly with large community support\n3. Don't overuse AI in the beginning - learn basics first\n4. AI can help you write better code and debug faster\n5. Use tools like ChatGPT to accelerate your learning\n\nThe biggest problem in tech education today isn't lack of information - it's lack of execution. Students are learning more than ever but building less than ever. The industry doesn't reward what you know, it rewards what you can do.\n\nStop asking 'Which course should I take next?' and start asking 'What can I build this month?'",
    tags: ["career advice", "coding", "AI", "programming", "career guidance"],
    avgRating: 0,
    totalRatings: 0,
    thumbsUp: 0,
    thumbsDown: 0
  },
  {
    title: "Healthcare Career Tips from Real Professionals",
    type: "video",
    category: "Healthcare",
    description: "Real healthcare professionals share career advice - from nursing to pediatrics to dental assisting. Insights on education paths, skills, and what to expect.",
    url: "https://www.youtube.com/embed/jmhcybavgEQ",
    thumbnail: "https://img.youtube.com/vi/jmhcybavgEQ/mqdefault.jpg",
    duration: "04:50",
    transcript: "Healthcare professionals share their real-world career advice:\n\nNursing:\n- Be adaptable to different environments and situations\n- Keep up with education and certifications\n- Nursing is a lifelong learning profession\n- Seek trauma CEUs to stay certified\n\nPediatrician:\n- Getting into medical school is the hardest part\n- Need good grades in college and strong MCAT scores\n- Prepare for 7-11 years of education including residency\n\nDental Assisting:\n- Communication and being a people person are essential\n- Requires blood-borne pathogen learning, X-ray license\n- Great entry point into dentistry field\n\nMarriage & Family Therapist:\n- 4-year degree plus 2-year graduate program\n- 3,000 hours of direct client work required\n- Licensing exam needed after supervised practice\n\nThe healthcare industry offers diverse and rewarding career opportunities for those willing to invest in education and continuous learning.",
    tags: ["healthcare", "nursing", "medical career", "pediatrics", "career advice"],
    avgRating: 0,
    totalRatings: 0,
    thumbsUp: 0,
    thumbsDown: 0
  },
  {
    title: "Choose the Right Healthcare Career - NurseBlake",
    type: "podcast",
    category: "Healthcare",
    description: "NurseBlake shares tips on choosing the right healthcare career, building networks, and getting mentorship in the medical field.",
    url: "https://www.youtube.com/embed/KMQQ5TD_9xk",
    thumbnail: "https://img.youtube.com/vi/KMQQ5TD_9xk/mqdefault.jpg",
    duration: "05:33",
    transcript: "Healthcare career expert Travis Moore and NurseBlake discuss tips for choosing the right healthcare career.\n\nKey insights:\n\nHow to get into healthcare:\n- Multiple pathways: associate degree, bachelor's degree, or master's degree\n- Don't feel pressured to start with a bachelor's - do what works for your life\n- Nursing is in high demand but requires significant time investment\n\nKey qualities for success:\n- People skills and connecting with patients are most important\n- Technical skills can be taught, but compassion is innate\n- Building genuine relationships with patients and families matters most\n\nBuilding your network:\n- Connect with people at your hospital\n- Attend committee meetings and conferences\n- Join nursing associations\n- Use job platforms to compare opportunities\n\nMentorship:\n- You have to actively ask for mentorship\n- Find someone at your facility you connect with\n- Be proactive about career development\n\nThe most important advice: Have fun! You won't be perfect at first, and that's okay.",
    tags: ["healthcare", "nursing", "career choice", "mentorship", "networking"],
    avgRating: 0,
    totalRatings: 0,
    thumbsUp: 0,
    thumbsDown: 0
  },
  {
    title: "AI & Software Engineering Career Discussion",
    type: "podcast",
    category: "Business",
    description: "CodeWithHarry discusses with Google Cloud Tech about AI's impact on software careers, upskilling strategies, and navigating the transition in the AI era.",
    url: "https://www.youtube.com/embed/iPzaKfSq-Q4",
    thumbnail: "https://img.youtube.com/vi/iPzaKfSq-Q4/mqdefault.jpg",
    duration: "25:00",
    transcript: "CodeWithHarry discusses the future of software engineering careers with Google Cloud Tech.\n\nKey discussion points:\n\nAI as a Tool, Not a Replacement:\n- Look at AI and agents as tools, not replacements for developers\n- Creativity and problem-solving still require human judgment\n- Strong fundamentals, communication, and real-world thinking matter deeply in the AI era\n\nCareer Advice for Developers:\n- Keep upskilling - don't make excuses\n- People who use AI tools will grow faster\n- Content creation is a viable career path\n- Start sharing knowledge and try new things\n\nThe Exciting Part:\n- AI tools are making developers more productive\n- New opportunities are emerging in AI integration\n- Developers who embrace AI will have competitive advantage\n- The future is about human + AI collaboration\n\nPractical Tips:\n- Use AI tools like Cursor, Claude, and ChatGPT\n- Build real projects to learn by doing\n- Don't over-rely on AI for learning fundamentals\n- Focus on problem-solving and critical thinking skills",
    tags: ["AI", "software engineering", "career advice", "upskilling", "technology"],
    avgRating: 0,
    totalRatings: 0,
    thumbsUp: 0,
    thumbsDown: 0
  },
  {
    title: "How to Become a Graphic Designer - Complete Roadmap",
    type: "video",
    category: "Creative",
    description: "Complete roadmap to becoming a graphic designer in 2026. From fundamentals to portfolio building, learn the skills and tools needed for a creative career.",
    url: "https://www.youtube.com/embed/EbmU8MSdwpE",
    thumbnail: "https://img.youtube.com/vi/EbmU8MSdwpE/mqdefault.jpg",
    duration: "20:00",
    transcript: "Complete roadmap to becoming a graphic designer:\n\nStep 1: Learn the Fundamentals\n- YouTube is a free school for learning design\n- Consider paid courses from Udemy or Skillshare\n- Bootcamps are trending these days\n- Learn design principles, color theory, typography\n\nStep 2: Practice Daily\n- Practice what you learn every day\n- Recreate designs you admire\n- Experiment with different styles and tools\n\nStep 3: Build Your Portfolio\n- Add everything you've designed to your portfolio\n- Showcase work on platforms like Dribbble and Behance\n- Include a variety of projects showing different skills\n\nStep 4: Pitch Clients\n- Freelancing platforms like Upwork and Fiverr\n- Social media: start posting your work and reach out\n- Cold outreach: email or DM potential clients\n\nStep 5: Repeat & Grow\n- Keep learning new tools and techniques\n- Identify your niche and specialize\n- Have patience - building a career takes time\n\nTools to master:\n- Adobe Photoshop, Illustrator, InDesign\n- Figma for UI/UX design\n- Canva for quick designs\n- Procreate for digital illustration\n\nThe best place to find knowledge is online - start today!",
    tags: ["graphic design", "creative career", "design tools", "portfolio", "freelancing"],
    avgRating: 0,
    totalRatings: 0,
    thumbsUp: 0,
    thumbsDown: 0
  },
  {
    title: "Understanding Large Language Models - Visual Explainer",
    type: "explainer",
    category: "Technology",
    description: "3Blue1Brown's brilliant visual explanation of how Large Language Models (LLMs) work - from tokenization to transformers, made simple and beautiful.",
    url: "https://www.youtube.com/embed/LPZh9BOjkQs",
    thumbnail: "https://img.youtube.com/vi/LPZh9BOjkQs/mqdefault.jpg",
    duration: "20:00",
    transcript: "What is a Large Language Model? Let's break it down visually.\n\nImagine you have a script with a dialogue between a person and an AI assistant. The AI's response is torn off. You could use a powerful machine that predicts what word comes next to complete the script.\n\nThis is exactly what happens when you interact with a chatbot!\n\nHow LLMs work:\n1. A large language model is a sophisticated mathematical function that predicts what word comes next\n2. Instead of predicting one word with certainty, it assigns probabilities to all possible next words\n3. For building a chatbot, you lay out a prompt and let the model repeatedly predict the next word\n\nTraining process:\n- Models learn by processing enormous amounts of text from the internet\n- If you read non-stop 24/7, it would take over 2600 years to read the text used to train GPT-3\n- Parameters (weights) are refined through backpropagation on trillions of examples\n\nThe Transformer Revolution:\n- Before 2017, models processed text one word at a time\n- Transformers process text all at once in parallel\n- They use 'attention' to let words talk to each other and refine their meanings\n\nThe scale of computation is mind-boggling - training the largest models would take over 100 million years of sequential computation.",
    tags: ["machine learning", "AI", "LLM", "technology", "explainer", "deep learning"],
    avgRating: 0,
    totalRatings: 0,
    thumbsUp: 0,
    thumbsDown: 0
  },
  {
    title: "Neural Networks Explained - Deep Learning Basics",
    type: "explainer",
    category: "Technology",
    description: "3Blue1Brown's foundational explanation of neural networks - how they recognize patterns, learn from data, and form the basis of modern AI systems.",
    url: "https://www.youtube.com/embed/aircAruvnKk",
    thumbnail: "https://img.youtube.com/vi/aircAruvnKk/mqdefault.jpg",
    duration: "20:00",
    transcript: "What is a neural network? Let's break it down step by step.\n\nThe Big Question:\nHow can a computer recognize a handwritten '3' even when it's drawn sloppily or at low resolution? Your brain does this effortlessly, but programming it explicitly seems impossible.\n\nThe Solution - Neural Networks:\n- Instead of writing explicit rules, we train neural networks with examples\n- Neural networks are inspired by the brain but work differently\n- A neuron simply holds a number between 0 and 1 (its activation)\n\nNetwork Architecture:\n- Input layer: 784 neurons (28x28 pixel image)\n- Hidden layers: Extract features like edges, loops, and lines\n- Output layer: 10 neurons (one for each digit 0-9)\n\nHow Recognition Works:\n1. Image pixels light up input neurons\n2. Each layer extracts increasingly complex patterns\n3. First layer detects edges\n4. Second layer combines edges into shapes (loops, lines)\n5. Third layer recognizes digit components\n6. Output layer makes the final prediction\n\nThe Learning Process:\n- Network starts with random weights\n- Training examples adjust weights to improve predictions\n- Backpropagation propagates errors backwards to tune parameters\n- After millions of examples, the network learns to generalize\n\nThis same principle applies to recognizing faces, understanding speech, translating languages, and driving autonomous vehicles.",
    tags: ["neural networks", "deep learning", "AI", "machine learning", "explainer"],
    avgRating: 0,
    totalRatings: 0,
    thumbsUp: 0,
    thumbsDown: 0
  },
  {
    title: "B.Tech Career Options 2026 - Best Branches to Choose",
    type: "video",
    category: "Engineering",
    description: "Comprehensive guide to B.Tech career options in 2026. Which engineering branches offer the best opportunities - AI, cybersecurity, semiconductor, or traditional fields?",
    url: "https://www.youtube.com/embed/nZ1-jmOHCps",
    thumbnail: "https://img.youtube.com/vi/nZ1-jmOHCps/mqdefault.jpg",
    duration: "25:00",
    transcript: "B.Tech Career Options 2026 - Complete Guide\n\nThe big question isn't just which branch has the best placements today, but which career will grow the most by 2040.\n\nTop Engineering Fields for the Future:\n\n1. AI & Machine Learning Engineering\n- Explosive growth in AI adoption\n- Skills: Python, deep learning, NLP\n- Salary: ₹8-25 LPA starting\n\n2. Cybersecurity\n- Growing threats mean growing demand\n- Skills: Network security, ethical hacking, compliance\n- Salary: ₹6-20 LPA starting\n\n3. Semiconductor Engineering\n- India's push for chip manufacturing\n- Skills: VLSI, chip design, embedded systems\n- Salary: ₹7-18 LPA starting\n\n4. Data Science & Cloud Computing\n- Every industry needs data professionals\n- Skills: SQL, Python, cloud platforms (AWS/Azure)\n- Salary: ₹6-15 LPA starting\n\n5. Robotics & Automation\n- Manufacturing and logistics revolution\n- Skills: Control systems, IoT, programming\n- Salary: ₹5-12 LPA starting\n\nRemember: Your adaptability matters more than your branch. The engineer who continuously updates their skills with technology will always be ahead.\n\nDon't just think about 2026 placements - think about where you'll be in 2040.",
    tags: ["engineering", "B.Tech", "career options", "AI", "cybersecurity", "career guidance"],
    avgRating: 0,
    totalRatings: 0,
    thumbsUp: 0,
    thumbsDown: 0
  },
  {
    title: "Should You Do Engineering in 2026? Alternatives Explained",
    type: "video",
    category: "Engineering",
    description: "Aman Dhattarwal discusses whether engineering is still worth it in 2026 and explores alternatives like BCA, BSc, and skill-based career paths.",
    url: "https://www.youtube.com/embed/iPDh1QeTIaY",
    thumbnail: "https://img.youtube.com/vi/iPDh1QeTIaY/mqdefault.jpg",
    duration: "30:00",
    transcript: "Should you do engineering in 2026? Let's have an honest discussion.\n\nThe Reality:\n- Not all engineering colleges provide quality education\n- Tier 4 colleges often don't lead to good placements\n- But engineering from a good college still opens doors\n\nAlternative Career Paths:\n\n1. BCA (Bachelor of Computer Applications)\n- 3-year degree program\n- Top colleges offer packages of ₹4-5 LPA\n- Great for arts/commerce backgrounds with math\n\n2. MCA from NIT/BHU\n- Requires NIMCET exam\n- Good option after BCA from average college\n\n3. BSc/BCom from Top Colleges\n- Delhi University and similar institutions\n- Good opportunities from top 150 colleges\n\n4. Engineering + MBA Path\n- Maintain good GPA (8-9 CGPA)\n- Target top 20 MBA colleges\n\n5. Skill-Based Learning\n- Learn programming, design, or digital marketing\n- Build portfolio and start freelancing\n- No degree required, just skills and dedication\n\nKey Advice:\n- If you have curiosity and interest, nothing can stop you\n- Don't let circumstances define your future\n- The internet is the biggest university - use it wisely\n- Start building projects from day one\n\nRemember: Your degree is just a piece of paper. Your skills and execution make the real difference.",
    tags: ["engineering", "career alternatives", "BCA", "career guidance", "education"],
    avgRating: 0,
    totalRatings: 0,
    thumbsUp: 0,
    thumbsDown: 0
  },
  {
    title: "First Year Engineering Roadmap - Survive Engineering Life",
    type: "podcast",
    category: "Engineering",
    description: "Practical advice for first-year engineering students. From surviving college life to coding from day one - tips from experienced educators and engineers.",
    url: "https://www.youtube.com/embed/YXJXEm3nSRw",
    thumbnail: "https://img.youtube.com/vi/YXJXEm3nSRw/mqdefault.jpg",
    duration: "50:00",
    transcript: "First Year Engineering Roadmap - How to Survive Engineering Life\n\nPodcast with experienced educators discussing the reality of engineering education.\n\nKey Discussion Points:\n\nStarting Strong:\n- Don't wait to start coding - begin from first year\n- Most students don't realize competitive exams exist until late\n- Early preparation gives you a massive advantage\n\nAcademic Challenges:\n- First year has the hardest adjustment curve\n- Mathematics is often the most difficult subject\n- Don't skip classes - attendance matters\n\nPractical Tips:\n- Start coding from first year (Python or C++)\n- Join clubs and societies in college\n- Build projects alongside coursework\n- Don't get caught up in parties and addictions\n\nCareer Planning:\n- Non-tech branch students can still get placed in tech companies\n- Start building your resume from first year\n- Internships matter more than grades in many cases\n- AI won't take all jobs - but it will change them\n\nCollege Life Balance:\n- 75% attendance is usually compulsory\n- Manage time between studies and social life\n- Don't fail exams - KTs can affect your career\n- Use college resources (library, labs, mentors)\n\nRemember: Engineering is hard, but consistent effort from day one makes it manageable.",
    tags: ["engineering", "college life", "career planning", "coding", "first year"],
    avgRating: 0,
    totalRatings: 0,
    thumbsUp: 0,
    thumbsDown: 0
  }
]

async function seedResources() {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('Connected to MongoDB')

    await Resource.deleteMany({})
    console.log('Cleared existing resources')

    await Resource.insertMany(resources)
    console.log(`Seeded ${resources.length} resources successfully!`)

    process.exit(0)
  } catch (error) {
    console.error('Seed error:', error)
    process.exit(1)
  }
}

seedResources()
