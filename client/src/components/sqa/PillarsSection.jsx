// Generated Pillars Section from SQA HTML
'use client';

import React from 'react';
import CurrentOpeningsSection from './CurrentOpeningsSection';
import {
  Compass,
  GraduationCap,
  Briefcase,
  Award,
  Cpu,
  FileSpreadsheet,
  Layers,
  Mic,
  MessageSquare,
  Users,
  Sparkles,
  Brain,
  BookOpen,
  FileText,
  Crosshair,
  Calendar,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Check,
  ChevronRight
} from 'lucide-react';

export default function PillarsSection({ onOpenConsultation, onOpenApply }) {
  return (
    <>
      {/* Strategic Pillar 1: Career Roadmap */}
      <section id="pillar-roadmap" style={{ scrollMarginTop: '76px' }} className="py-8 border-b border-slate-200 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-3xl mx-auto mb-14 space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-accent">Strategic Pillar 1</span>
        <h2 className="text-3xl sm:text-4xl font-serif font-black text-slate-900">Career Roadmap</h2>
        <p className="text-xs sm:text-sm text-slate-600 font-medium">&ldquo;Eliminate guesswork with structured, industry-aligned career mapping designed around your strengths and emerging market trends.&rdquo;</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/*  10 to 12th Pass  */}
        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden shadow-xl flex flex-col justify-between hover:border-brand-accent transition group">
          <div>
            <div className="relative h-44 overflow-hidden">
              <img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80" alt="10 to 12th Pass Career Roadmap" className="w-full h-full object-cover group-hover:scale-105 transition duration-500 filter brightness-90" />
              <span className="absolute top-3 left-3 bg-white/95 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full border border-slate-200 shadow-sm">Secondary Milestone</span>
            </div>
            <div className="p-6 space-y-2">
              <h3 className="font-serif font-bold text-base text-slate-900">10 to 12th Pass: Career Road Map</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Foundational stream selection, psychometric aptitude alignment, undergraduate degree benchmarking, and national entrance roadmaps.
              </p>
              <ul className="text-[11px] text-slate-700 space-y-1.5 pt-2">
                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-brand-teal" /> Science vs Commerce vs Arts Mapping</li>
                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-brand-teal" /> College Tier &amp; Entrance Strategy</li>
              </ul>
            </div>
          </div>
          <div className="p-6 pt-0">
            <button
              type="button"
              onClick={() => onOpenConsultation('Career Roadmap', '10 to 12th Pass: Career road map')}
              className="sqa-card-btn bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800"
            >
              <span>Map Secondary Path</span>
              <span className="font-bold transition-transform duration-200 group-hover:translate-x-1">→</span>
            </button>
          </div>
        </div>

        {/*  Graduates (UG): Early Career & Masters  */}
        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden shadow-xl flex flex-col justify-between hover:border-brand-accent transition group">
          <div>
            <div className="relative h-44 overflow-hidden">
              <img src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80" alt="Graduates Early Career & Masters" className="w-full h-full object-cover group-hover:scale-105 transition duration-500 filter brightness-90" />
              <span className="absolute top-3 left-3 bg-white/95 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full border border-slate-200 shadow-sm">Undergraduates</span>
            </div>
            <div className="p-6 space-y-2">
              <h3 className="font-serif font-bold text-base text-slate-900">Graduates (UG): Early Career &amp; Masters</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Strategic decision-making between immediate corporate campus recruitment, high-growth startup roles, or Master’s admissions (MBA / MS).
              </p>
              <ul className="text-[11px] text-slate-700 space-y-1.5 pt-2">
                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-brand-teal" /> Corporate Placement Bootcamps</li>
                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-brand-teal" /> CAT/GMAT/GRE Master’s Roadmap</li>
              </ul>
            </div>
          </div>
          <div className="p-6 pt-0">
            <button
              type="button"
              onClick={() => onOpenConsultation('Career Roadmap', 'Graduates (UG): Early Career & Masters')}
              className="sqa-card-btn bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800"
            >
              <span>Plan Graduate Transition</span>
              <span className="font-bold transition-transform duration-200 group-hover:translate-x-1">→</span>
            </button>
          </div>
        </div>

        {/*  Postgraduates: Internship & Job Opportunities  */}
        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden shadow-xl flex flex-col justify-between hover:border-brand-accent transition group">
          <div>
            <div className="relative h-44 overflow-hidden">
              <img src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80" alt="Postgraduates Internship & Job" className="w-full h-full object-cover group-hover:scale-105 transition duration-500 filter brightness-90" />
              <span className="absolute top-3 left-3 bg-white/95 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full border border-slate-200 shadow-sm">Postgraduates</span>
            </div>
            <div className="p-6 space-y-2">
              <h3 className="font-serif font-bold text-base text-slate-900">Postgraduates: Internship &amp; Job</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Specialized industry transitions, managerial internships, lateral corporate hiring, and doctoral research positioning.
              </p>
              <ul className="text-[11px] text-slate-700 space-y-1.5 pt-2">
                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-brand-teal" /> Marquee Corporate Placement</li>
                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-brand-teal" /> Advanced Specialized Skill Matching</li>
              </ul>
            </div>
          </div>
          <div className="p-6 pt-0">
            <button
              type="button"
              onClick={() => onOpenConsultation('Career Roadmap', 'Postgraduates: Internship & Job Opportunities')}
              className="sqa-card-btn bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800"
            >
              <span>Accelerate PG Careers</span>
              <span className="font-bold transition-transform duration-200 group-hover:translate-x-1">→</span>
            </button>
          </div>
        </div>

        {/*  Working Professionals  */}
        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden shadow-xl flex flex-col justify-between hover:border-brand-accent transition group">
          <div>
            <div className="relative h-44 overflow-hidden">
              <img src="https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80" alt="Working Professionals Career Shift" className="w-full h-full object-cover group-hover:scale-105 transition duration-500 filter brightness-90" />
              <span className="absolute top-3 left-3 bg-white/95 text-amber-800 text-[10px] font-bold px-2.5 py-1 rounded-full border border-slate-200 shadow-sm">Executives</span>
            </div>
            <div className="p-6 space-y-2">
              <h3 className="font-serif font-bold text-base text-slate-900">Working Professionals</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Mid-career pivot strategies, executive leadership development, upskilling into GenAI / data analytics, and transition into consulting.
              </p>
              <ul className="text-[11px] text-slate-700 space-y-1.5 pt-2">
                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-brand-teal" /> Lateral Role Pivot Audits</li>
                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-brand-teal" /> Executive Compensation Positioning</li>
              </ul>
            </div>
          </div>
          <div className="p-6 pt-0">
            <button
              type="button"
              onClick={() => onOpenConsultation('Career Roadmap', 'Working Professionals')}
              className="sqa-card-btn bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800"
            >
              <span>Executive Career Pivot</span>
              <span className="font-bold transition-transform duration-200 group-hover:translate-x-1">→</span>
            </button>
          </div>
        </div>
      </div>
    </section>

      {/* Strategic Pillar 2: Professional Skill Certifications */}
      <section id="pillar-certifications" style={{ scrollMarginTop: '76px' }} className="py-[40px] border-b border-slate-200 max-w-7xl mx-auto px-[16px] sm:px-[24px] lg:px-[32px]">
      <div className="text-center max-w-3xl mx-auto mb-[32px] space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-teal">Strategic Pillar 2</span>
        <h2 className="text-3xl sm:text-4xl font-serif font-black text-slate-900">Professional Skill Certifications</h2>
        <p className="text-xs sm:text-sm text-slate-600 font-medium">&ldquo;Gain tangible, employer-demanded technical and managerial credentials that validate your competence from day one.&rdquo;</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-[24px]">
        {/*  1. Applied Artificial Intelligence & Prompt Engineering  */}
        <article className="bg-white border border-slate-200 rounded-3xl shadow-sm hover:shadow-xl hover:border-brand-accent transition-all duration-200 group flex flex-col overflow-hidden">
          <header className="px-[20px] pt-[18px] pb-[14px] bg-slate-50/70 border-b border-slate-100 flex items-start gap-[12px]">
            <div className="w-11 h-11 rounded-2xl bg-brand-accent/20 text-brand-accent flex items-center justify-center flex-shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-[18px] text-slate-900 leading-snug mb-0">
              Applied Artificial Intelligence &amp; Prompt Engineering
            </h3>
          </header>

          <div className="px-[20px] py-[16px] flex-1 flex flex-col gap-[14px]">
            <p className="text-[12.5px] text-slate-600 leading-[1.55] mb-0">
              Master state-of-the-art Large Language Models (LLMs), structured prompt architectures (Chain-of-Thought, Few-Shot), automated agentic workflows, and GenAI productivity integration across business operations.
            </p>
            <div className="px-[14px] py-[12px] bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-[7px] mt-auto">
              <div className="flex items-center gap-[8px]">
                <Check className="w-3.5 h-3.5 text-brand-teal flex-shrink-0" />
                <span>Enterprise Prompt Engineering Patterns</span>
              </div>
              <div className="flex items-center gap-[8px]">
                <Check className="w-3.5 h-3.5 text-brand-teal flex-shrink-0" />
                <span>GenAI Workflow Orchestration</span>
              </div>
              <div className="flex items-center gap-[8px]">
                <Check className="w-3.5 h-3.5 text-brand-teal flex-shrink-0" />
                <span>Capstone Project with API Integration</span>
              </div>
            </div>
          </div>

          <footer className="px-[20px] py-[13px] bg-slate-50/70 border-t border-slate-200 flex items-center justify-between gap-[12px]">
            <span className="text-xs font-mono text-emerald-600 font-bold">Certification Track</span>
            <button
              type="button"
              onClick={() => onOpenConsultation('Professional Skill Certifications', 'Applied Artificial Intelligence & Prompt Engineering')}
              className="px-[16px] py-[9px] bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs rounded-xl shadow-sm hover:shadow-md transition-all duration-200 flex items-center gap-1.5 border-0 cursor-pointer active:scale-[0.99] whitespace-nowrap"
            >
              <span>Enroll in Applied AI</span>
              <span className="font-bold">→</span>
            </button>
          </footer>
        </article>

        {/*  2. Advanced Spreadsheet Engineering & Data Analytics  */}
        <article className="bg-white border border-slate-200 rounded-3xl shadow-sm hover:shadow-xl hover:border-brand-accent transition-all duration-200 group flex flex-col overflow-hidden">
          <header className="px-[20px] pt-[18px] pb-[14px] bg-slate-50/70 border-b border-slate-100 flex items-start gap-[12px]">
            <div className="w-11 h-11 rounded-2xl bg-brand-teal/20 text-brand-teal flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-[18px] text-slate-900 leading-snug mb-0">
              Advanced Spreadsheet Engineering &amp; Data Analytics
            </h3>
          </header>

          <div className="px-[20px] py-[16px] flex-1 flex flex-col gap-[14px]">
            <p className="text-[12.5px] text-slate-600 leading-[1.55] mb-0">
              Transform raw corporate datasets into executive business intelligence. Master dynamic array modeling, financial forecasting, Power Query ETL pipelines, statistical dashboards, and PowerBI integration.
            </p>
            <div className="px-[14px] py-[12px] bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-[7px] mt-auto">
              <div className="flex items-center gap-[8px]">
                <Check className="w-3.5 h-3.5 text-brand-teal flex-shrink-0" />
                <span>Advanced Excel Dynamic Arrays &amp; Formulas</span>
              </div>
              <div className="flex items-center gap-[8px]">
                <Check className="w-3.5 h-3.5 text-brand-teal flex-shrink-0" />
                <span>Financial &amp; Valuation Models</span>
              </div>
              <div className="flex items-center gap-[8px]">
                <Check className="w-3.5 h-3.5 text-brand-teal flex-shrink-0" />
                <span>PowerBI Dashboards &amp; Interactive Reports</span>
              </div>
            </div>
          </div>

          <footer className="px-[20px] py-[13px] bg-slate-50/70 border-t border-slate-200 flex items-center justify-between gap-[12px]">
            <span className="text-xs font-mono text-teal-600 font-bold">Certification Track</span>
            <button
              type="button"
              onClick={() => onOpenConsultation('Professional Skill Certifications', 'Advanced Spreadsheet Engineering & Data Analytics')}
              className="px-[16px] py-[9px] bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold text-xs rounded-xl shadow-sm hover:shadow-md transition-all duration-200 flex items-center gap-1.5 border-0 cursor-pointer active:scale-[0.99] whitespace-nowrap"
            >
              <span>Enroll in Analytics</span>
              <span className="font-bold">→</span>
            </button>
          </footer>
        </article>

        {/*  3. Industry aligned application-based courses  */}
        <article className="bg-white border border-slate-200 rounded-3xl shadow-sm hover:shadow-xl hover:border-brand-accent transition-all duration-200 group flex flex-col overflow-hidden">
          <header className="px-[20px] pt-[18px] pb-[14px] bg-slate-50/70 border-b border-slate-100 flex items-start gap-[12px]">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center flex-shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-[18px] text-slate-900 leading-snug mb-0">
              Industry Aligned Application-Based Courses
            </h3>
          </header>

          <div className="px-[20px] py-[16px] flex-1 flex flex-col gap-[14px]">
            <p className="text-[12.5px] text-slate-600 leading-[1.55] mb-0">
              Pragmatic, case-study-driven certifications aligned with immediate enterprise needs: FinTech operations, modern product management, digital marketing performance funnels, and enterprise SaaS toolchains.
            </p>
            <div className="px-[14px] py-[12px] bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-[7px] mt-auto">
              <div className="flex items-center gap-[8px]">
                <Check className="w-3.5 h-3.5 text-brand-teal flex-shrink-0" />
                <span>Real Corporate Datasets &amp; Scenarios</span>
              </div>
              <div className="flex items-center gap-[8px]">
                <Check className="w-3.5 h-3.5 text-brand-teal flex-shrink-0" />
                <span>Functional Case Study Execution</span>
              </div>
              <div className="flex items-center gap-[8px]">
                <Check className="w-3.5 h-3.5 text-brand-teal flex-shrink-0" />
                <span>Verifiable Credential on LinkedIn &amp; Resume</span>
              </div>
            </div>
          </div>

          <footer className="px-[20px] py-[13px] bg-slate-50/70 border-t border-slate-200 flex items-center justify-between gap-[12px]">
            <span className="text-xs font-mono text-amber-500 font-bold">Application Track</span>
            <button
              type="button"
              onClick={() => onOpenConsultation('Professional Skill Certifications', 'Industry aligned application-based courses')}
              className="px-[16px] py-[9px] bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-xs rounded-xl shadow-sm hover:shadow-md transition-all duration-200 flex items-center gap-1.5 border-0 cursor-pointer active:scale-[0.99] whitespace-nowrap"
            >
              <span>Explore Courses</span>
              <span className="font-bold">→</span>
            </button>
          </footer>
        </article>
      </div>
    </section>

      {/* Strategic Pillar 3: Personality Development & Soft skills */}
      <section id="pillar-softskills" style={{ scrollMarginTop: '76px' }} className="py-[40px] border-b border-slate-200 max-w-7xl mx-auto px-[16px] sm:px-[24px] lg:px-[32px]">
        <div className="text-center max-w-3xl mx-auto mb-[32px] space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Strategic Pillar 3</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-black text-slate-900">Personality Development &amp; Soft skills</h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">&ldquo;Master high-stakes communication, leadership dynamics, emotional intelligence, and executive presence to lead in any room.&rdquo;</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[20px]">
          {[
            {
              num: '01',
              title: 'Presentation Skill',
              desc: 'Storyboarding, slide economy, narrative pacing, persuasive rhetoric, and dynamic vocal projection to capture attention and influence decisions.',
              bullets: ['Executive Pitch Structuring', 'Handling Tough Q&A Sessions'],
              cta: 'Join Presentation Lab',
              track: 'Presentation Skill'
            },
            {
              num: '02',
              title: 'Mock Interview Labs',
              desc: 'Rigorous 1-on-1 simulated interviews with recorded video playback. Drill technical deep dives, behavioral STAR questions, and stress-testing.',
              bullets: ['STAR Behavioral Framework Drills', 'Recorded Video Playback Diagnostics'],
              cta: 'Book Mock Interview Slot',
              track: 'Mock Interview Labs'
            },
            {
              num: '03',
              title: 'Group Discussion (GD) Prep',
              desc: 'Master structured interventions, topic framing, consensus moderation, socio-economic debates, and assertiveness without aggression.',
              bullets: ['Spontaneous Extempore Debates', 'Panel Moderation & Summaries'],
              cta: 'Join GD Cohort',
              track: 'Group Discussion (GD) Prep'
            },
            {
              num: '04',
              title: 'Professional Presence',
              desc: 'Executive business communication, corporate attire, workplace ethics, digital etiquette on LinkedIn, and cross-cultural demeanor.',
              bullets: ['Executive Poise & Demeanor', 'Corporate Networking Agility'],
              cta: 'Master Presence',
              track: 'Professional Presence'
            }
          ].map((card) => (
            <article
              key={card.num}
              className="bg-white border border-slate-200 rounded-3xl shadow-sm hover:shadow-xl hover:border-emerald-400 transition-all duration-200 group flex flex-col overflow-hidden"
            >
              <header className="px-[18px] pt-[16px] pb-[12px] bg-slate-50/70 border-b border-slate-100 flex items-center gap-[10px]">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs flex-shrink-0">
                  {card.num}
                </div>
                <h3 className="font-serif font-bold text-[16px] text-slate-900 leading-snug mb-0">
                  {card.title}
                </h3>
              </header>

              <div className="px-[18px] py-[14px] flex-1 flex flex-col gap-[12px]">
                <p className="text-[12px] text-slate-600 leading-[1.55] mb-0">
                  {card.desc}
                </p>
                <div className="px-[12px] py-[10px] bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-700 space-y-[4px] mt-auto">
                  {card.bullets.map((b) => (
                    <div key={b} className="truncate">• {b}</div>
                  ))}
                </div>
              </div>

              <footer className="px-[18px] py-[12px] bg-slate-50/70 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onOpenConsultation('Personality Development & Soft skills', card.track)}
                  className="sqa-card-btn bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 whitespace-nowrap"
                >
                  <span>{card.cta}</span>
                  <span className="font-bold transition-transform duration-200 group-hover:translate-x-1">→</span>
                </button>
              </footer>
            </article>
          ))}
        </div>
      </section>

      {/* Strategic Pillar 4: Corporate Internship & placement support */}
      <section id="pillar-placements" style={{ scrollMarginTop: '76px' }} className="py-[40px] border-b border-slate-200 max-w-7xl mx-auto px-[16px] sm:px-[24px] lg:px-[32px]">
        <div className="text-center max-w-3xl mx-auto mb-[32px] space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-teal">Strategic Pillar 4</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-black text-slate-900">Corporate Internship &amp; placement support</h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">&ldquo;Move seamlessly from preparation to performance with curated corporate exposure, live internship pipelines, and dedicated placement support.&rdquo;</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-[16px]">
          {[
            {
              num: '01',
              title: 'Aptitude & Reasoning',
              desc: 'Quantitative aptitude, logical deduction, data interpretation, and speed math drills to ace primary recruitment filter rounds.',
              cta: 'Practice Drills',
              onClick: () => onOpenConsultation('Corporate Internship & placement support', 'Aptitude & Reasoning')
            },
            {
              num: '02',
              title: 'Domain Specific Knowledge',
              desc: 'Core functional competencies tailored for specific roles: Financial analysis, Marketing tech stacks, Full-stack coding, and HR operations.',
              cta: 'Deep Dive',
              onClick: () => onOpenConsultation('Corporate Internship & placement support', 'Domain Specific Knowledge')
            },
            {
              num: '03',
              title: 'Resume & Portfolio Studio',
              desc: 'ATS keyword architecture, CAR (Context-Action-Result) impact bullets, GitHub code repositories, and online portfolio audits.',
              cta: 'Audit Resume',
              onClick: () => onOpenConsultation('Corporate Internship & placement support', 'Resume & Portfolio Studio')
            },
            {
              num: '04',
              title: 'Profile Matching',
              desc: 'Algorithmic candidate profiling matching verified skills, certifications, and target compensation against employer vacancies.',
              cta: 'Submit Profile',
              onClick: () => onOpenApply('Profile Matching Intake')
            },
            {
              num: '05',
              title: 'Interview Facilitation',
              desc: 'Direct HR liaison, candidate pitching to hiring managers, dedicated interview scheduling, and post-interview feedback coordination.',
              cta: 'Connect to HR',
              onClick: () => onOpenApply('Interview Facilitation Scheduling')
            }
          ].map((card) => (
            <article
              key={card.num}
              className="bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-lg hover:border-brand-teal transition-all duration-200 group flex flex-col overflow-hidden"
            >
              <header className="px-[16px] pt-[14px] pb-[12px] bg-slate-50/70 border-b border-slate-100 flex items-center gap-[10px]">
                <div className="w-8 h-8 rounded-xl bg-brand-teal/20 text-brand-teal flex items-center justify-center font-bold text-xs flex-shrink-0">
                  {card.num}
                </div>
                <h3 className="font-serif font-bold text-[14px] text-slate-900 leading-snug mb-0">
                  {card.title}
                </h3>
              </header>

              <div className="px-[16px] py-[14px] flex-1">
                <p className="text-[11.5px] text-slate-500 font-medium leading-[1.55] mb-0">
                  {card.desc}
                </p>
              </div>

              <footer className="px-[16px] py-[12px] bg-slate-50/70 border-t border-slate-100">
                <button
                  type="button"
                  onClick={card.onClick}
                  className="sqa-card-btn py-[8px] px-[12px] whitespace-nowrap bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
                >
                  <span>{card.cta}</span>
                  <span className="font-bold transition-transform duration-200 group-hover:translate-x-1">→</span>
                </button>
              </footer>
            </article>
          ))}
        </div>
      </section>

      {/* Current Opening (Active Jobs - Company details strictly hidden) */}
      <CurrentOpeningsSection onOpenApply={onOpenApply} />

      {/* Strategic Pillar 5: Start-up & Market Research */}
      <section id="pillar-startup" style={{ scrollMarginTop: '76px' }} className="py-[40px] border-b border-slate-200 max-w-7xl mx-auto px-[16px] sm:px-[24px] lg:px-[32px]">
        <div className="text-center max-w-3xl mx-auto mb-[32px] space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400">Strategic Pillar 5</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-black text-slate-900">Start-up &amp; Market Research</h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">&ldquo;Turn commercial concepts into validated ventures with deep customer discovery, competitive mapping, and real-world market intelligence.&rdquo;</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-[16px]">
          {[
            {
              phase: 'PHASE 01',
              title: 'Problem & Market Size',
              desc: 'Pain point qualification, TAM (Total Addressable), SAM (Serviceable), and SOM (Obtainable) sizing methodologies.'
            },
            {
              phase: 'PHASE 02',
              title: 'Customer Discovery',
              desc: 'Primary user interviewing, Mom Test validation, willingness-to-pay surveys, and buyer persona mapping.'
            },
            {
              phase: 'PHASE 03',
              title: 'Competitive Advantage',
              desc: 'Moat construction, perceptual positioning matrices, barrier to entry audits, and differentiated value propositions.'
            },
            {
              phase: 'PHASE 04',
              title: 'MVP & Validation',
              desc: 'No-code prototyping, smoke tests, rapid beta testing loops, early adopter retention, and iteration cadence.'
            },
            {
              phase: 'PHASE 05',
              title: 'Unit Economics & Pitch',
              desc: 'CAC, LTV, Gross Margins, runway calculation, financial projections, investor-ready pitch decks, and mock demo days.'
            }
          ].map((card) => (
            <article
              key={card.phase}
              className="bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-lg hover:border-amber-400 transition-all duration-200 flex flex-col overflow-hidden"
            >
              <header className="px-[16px] pt-[14px] pb-[10px] bg-slate-50/70 border-b border-slate-100 space-y-[3px]">
                <div className="font-mono text-[11px] font-bold text-amber-400">{card.phase}</div>
                <h4 className="font-serif font-bold text-slate-900 text-[14px] leading-snug mb-0">
                  {card.title}
                </h4>
              </header>
              <div className="px-[16px] py-[14px] flex-1">
                <p className="text-[11.5px] text-slate-500 font-medium leading-[1.55] mb-0">
                  {card.desc}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-[28px] text-center">
          <button
            type="button"
            onClick={() => onOpenConsultation('Start-up & Market Research', 'Venture Validation & Investor Pitch Clinic')}
            className="px-[28px] py-[13px] rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-sm shadow-md hover:shadow-xl transition-all duration-200 inline-flex items-center gap-2.5 border-0 cursor-pointer active:scale-[0.99]"
          >
            <span>Validate Your Venture with SQA Incubator</span>
            <span className="font-bold text-base transition-transform duration-200 group-hover:translate-x-1">→</span>
          </button>
        </div>
      </section>
    </>
  );
}
