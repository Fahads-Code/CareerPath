const mongoose = require('mongoose')
require('dotenv').config()

const Career = require('./models/Career')

const careers = [
  {
    title: "Software Engineer",
    category: "Technology",
    description: "Software Engineers are the backbone of the modern tech industry. They design, develop, test, and maintain software applications that power everything from mobile apps to enterprise systems. Working with programming languages like JavaScript, Python, Java, and C++, they build innovative solutions that solve real-world problems. This career offers tremendous growth opportunities, with roles spanning frontend, backend, full-stack, and DevOps engineering. Software engineers collaborate with cross-functional teams, participate in code reviews, and continuously learn new technologies to stay ahead in this fast-evolving field.",
    salaryRange: "$70,000 - $150,000",
    demandLevel: "High",
    skillsRequired: ["JavaScript", "Python", "Problem Solving", "Git", "React"],
    icon: "&#128187;",
    trending: true,
    avgRating: 4.5
  },
  {
    title: "Data Scientist",
    category: "Technology",
    description: "Data Scientists are among the most in-demand professionals in today's data-driven world. They analyze complex datasets to extract meaningful insights, build predictive models, and support data-driven decision making. Using programming languages like Python and R, along with tools like SQL, TensorFlow, and Tableau, they transform raw data into actionable intelligence. This field combines expertise in statistics, machine learning, and domain knowledge to solve business problems across industries such as healthcare, finance, and e-commerce. Data scientists also create data visualizations and present findings to stakeholders, making them crucial bridge-builders between technical analysis and business strategy.",
    salaryRange: "$80,000 - $140,000",
    demandLevel: "High",
    skillsRequired: ["Python", "Statistics", "Machine Learning", "SQL", "Data Visualization"],
    icon: "&#128202;",
    trending: true,
    avgRating: 4.6
  },
  {
    title: "UX/UI Designer",
    category: "Creative",
    description: "UX/UI Designers play a vital role in shaping how users interact with digital products. They research user behavior, create wireframes and prototypes, and design intuitive interfaces that are both visually appealing and highly functional. Using tools like Figma, Sketch, and Adobe XD, they craft seamless digital experiences that delight users and drive engagement. This career requires a blend of creativity, empathy, and analytical thinking, as designers must balance aesthetic appeal with usability principles. UX/UI designers collaborate closely with product managers and developers to bring designs to life, making this an exciting cross-disciplinary role with growing demand across all industries.",
    salaryRange: "$60,000 - $120,000",
    demandLevel: "High",
    skillsRequired: ["Figma", "User Research", "Prototyping", "CSS", "Creativity"],
    icon: "&#127912;",
    trending: true,
    avgRating: 4.4
  },
  {
    title: "Doctor",
    category: "Healthcare",
    description: "Doctors are essential healthcare professionals who diagnose and treat illnesses, injuries, and diseases. They conduct physical examinations, order diagnostic tests, prescribe medications, and develop treatment plans tailored to each patient. This demanding yet deeply rewarding career requires extensive education, including medical school and residency training. Doctors work in diverse settings such as hospitals, clinics, research institutions, and private practices. Beyond clinical care, they play a crucial role in preventive medicine, patient education, and public health advocacy, making a lasting impact on individual lives and communities.",
    salaryRange: "$100,000 - $250,000",
    demandLevel: "High",
    skillsRequired: ["Biology", "Chemistry", "Empathy", "Communication", "Decision Making"],
    icon: "&#129657;",
    trending: false,
    avgRating: 4.7
  },
  {
    title: "Nurse",
    category: "Healthcare",
    description: "Nurses are the frontline of patient care and one of the most trusted professions worldwide. They provide direct care to patients, administer medications, monitor vital signs, and serve as the primary point of contact between patients and their families. Nursing offers a wide range of specialties including emergency care, pediatrics, oncology, and critical care. This career combines technical medical skills with deep compassion and communication abilities. With a growing global healthcare needs, nursing provides excellent job security, flexible work schedules, and the opportunity to make a meaningful difference in people's lives every single day.",
    salaryRange: "$50,000 - $90,000",
    demandLevel: "High",
    skillsRequired: ["Patient Care", "Communication", "Empathy", "Attention to Detail"],
    icon: "&#129658;",
    trending: true,
    avgRating: 4.3
  },
  {
    title: "Business Analyst",
    category: "Business",
    description: "Business Analysts serve as the critical bridge between business stakeholders and technology teams. They analyze organizational processes, identify areas for improvement, and design solutions that drive efficiency and growth. Using tools like SQL, Excel, and various modeling techniques, they gather and document requirements, create process flows, and ensure that technology solutions align with business objectives. This role demands strong analytical thinking, excellent communication skills, and the ability to translate complex technical concepts into understandable business language. Business analysts work across industries and are essential for digital transformation projects, making this a versatile and future-proof career choice.",
    salaryRange: "$65,000 - $120,000",
    demandLevel: "High",
    skillsRequired: ["SQL", "Excel", "Communication", "Problem Solving", "Agile"],
    icon: "&#128200;",
    trending: true,
    avgRating: 4.2
  },
  {
    title: "Digital Marketing Manager",
    category: "Business",
    description: "Digital Marketing Managers lead the online presence and brand strategy of organizations across multiple digital channels. They plan and execute campaigns across social media, search engine optimization (SEO), email marketing, and paid advertising to drive brand awareness and customer acquisition. This role requires a mix of creative thinking and data-driven decision making, as managers analyze campaign performance using tools like Google Analytics and optimize strategies accordingly. With the rapid growth of e-commerce and online platforms, digital marketing has become indispensable for businesses of all sizes. This career offers dynamic work environments, opportunities for entrepreneurship, and the ability to see tangible results from your efforts in real-time.",
    salaryRange: "$55,000 - $110,000",
    demandLevel: "High",
    skillsRequired: ["SEO", "Social Media", "Analytics", "Content Writing", "Creativity"],
    icon: "&#128640;",
    trending: true,
    avgRating: 4.1
  },
  {
    title: "Civil Engineer",
    category: "Engineering",
    description: "Civil Engineers design, build, and maintain the infrastructure that shapes our world, from roads and bridges to buildings and water systems. They ensure structural safety, sustainability, and compliance with building codes and environmental regulations. Using tools like AutoCAD and structural analysis software, they create detailed plans and oversee construction projects from conception to completion. This career combines theoretical engineering knowledge with practical problem-solving in the field. Civil engineers play a vital role in urban development, disaster resilience, and sustainable infrastructure, making it a profession that directly impacts communities and the quality of life for millions of people.",
    salaryRange: "$60,000 - $110,000",
    demandLevel: "Medium",
    skillsRequired: ["AutoCAD", "Mathematics", "Project Management", "Physics"],
    icon: "&#127959;",
    trending: false,
    avgRating: 4.0
  },
  {
    title: "Teacher / Educator",
    category: "Education",
    description: "Teachers and Educators shape the future by inspiring and guiding students of all ages. They develop curricula, create engaging lesson plans, and use innovative teaching methods to make learning accessible and enjoyable. Beyond academics, educators mentor students, foster critical thinking, and help build the confidence needed for personal and professional success. This career spans diverse settings including schools, universities, online platforms, and corporate training environments. Teaching offers deep personal fulfillment, as educators witness the growth and achievements of their students. With the rise of educational technology, this field is evolving rapidly, offering new opportunities for creative and tech-savvy individuals.",
    salaryRange: "$40,000 - $80,000",
    demandLevel: "Medium",
    skillsRequired: ["Communication", "Patience", "Creativity", "Leadership"],
    icon: "&#127891;",
    trending: false,
    avgRating: 4.4
  },
  {
    title: "Graphic Designer",
    category: "Creative",
    description: "Graphic Designers bring ideas to life through visual communication, creating compelling designs for print and digital media. They design logos, branding materials, advertisements, social media graphics, and user interfaces that capture attention and convey messages effectively. Using industry-standard tools like Adobe Photoshop, Illustrator, and InDesign, they combine creativity with technical skill to produce high-quality visual content. This career offers diverse opportunities in advertising agencies, tech companies, publishing houses, and as freelance designers. Graphic designers must stay updated with design trends, understand color theory and typography, and adapt their style to meet client needs across various industries.",
    salaryRange: "$40,000 - $85,000",
    demandLevel: "Medium",
    skillsRequired: ["Adobe Photoshop", "Illustrator", "Creativity", "Typography"],
    icon: "&#9999;&#65039;",
    trending: false,
    avgRating: 4.2
  },
  {
    title: "Cybersecurity Analyst",
    category: "Technology",
    description: "Cybersecurity Analysts protect organizations from an ever-growing landscape of cyber threats and attacks. They monitor networks for suspicious activity, investigate security breaches, and implement robust security measures to safeguard sensitive data. Using tools like SIEM platforms, firewalls, and penetration testing software, they stay one step ahead of hackers and ensure compliance with security standards. This field is one of the fastest-growing in technology, driven by the increasing frequency and sophistication of cyber attacks. Cybersecurity professionals work across all industries including finance, healthcare, government, and tech, offering excellent career stability, competitive salaries, and the satisfaction of protecting critical digital infrastructure.",
    salaryRange: "$75,000 - $130,000",
    demandLevel: "High",
    skillsRequired: ["Network Security", "Python", "Ethical Hacking", "Risk Assessment"],
    icon: "&#128274;",
    trending: true,
    avgRating: 4.5
  },
  {
    title: "Pharmacist",
    category: "Healthcare",
    description: "Pharmacists are trusted healthcare professionals who play a critical role in patient safety and medication management. They dispense prescription medications, advise patients on proper drug usage, potential side effects, and drug interactions. Working in hospitals, retail pharmacies, and pharmaceutical companies, they collaborate with doctors and other healthcare providers to ensure optimal therapeutic outcomes. This career requires a strong foundation in chemistry, biology, and pharmacology, along with excellent attention to detail and communication skills. With an aging population and increasing medication needs, pharmacists enjoy strong job security and the opportunity to make a direct impact on patient health and well-being.",
    salaryRange: "$90,000 - $130,000",
    demandLevel: "Medium",
    skillsRequired: ["Chemistry", "Attention to Detail", "Communication", "Patient Care"],
    icon: "&#128138;",
    trending: false,
    avgRating: 4.1
  },
  {
    title: "Product Manager",
    category: "Business",
    description: "Product Managers are the driving force behind successful products, leading development from initial concept through launch and beyond. They define product vision, conduct market research, prioritize features, and coordinate across engineering, design, and marketing teams to deliver products that users love. This role requires a unique blend of business acumen, technical understanding, and user empathy. Product managers use data analytics to make informed decisions, conduct A/B testing, and continuously iterate based on user feedback. With the rise of tech companies and digital products, this career has become one of the most sought-after roles, offering leadership opportunities, strategic thinking experience, and the satisfaction of seeing your vision come to life.",
    salaryRange: "$90,000 - $160,000",
    demandLevel: "High",
    skillsRequired: ["Strategy", "Communication", "Analytics", "Leadership", "Agile"],
    icon: "&#128230;",
    trending: true,
    avgRating: 4.3
  },
  {
    title: "Mechanical Engineer",
    category: "Engineering",
    description: "Mechanical Engineers design, develop, and manufacture mechanical systems that power modern industries. From engines and turbines to robotics and HVAC systems, they work on a diverse range of projects that require deep knowledge of physics, mathematics, and materials science. Using CAD software and simulation tools, they create prototypes, test designs, and optimize performance. This career spans industries including automotive, aerospace, energy, and manufacturing, offering incredible variety in day-to-day work. Mechanical engineers are essential for innovation in sustainable energy, automation, and advanced manufacturing, making this a field with both historical significance and exciting future potential.",
    salaryRange: "$65,000 - $120,000",
    demandLevel: "Medium",
    skillsRequired: ["CAD", "Physics", "Mathematics", "Problem Solving"],
    icon: "&#9881;&#65039;",
    trending: false,
    avgRating: 4.0
  },
  {
    title: "Social Worker",
    category: "Social Services",
    description: "Social Workers are compassionate professionals dedicated to helping individuals and families overcome life's challenges. They provide counseling, connect people with essential resources such as housing, healthcare, and social services, and advocate for social justice and equality. Working in schools, hospitals, non-profits, and government agencies, they address issues like poverty, mental health, abuse, and addiction. This career requires strong interpersonal skills, emotional resilience, and a genuine passion for helping others. Social work offers deep personal fulfillment and the opportunity to create meaningful change in communities, making it one of the most impactful professions in society.",
    salaryRange: "$35,000 - $65,000",
    demandLevel: "Medium",
    skillsRequired: ["Empathy", "Communication", "Problem Solving", "Patience"],
    icon: "&#129309;",
    trending: false,
    avgRating: 4.3
  },
  {
    title: "AI/ML Engineer",
    category: "Technology",
    description: "AI/ML Engineers are at the forefront of the technological revolution, building intelligent systems that can learn, adapt, and make decisions. They develop machine learning models, neural networks, and deep learning architectures using frameworks like TensorFlow, PyTorch, and scikit-learn. This field combines expertise in computer science, mathematics, and domain knowledge to solve complex problems in natural language processing, computer vision, recommendation systems, and autonomous systems. With AI transforming every industry from healthcare to finance to entertainment, this career offers exceptional growth potential, competitive salaries, and the opportunity to work on cutting-edge technology that shapes the future of humanity.",
    salaryRange: "$100,000 - $180,000",
    demandLevel: "High",
    skillsRequired: ["Python", "Machine Learning", "Deep Learning", "TensorFlow", "Statistics"],
    icon: "&#129302;",
    trending: true,
    avgRating: 4.7
  },
  {
    title: "Content Writer",
    category: "Creative",
    description: "Content Writers craft compelling written material that informs, engages, and converts audiences across digital platforms. They create website content, blog posts, social media copy, email campaigns, and marketing materials that align with brand voice and business goals. Strong research skills and SEO knowledge are essential, as content writers must produce material that ranks well on search engines while remaining valuable to readers. This career offers flexibility with opportunities for remote work and freelancing. With the growth of content marketing and digital media, skilled writers are in high demand across industries, making this an excellent career for those who are passionate about storytelling and communication.",
    salaryRange: "$35,000 - $70,000",
    demandLevel: "Medium",
    skillsRequired: ["Writing", "SEO", "Research", "Creativity", "Communication"],
    icon: "&#9997;&#65039;",
    trending: false,
    avgRating: 4.0
  },
  {
    title: "Financial Analyst",
    category: "Business",
    description: "Financial Analysts help organizations and individuals make informed investment decisions by analyzing financial data, market trends, and economic conditions. They create detailed financial reports, build forecasting models, and assess risks to guide strategic planning. Using tools like Excel, SQL, and financial modeling software, they transform complex data into clear, actionable insights. This career is essential across banking, insurance, corporate finance, and investment firms. Financial analysts must possess strong quantitative skills, attention to detail, and the ability to communicate findings to non-technical stakeholders. With the evolution of fintech and data analytics, this field continues to offer exciting opportunities for growth and specialization.",
    salaryRange: "$60,000 - $110,000",
    demandLevel: "Medium",
    skillsRequired: ["Excel", "Financial Modeling", "SQL", "Analytics", "Accounting"],
    icon: "&#128176;",
    trending: false,
    avgRating: 4.1
  },
  {
    title: "Cloud Architect",
    category: "Technology",
    description: "Cloud Architects design and manage cloud computing strategies that enable organizations to scale efficiently and securely. They build scalable, cost-effective cloud infrastructure using platforms like AWS, Azure, and Google Cloud, ensuring high availability, security, and performance. This role requires expertise in networking, security, DevOps practices, and infrastructure as code tools like Terraform and CloudFormation. As businesses increasingly migrate to the cloud, this career has become one of the most lucrative and in-demand roles in technology. Cloud architects work on exciting projects involving microservices, serverless computing, and multi-cloud environments, offering endless opportunities for learning and professional growth.",
    salaryRange: "$110,000 - $180,000",
    demandLevel: "High",
    skillsRequired: ["AWS", "Azure", "DevOps", "Networking", "Security"],
    icon: "&#9729;&#65039;",
    trending: true,
    avgRating: 4.6
  },
  {
    title: "Journalist",
    category: "Creative",
    description: "Journalists research, investigate, and report news stories that inform the public and hold power accountable. They conduct interviews, gather evidence, and write articles for newspapers, magazines, websites, and broadcast media. In the digital age, journalists also produce multimedia content including videos, podcasts, and social media stories. This career demands strong writing skills, ethical integrity, and the curiosity to dig deeper into stories that matter. Despite industry challenges, journalism remains vital for democracy and public awareness. With the rise of digital media and citizen journalism, new opportunities are emerging for versatile reporters who can adapt to changing platforms and audiences.",
    salaryRange: "$35,000 - $75,000",
    demandLevel: "Low",
    skillsRequired: ["Writing", "Research", "Communication", "Investigation"],
    icon: "&#128240;",
    trending: false,
    avgRating: 4.0
  }
]

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('Connected to MongoDB')

    await Career.deleteMany({})
    console.log('Cleared existing careers')

    await Career.insertMany(careers)
    console.log(`Seeded ${careers.length} careers successfully!`)

    process.exit(0)
  } catch (error) {
    console.error('Seed error:', error)
    process.exit(1)
  }
}

seed()
