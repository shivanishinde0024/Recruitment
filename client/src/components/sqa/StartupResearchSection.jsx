'use client';

import React from 'react';

const STARTUP_PHASES = [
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
];

export default function StartupResearchSection({ onOpenConsultation }) {
  return (
    <section
      id="pillar-startup"
      style={{ scrollMarginTop: '76px' }}
      className="py-[40px] border-b border-slate-200 max-w-7xl mx-auto px-[16px] sm:px-[24px] lg:px-[32px]"
    >
      <div className="text-center max-w-3xl mx-auto mb-[32px] space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
          Strategic Pillar 5
        </span>
        <h2 className="text-3xl sm:text-4xl font-serif font-black text-slate-900">
          Start-up &amp; Market Research
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 font-medium">
          &ldquo;Turn commercial concepts into validated ventures with deep customer discovery, competitive mapping, and real-world market intelligence.&rdquo;
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-[16px]">
        {STARTUP_PHASES.map((card) => (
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
          onClick={() =>
            onOpenConsultation &&
            onOpenConsultation('Start-up & Market Research', 'Venture Validation & Investor Pitch Clinic')
          }
          className="px-[28px] py-[13px] rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-sm shadow-md hover:shadow-xl transition-all duration-200 inline-flex items-center gap-2.5 border-0 cursor-pointer active:scale-[0.99]"
        >
          <span>Validate Your Venture with SQA Incubator</span>
          <span className="font-bold text-base transition-transform duration-200 group-hover:translate-x-1">
            →
          </span>
        </button>
      </div>
    </section>
  );
}
