export const COURSE_CATEGORIES = [
  'Career Roadmap',
  'Professional Skill Certifications',
  'Personality Development & Soft skills',
  'Corporate Internship & placement support'
];

export const BUILTIN_COURSES = [
  // Pillar 1: Career Roadmap
  {
    id: 'cr-1',
    category: 'Career Roadmap',
    badge: 'Secondary Milestone',
    title: '10 to 12th Pass: Career Road Map',
    image_url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80',
    description:
      'Foundational stream selection, psychometric aptitude alignment, undergraduate degree benchmarking, and national entrance roadmaps.',
    highlights: ['Science vs Commerce vs Arts Mapping', 'College Tier & Entrance Strategy'],
    cta: 'Map Secondary Path',
    track: '10 to 12th Pass: Career road map'
  },
  {
    id: 'cr-2',
    category: 'Career Roadmap',
    badge: 'Undergraduates',
    title: 'Graduates (UG): Early Career & Masters',
    image_url: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
    description:
      'Strategic decision-making between immediate corporate campus recruitment, high-growth startup roles, or Master’s admissions (MBA / MS).',
    highlights: ['Corporate Placement Bootcamps', 'CAT/GMAT/GRE Master’s Roadmap'],
    cta: 'Plan Graduate Transition',
    track: 'Graduates (UG): Early Career & Masters'
  },
  {
    id: 'cr-3',
    category: 'Career Roadmap',
    badge: 'Postgraduates',
    title: 'Postgraduates: Internship & Job',
    image_url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
    description:
      'Specialized industry transitions, managerial internships, lateral corporate hiring, and doctoral research positioning.',
    highlights: ['Marquee Corporate Placement', 'Advanced Specialized Skill Matching'],
    cta: 'Accelerate PG Careers',
    track: 'Postgraduates: Internship & Job Opportunities'
  },
  {
    id: 'cr-4',
    category: 'Career Roadmap',
    badge: 'Executives',
    title: 'Working Professionals',
    image_url: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80',
    description:
      'Mid-career pivot strategies, executive leadership development, upskilling into GenAI / data analytics, and transition into consulting.',
    highlights: ['Lateral Role Pivot Audits', 'Executive Compensation Positioning'],
    cta: 'Executive Career Pivot',
    track: 'Working Professionals'
  },

  // Pillar 2: Professional Skill Certifications
  {
    id: 'cert-1',
    category: 'Professional Skill Certifications',
    badge: 'Certification Track',
    title: 'Applied Artificial Intelligence & Prompt Engineering',
    image_url: '',
    description:
      'Master state-of-the-art Large Language Models (LLMs), structured prompt architectures (Chain-of-Thought, Few-Shot), automated agentic workflows, and GenAI productivity integration across business operations.',
    highlights: [
      'Enterprise Prompt Engineering Patterns',
      'GenAI Workflow Orchestration',
      'Capstone Project with API Integration'
    ],
    cta: 'Enroll in Applied AI',
    track: 'Applied Artificial Intelligence & Prompt Engineering'
  },
  {
    id: 'cert-2',
    category: 'Professional Skill Certifications',
    badge: 'Certification Track',
    title: 'Advanced Spreadsheet Engineering & Data Analytics',
    image_url: '',
    description:
      'Transform raw corporate datasets into executive business intelligence. Master dynamic array modeling, financial forecasting, Power Query ETL pipelines, statistical dashboards, and PowerBI integration.',
    highlights: [
      'Advanced Excel Dynamic Arrays & Formulas',
      'Financial & Valuation Models',
      'PowerBI Dashboards & Interactive Reports'
    ],
    cta: 'Enroll in Analytics',
    track: 'Advanced Spreadsheet Engineering & Data Analytics'
  },
  {
    id: 'cert-3',
    category: 'Professional Skill Certifications',
    badge: 'Application Track',
    title: 'Industry Aligned Application-Based Courses',
    image_url: '',
    description:
      'Pragmatic, case-study-driven certifications aligned with immediate enterprise needs: FinTech operations, modern product management, digital marketing performance funnels, and enterprise SaaS toolchains.',
    highlights: [
      'Real Corporate Datasets & Scenarios',
      'Functional Case Study Execution',
      'Verifiable Credential on LinkedIn & Resume'
    ],
    cta: 'Explore Courses',
    track: 'Industry aligned application-based courses'
  },

  // Pillar 3: Personality Development & Soft skills
  {
    id: 'soft-1',
    category: 'Personality Development & Soft skills',
    badge: '01',
    title: 'Presentation Skill',
    image_url: '',
    description:
      'Storyboarding, slide economy, narrative pacing, persuasive rhetoric, and dynamic vocal projection to capture attention and influence decisions.',
    highlights: ['Executive Pitch Structuring', 'Handling Tough Q&A Sessions'],
    cta: 'Join Presentation Lab',
    track: 'Presentation Skill'
  },
  {
    id: 'soft-2',
    category: 'Personality Development & Soft skills',
    badge: '02',
    title: 'Mock Interview Labs',
    image_url: '',
    description:
      'Rigorous 1-on-1 simulated interviews with recorded video playback. Drill technical deep dives, behavioral STAR questions, and stress-testing.',
    highlights: ['STAR Behavioral Framework Drills', 'Recorded Video Playback Diagnostics'],
    cta: 'Book Mock Interview Slot',
    track: 'Mock Interview Labs'
  },
  {
    id: 'soft-3',
    category: 'Personality Development & Soft skills',
    badge: '03',
    title: 'Group Discussion (GD) Prep',
    image_url: '',
    description:
      'Master structured interventions, topic framing, consensus moderation, socio-economic debates, and assertiveness without aggression.',
    highlights: ['Spontaneous Extempore Debates', 'Panel Moderation & Summaries'],
    cta: 'Join GD Cohort',
    track: 'Group Discussion (GD) Prep'
  },
  {
    id: 'soft-4',
    category: 'Personality Development & Soft skills',
    badge: '04',
    title: 'Professional Presence',
    image_url: '',
    description:
      'Executive business communication, corporate attire, workplace ethics, digital etiquette on LinkedIn, and cross-cultural demeanor.',
    highlights: ['Executive Poise & Demeanor', 'Corporate Networking Agility'],
    cta: 'Master Presence',
    track: 'Professional Presence'
  },

  // Pillar 4: Corporate Internship & placement support
  {
    id: 'place-1',
    category: 'Corporate Internship & placement support',
    badge: '01',
    title: 'Aptitude & Reasoning',
    image_url: '',
    description:
      'Quantitative aptitude, logical deduction, data interpretation, and speed math drills to ace primary recruitment filter rounds.',
    highlights: [],
    cta: 'Practice Drills',
    track: 'Aptitude & Reasoning',
    actionType: 'consultation'
  },
  {
    id: 'place-2',
    category: 'Corporate Internship & placement support',
    badge: '02',
    title: 'Domain Specific Knowledge',
    image_url: '',
    description:
      'Core functional competencies tailored for specific roles: Financial analysis, Marketing tech stacks, Full-stack coding, and HR operations.',
    highlights: [],
    cta: 'Deep Dive',
    track: 'Domain Specific Knowledge',
    actionType: 'consultation'
  },
  {
    id: 'place-3',
    category: 'Corporate Internship & placement support',
    badge: '03',
    title: 'Resume & Portfolio Studio',
    image_url: '',
    description:
      'ATS keyword architecture, CAR (Context-Action-Result) impact bullets, GitHub code repositories, and online portfolio audits.',
    highlights: [],
    cta: 'Audit Resume',
    track: 'Resume & Portfolio Studio',
    actionType: 'consultation'
  },
  {
    id: 'place-4',
    category: 'Corporate Internship & placement support',
    badge: '04',
    title: 'Profile Matching',
    image_url: '',
    description:
      'Algorithmic candidate profiling matching verified skills, certifications, and target compensation against employer vacancies.',
    highlights: [],
    cta: 'Submit Profile',
    track: 'Profile Matching Intake',
    actionType: 'apply'
  },
  {
    id: 'place-5',
    category: 'Corporate Internship & placement support',
    badge: '05',
    title: 'Interview Facilitation',
    image_url: '',
    description:
      'Direct HR liaison, candidate pitching to hiring managers, dedicated interview scheduling, and post-interview feedback coordination.',
    highlights: [],
    cta: 'Connect to HR',
    track: 'Interview Facilitation Scheduling',
    actionType: 'apply'
  }
];
