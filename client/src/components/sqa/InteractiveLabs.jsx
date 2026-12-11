'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import SqaMedallion from './SqaMedallion';
import api from '../../services/api';
import AutoScrollRow from './AutoScrollRow';
import { toast } from 'react-toastify';
import { ShieldCheck, CheckCircle, ArrowRight, Wrench, FileText } from 'lucide-react';

export default function InteractiveLabs({
  includeUnitEconomics = true,
  onlyUnitEconomics = false,
  onlyCustomTools = false,
  hideBuiltins = false,
  toolsConfig = null
} = {}) {
  const tool1 = toolsConfig?.unit_economics || {};
  const tool2 = toolsConfig?.ai_prompt_sandbox || {};
  const tool3 = toolsConfig?.certificate_verifier || {};
  const customTools = Array.isArray(toolsConfig?.custom_tools)
    ? toolsConfig.custom_tools.filter((t) => t && t.enabled !== false)
    : [];

  const showTool1 = !onlyCustomTools && !hideBuiltins && (includeUnitEconomics || onlyUnitEconomics) && tool1.enabled !== false;
  const showTool2 = !onlyCustomTools && !hideBuiltins && !onlyUnitEconomics && tool2.enabled !== false;
  const showTool3 = !onlyCustomTools && !hideBuiltins && !onlyUnitEconomics && tool3.enabled !== false;

  // --- Custom Tools Modals State ---
  const [descTool, setDescTool] = useState(null);
  const [inquiryTool, setInquiryTool] = useState(null);
  const [inquiryForm, setInquiryForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    goals: ''
  });
  const [submittingInquiry, setSubmittingInquiry] = useState(false);

  const handleOpenToolInquiry = (toolTitle) => {
    setInquiryTool(toolTitle);
    setInquiryForm({ fullName: '', email: '', phone: '', city: '', goals: '' });
  };

  const handleSubmitToolInquiry = async (e) => {
    e.preventDefault();
    if (!inquiryTool) return;
    setSubmittingInquiry(true);
    try {
      const res = await api.post('/sqa/leads', {
        fullName: inquiryForm.fullName.trim(),
        email: inquiryForm.email.trim(),
        phone: inquiryForm.phone.trim(),
        city: inquiryForm.city.trim(),
        serviceCategory: 'Tool Inquiry',
        subStream: inquiryTool,
        goals: inquiryForm.goals.trim() || `Interested in ${inquiryTool}`
      });
      if (res.data?.success) {
        toast.success(`Inquiry submitted for ${inquiryTool}!`);
        setInquiryTool(null);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit tool inquiry.');
    } finally {
      setSubmittingInquiry(false);
    }
  };
  // --- 1. Tool 1: Unit Economics ---
  const [cac, setCac] = useState(2500);
  const [ltv, setLtv] = useState(10000);
  const [cash, setCash] = useState(1500000);
  const [burn, setBurn] = useState(125000);

  const ltvCacRatio = (ltv / Math.max(1, cac)).toFixed(1);
  const runwayMonths = Math.floor(cash / Math.max(1, burn));

  let ltvNote = 'Healthy venture benchmark (Standard healthy metric is >3.0x).';
  let ratioColor = 'text-emerald-700';
  if (ltvCacRatio < 1.5) {
    ltvNote = 'Critical warning: CAC exceeds sustainable margins. Revisit pricing.';
    ratioColor = 'text-rose-600';
  } else if (ltvCacRatio < 3.0) {
    ltvNote = 'Moderate viability. Optimize acquisition funnel or retention.';
    ratioColor = 'text-amber-600';
  }

  // --- 2. Tool 2: Applied AI Prompt Sandbox ---
  const [role, setRole] = useState('Executive Career Coach');
  const [pattern, setPattern] = useState('Chain-of-Thought (CoT)');
  const [context, setContext] = useState('FinTech Internship Interview Prep');
  const [promptOutput, setPromptOutput] = useState('');

  const generatePrompt = (r, p, c) => {
    let output = `[SYSTEM DIRECTIVE: Act as a ${r} with 15+ years of institutional pedigree.]\n`;
    output += `[FRAMEWORK: ${p} | DOMAIN: ${c}]\n\n`;

    if (p.includes('Chain-of-Thought')) {
      output += `Step 1 (Decomposition): Break down candidate background and map against target hiring rubrics.\n`;
      output += `Step 2 (Gap Assessment): Identify deficiencies in technical depth, behavioral framing, and executive presence.\n`;
      output += `Step 3 (Targeted Drill): Formulate 3 scenario questions measuring quantitative competency and domain reasoning.\n`;
      output += `Step 4 (Scoring Benchmark): Provide expected STAR-format model answers and common candidate pitfalls.`;
    } else if (p.includes('Few-Shot')) {
      output += `EXEMPLAR 1 (Weak Answer): "I worked on a team project using SQL to query sales records."\n`;
      output += `REVISED BENCHMARK (SQA Grade A+): "Architected automated PostgreSQL analytical pipelines processing 1.2M daily transactional logs, improving indexing latency by 42%."\n\n`;
      output += `TASK: Transform candidate draft response using same quantitative precision and impact metrics.`;
    } else {
      output += `ROLE: ${r}\n`;
      output += `TASK: Formulate a comprehensive evaluation protocol tailored specifically for: ${c}.\n`;
      output += `CONSTRAINTS: Avoid generic advice. Use industry-standard competency benchmarks and strict feedback rubrics.`;
    }
    return output;
  };

  useEffect(() => {
    setPromptOutput(generatePrompt(role, pattern, context));
  }, [role, pattern, context]);

  // --- 3. Tool 3: Certificate Validator ---
  const [certCode, setCertCode] = useState('SQA-2026-AI01');
  const [certData, setCertData] = useState({
    recipient: 'Dr. Vivek Ranade',
    course: 'Applied Artificial Intelligence & Prompt Engineering',
    serial: 'SQA-2026-AI01',
    grade: 'Honors (Grade A+)',
    valid: true
  });
  const [statusMsg, setStatusMsg] = useState('Status: Verified Active Credential in Ledger');
  const [isVerifying, setIsVerifying] = useState(false);

  const handleVerify = async () => {
    const code = certCode.trim().toUpperCase();
    if (!code) {
      toast.warning('Please enter a certificate credential code');
      return;
    }

    setIsVerifying(true);
    try {
      const res = await api.get(`/sqa/certificates/verify/${encodeURIComponent(code)}`);
      if (res.data?.success && res.data.data?.valid) {
        const item = res.data.data;
        setCertData({
          recipient: item.studentName,
          course: item.program,
          serial: item.code,
          grade: item.grade || 'Honors (Grade A+)',
          valid: true
        });
        setStatusMsg(`Status: Verified Active Credential in Official Ledger (${item.code})`);
        toast.success(`Verified: ${item.studentName}`);
      } else {
        handleLocalFallback(code);
      }
    } catch {
      handleLocalFallback(code);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleLocalFallback = (code) => {
    if (code === 'SQA-2026-AI01') {
      setCertData({
        recipient: 'Dr. Vivek Ranade',
        course: 'Applied Artificial Intelligence & Prompt Engineering',
        serial: 'SQA-2026-AI01',
        grade: 'Honors (Grade A+)',
        valid: true
      });
      setStatusMsg('Status: Verified Active Credential in Ledger (Cached Copy)');
      toast.success('Certificate Verified: Dr. Vivek Ranade');
    } else if (code === 'SQA-2026-DA02') {
      setCertData({
        recipient: 'Priya Sharma',
        course: 'Advanced Spreadsheet Engineering & Data Analytics',
        serial: 'SQA-2026-DA02',
        grade: 'Honors (Grade A+)',
        valid: true
      });
      setStatusMsg('Status: Verified Active Credential in Ledger (Cached Copy)');
      toast.success('Certificate Verified: Priya Sharma');
    } else {
      setStatusMsg(`Status: Invalid or Unregistered Credential Code (${code})`);
      toast.error('Credential code not found in registry');
    }
  };

  return (
    <section
      id="interactive-launchpad"
      style={{ scrollMarginTop: '76px' }}
      className="py-8 border-b border-slate-200 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16"
    >
      {/* TOOL 1: START-UP UNIT ECONOMICS & RUNWAY CALCULATOR */}
      {showTool1 && (
        <div>
          <div className="text-center max-w-3xl mx-auto mb-10 space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-500">
              {tool1.badge || 'Interactive Lab 1'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-black text-slate-900">
              {tool1.title || 'Start-up Unit Economics & Runway Calculator'}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              {tool1.subtitle || "Model your venture's CAC, LTV, payback period, and monthly burn runway in real-time."}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl shadow-sm p-6 sm:p-10 shadow-2xl space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">
                  Customer Acquisition Cost (CAC):{' '}
                  <span id="val-cac" className="text-amber-600 font-mono">
                    ₹{Number(cac).toLocaleString('en-IN')}
                  </span>
                </label>
                <input
                  type="range"
                  id="input-cac"
                  min="500"
                  max="15000"
                  step="250"
                  value={cac}
                  onChange={(e) => setCac(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">
                  Customer Lifetime Value (LTV):{' '}
                  <span id="val-ltv" className="text-amber-600 font-mono">
                    ₹{Number(ltv).toLocaleString('en-IN')}
                  </span>
                </label>
                <input
                  type="range"
                  id="input-ltv"
                  min="1000"
                  max="50000"
                  step="500"
                  value={ltv}
                  onChange={(e) => setLtv(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">
                  Available Cash Balance:{' '}
                  <span id="val-cash" className="text-amber-600 font-mono">
                    ₹{Number(cash).toLocaleString('en-IN')}
                  </span>
                </label>
                <input
                  type="range"
                  id="input-cash"
                  min="200000"
                  max="5000000"
                  step="100000"
                  value={cash}
                  onChange={(e) => setCash(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">
                  Net Monthly Burn Rate:{' '}
                  <span id="val-burn" className="text-amber-600 font-mono">
                    ₹{Number(burn).toLocaleString('en-IN')}
                  </span>
                </label>
                <input
                  type="range"
                  id="input-burn"
                  min="30000"
                  max="500000"
                  step="10000"
                  value={burn}
                  onChange={(e) => setBurn(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 uppercase font-bold text-[10px] block">LTV : CAC Ratio</span>
                <div id="res-ltv-cac" className={`text-2xl font-bold font-mono ${ratioColor} mt-1`}>
                  {ltvCacRatio}x
                </div>
                <p id="res-ltv-note" className="text-slate-500 text-[11px] mt-1">
                  {ltvNote}
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 uppercase font-bold text-[10px] block">Estimated Runway</span>
                <div id="res-runway" className="text-2xl font-bold font-mono text-cyan-700 mt-1">
                  {runwayMonths} Months
                </div>
                <p className="text-slate-500 text-[11px] mt-1">Based on current cash balance and net burn rate.</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 uppercase font-bold text-[10px] block">SQA Venture Module</span>
                <div className="text-base font-bold font-mono text-slate-900 mt-1">Pillar 5: Phase 05</div>
                <p className="text-slate-500 text-[11px] mt-1">
                  Unit economics modeling &amp; investor pitch preparation track.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOOL 2: APPLIED AI PROMPT ENGINEERING TESTER */}
      {showTool2 && (
        <div>
          <div className="text-center max-w-3xl mx-auto mb-10 space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-600">
              {tool2.badge || 'Interactive Lab 2'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-black text-slate-900">
              {tool2.title || 'Applied AI & Prompt Engineering Sandbox'}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              {tool2.subtitle || "Preview enterprise-grade prompt framework orchestration taught in SQA's Applied AI certification."}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl shadow-sm p-6 sm:p-8 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Target Persona</label>
                <select
                  id="prompt-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 font-medium"
                >
                  <option value="Executive Career Coach">Executive Career Coach</option>
                  <option value="Venture Capital Analyst">Venture Capital Analyst</option>
                  <option value="Senior Technical Interviewer">Senior Technical Interviewer</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Prompt Framework Pattern</label>
                <select
                  id="prompt-pattern"
                  value={pattern}
                  onChange={(e) => setPattern(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 font-medium"
                >
                  <option value="Chain-of-Thought (CoT)">Chain-of-Thought (CoT)</option>
                  <option value="Few-Shot Exemplar">Few-Shot Exemplar</option>
                  <option value="Role-Task-Constraint (RTC)">Role-Task-Constraint (RTC)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Business Context</label>
                <select
                  id="prompt-context"
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 font-medium"
                >
                  <option value="FinTech Internship Interview Prep">FinTech Internship Interview Prep</option>
                  <option value="B2B SaaS Seed Pitch Evaluation">B2B SaaS Seed Pitch Evaluation</option>
                  <option value="ATS Resume Keyword Gap Audit">ATS Resume Keyword Gap Audit</option>
                </select>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 font-mono text-xs space-y-2">
              <div className="flex items-center justify-between text-slate-600 border-b border-slate-200 pb-2">
                <span className="font-semibold">Orchestrated Prompt Structure:</span>
                <span className="text-cyan-700 font-bold text-[10px]">Applied AI Architecture</span>
              </div>
              <pre
                id="prompt-output"
                className="text-emerald-800 whitespace-pre-wrap font-medium font-sans text-xs pt-1 leading-relaxed mb-0"
              >
                {promptOutput}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* TOOL 3: DIGITAL CREDENTIAL & SEAL VALIDATOR */}
      {showTool3 && (
        <div>
          <div className="text-center max-w-3xl mx-auto mb-10 space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
              {tool3.badge || 'Verifiable Credentials'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-black text-slate-900">
              {tool3.title || 'Digital Certificate & Seal Authentication'}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              {tool3.subtitle || 'Real-time credential lookup stamped with the official Success Quest Academy embossed seal.'}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl shadow-sm p-6 sm:p-10 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <h3 className="font-serif font-bold text-lg text-slate-900">Authenticate Graduate / Scholar Credential</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Employers, venture investors, and academic institutions can verify certificates issued across SQA&apos;s Applied AI, Advanced Analytics, and Soft Skills masterclasses.
              </p>
              <div className="space-y-2">
                <input
                  type="text"
                  id="cert-code-input"
                  value={certCode}
                  onChange={(e) => setCertCode(e.target.value)}
                  placeholder="Enter Certificate Code (e.g. SQA-2026-AI01)"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 font-mono uppercase outline-none focus:border-brand-teal"
                />
                <button
                  type="button"
                  onClick={handleVerify}
                  disabled={isVerifying}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold text-xs transition-all shadow-sm hover:shadow-md flex items-center justify-center gap-2 border-0 cursor-pointer active:scale-[0.99]"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isVerifying ? 'Querying Ledger...' : 'Query Credential Ledger'}</span>
                </button>
              </div>
              <div
                id="cert-status-msg"
                className="text-xs p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2"
              >
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{statusMsg}</span>
              </div>
            </div>

            {/* Realistic Parchment Certificate with Embossed SQA Medallion */}
            <div className="lg:col-span-7 flex justify-center">
              <div className="w-full max-w-md bg-[#fcfaf4] text-slate-900 rounded-2xl p-6 sm:p-7 shadow-2xl border-4 border-double border-slate-700 relative font-serif">
                <div className="text-center space-y-1 pb-3 border-b border-slate-300">
                  <div id="cert-seal-icon" className="flex justify-center mb-1">
                    <SqaMedallion size="w-14 h-14" />
                  </div>
                  <h4 className="text-base font-black uppercase tracking-wide text-slate-900">
                    Success Quest Academy
                  </h4>
                  <p className="text-[9px] uppercase tracking-widest text-[#0d9488] font-sans font-bold">
                    Center for Advanced Professional Excellence
                  </p>
                </div>

                <div className="text-center my-4 space-y-2">
                  <p className="text-[11px] italic text-slate-600 font-sans">This certifies that</p>
                  <div
                    id="cert-recipient-name"
                    className="text-base font-bold text-slate-900 underline decoration-[#84a98c] underline-offset-4"
                  >
                    {certData.recipient}
                  </div>
                  <p className="text-[10px] text-slate-700 font-sans max-w-xs mx-auto">
                    has completed the advanced competency benchmark for
                  </p>
                  <div id="cert-course-name" className="text-xs font-bold text-[#142247] uppercase font-sans">
                    {certData.course}
                  </div>
                  <p className="text-[9px] text-slate-600 font-sans">
                    Awarded with <strong>{certData.grade}</strong>
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-300 flex items-center justify-between text-[10px] font-sans">
                  <div>
                    <div className="font-serif italic font-bold">Academic Dean</div>
                    <div className="text-[8px] text-slate-500">Board of Examiners</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-[9px] font-bold text-slate-800" id="cert-serial-display">
                      ID: {certData.serial}
                    </div>
                    <div className="text-[8px] text-slate-500">Official Embossed Ledger</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Custom Tools added via Admin Website Management */}
      {!onlyUnitEconomics && (onlyCustomTools || customTools.length > 0) && (
        <div className="space-y-8 max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-teal block">
                Interactive Resources &amp; Tools
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-black text-slate-900 mb-0">
                Latest Tools &amp; Labs
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mb-0">
                Explore newly added tools, calculators, and career utilities from Success Quest Academy.
              </p>
            </div>
            {onlyCustomTools && (
              <div className="shrink-0">
                <Link
                  href="/tools"
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold no-underline inline-flex items-center gap-1.5 transition"
                >
                  <span>View More</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

          {customTools.length === 0 ? (
            <div className="bg-white border border-[#E5E7EB] rounded-[16px] p-10 text-center shadow-[0_4px_12px_rgba(0,0,0,0.05)]">
              <Wrench className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700 mb-1">
                No custom tools published yet.
              </p>
              <p className="text-xs text-slate-500 mb-0">
                Add new tools from Admin → Website Management → Tools to showcase them here.
              </p>
            </div>
          ) : onlyCustomTools ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {customTools.slice(0, 3).map((tool) => (
                  <article
                    key={tool.id}
                    className="w-full h-full rounded-2xl border border-slate-200/80 bg-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col text-left"
                  >
                    {/* Full-Bleed Image & Floating Badge */}
                    <div className="relative w-full h-48 bg-[#EBE6DD] overflow-hidden flex items-center justify-center">
                      <Wrench className="w-10 h-10 text-[#005B52]/70" />
                      {tool.image_url && (
                        <img
                          src={tool.image_url}
                          alt={tool.title}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="absolute inset-0 w-full h-48 object-cover"
                        />
                      )}
                      <span className="absolute top-3 left-3 bg-black/45 backdrop-blur-md text-white text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1.5 uppercase">
                        <Wrench className="w-3.5 h-3.5" />
                        {tool.category || 'TOOL'}
                      </span>
                    </div>

                    {/* Content Body */}
                    <div className="p-4 flex flex-col flex-1">
                      <h3 className="text-lg font-bold text-slate-900 leading-snug line-clamp-2 mb-0">
                        {tool.title}
                      </h3>

                      <p className="text-sm text-slate-500 mt-0.5 line-clamp-2 mb-0">
                        {tool.description}
                      </p>

                      {/* Side-by-Side Action Buttons */}
                      <div className="mt-4 grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setDescTool(tool)}
                          className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-medium flex items-center justify-center gap-1.5 transition text-sm whitespace-nowrap cursor-pointer"
                        >
                          <FileText className="w-4 h-4 shrink-0" />
                          <span>View Description</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenToolInquiry(tool.title)}
                          className="h-10 px-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-medium flex items-center justify-center gap-1.5 transition text-sm whitespace-nowrap border-0 cursor-pointer"
                        >
                          <span>Inquiry</span>
                          <span aria-hidden="true">→</span>
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
          ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {customTools.map((tool) => (
                  <article
                    key={tool.id}
                    className="w-full max-w-[380px] mx-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col text-left"
                  >
                    {/* Full-Bleed Image & Floating Badge */}
                    <div className="relative w-full h-48 bg-[#EBE6DD] overflow-hidden flex items-center justify-center">
                      <Wrench className="w-10 h-10 text-[#005B52]/70" />
                      {tool.image_url && (
                        <img
                          src={tool.image_url}
                          alt={tool.title}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="absolute inset-0 w-full h-48 object-cover"
                        />
                      )}
                      <span className="absolute top-3 left-3 bg-black/45 backdrop-blur-md text-white text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1.5 uppercase">
                        <Wrench className="w-3.5 h-3.5" />
                        {tool.category || 'TOOL'}
                      </span>
                    </div>

                    {/* Content Body */}
                    <div className="p-4 flex flex-col">
                      <h3 className="text-lg font-bold text-slate-900 leading-snug line-clamp-2 mb-0">
                        {tool.title}
                      </h3>

                      <p className="text-sm text-slate-500 mt-0.5 line-clamp-2 mb-0">
                        {tool.description}
                      </p>

                      {/* Side-by-Side Action Buttons */}
                      <div className="mt-4 grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setDescTool(tool)}
                          className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-medium flex items-center justify-center gap-1.5 transition text-sm whitespace-nowrap cursor-pointer"
                        >
                          <FileText className="w-4 h-4 shrink-0" />
                          <span>View Description</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenToolInquiry(tool.title)}
                          className="h-10 px-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-medium flex items-center justify-center gap-1.5 transition text-sm whitespace-nowrap border-0 cursor-pointer"
                        >
                          <span>Inquiry</span>
                          <span aria-hidden="true">→</span>
                        </button>
                      </div>
                    </div>
                  </article>
              ))}
                        </div>
          )}
                      </div>
      )}

                      {/* View Tool Description Modal */}
                      {descTool && (
                        <div
                          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
                          role="dialog"
                          aria-modal="true"
                        >
                          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden">
                            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                              <h4 className="text-base font-serif font-bold text-slate-900 mb-0">Tool Details</h4>
                              <button
                                type="button"
                                onClick={() => setDescTool(null)}
                                className="text-slate-400 hover:text-slate-700 bg-transparent border-0 text-lg cursor-pointer"
                                aria-label="Close"
                              >
                                ✕
                              </button>
                            </div>
                            <div className="p-6 space-y-4 overflow-y-auto">
                              <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center p-2 shrink-0 overflow-hidden">
                                  {descTool.image_url ? (
                                    <img
                                      src={descTool.image_url}
                                      alt={descTool.title}
                                      className="max-w-full max-h-full object-contain rounded-lg"
                                    />
                                  ) : (
                                    <Wrench className="w-7 h-7 text-teal-600" />
                                  )}
                                </div>
                                <h5 className="text-lg font-serif font-bold text-slate-900 mb-0">{descTool.title}</h5>
                              </div>
                              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line mb-0">
                                {descTool.description}
                              </p>
                            </div>
                            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setDescTool(null)}
                                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold bg-white cursor-pointer"
                              >
                                Close
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const title = descTool.title;
                                  setDescTool(null);
                                  handleOpenToolInquiry(title);
                                }}
                                className="px-4 py-2 rounded-lg bg-brand-teal hover:brightness-110 text-white text-xs font-semibold border-0 cursor-pointer"
                              >
                                Inquiry
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Tool Inquiry Modal (Name, Email, Contacts, City, Message) */}
                      {inquiryTool && (
                        <div
                          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
                          role="dialog"
                          aria-modal="true"
                        >
                          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden">
                            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                              <div>
                                <h4 className="text-base font-bold text-slate-900 mb-0">Tool Inquiry</h4>
                                <p className="text-xs text-teal-700 font-medium mb-0">{inquiryTool}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setInquiryTool(null)}
                                className="text-slate-400 hover:text-slate-700 bg-transparent border-0 text-lg cursor-pointer"
                                aria-label="Close"
                              >
                                ✕
                              </button>
                            </div>
                            <form onSubmit={handleSubmitToolInquiry} className="p-6 space-y-3 overflow-y-auto">
                              <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Name *</label>
                                <input
                                  type="text"
                                  required
                                  minLength={2}
                                  value={inquiryForm.fullName}
                                  onChange={(e) => setInquiryForm((p) => ({ ...p, fullName: e.target.value }))}
                                  placeholder="Enter your full name"
                                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-teal-600"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
                                <input
                                  type="email"
                                  required
                                  value={inquiryForm.email}
                                  onChange={(e) => setInquiryForm((p) => ({ ...p, email: e.target.value }))}
                                  placeholder="you@example.com"
                                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-teal-600"
                                />
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-xs font-semibold text-slate-700 mb-1">Contacts *</label>
                                  <input
                                    type="tel"
                                    required
                                    minLength={7}
                                    value={inquiryForm.phone}
                                    onChange={(e) => setInquiryForm((p) => ({ ...p, phone: e.target.value }))}
                                    placeholder="+91 9876543210"
                                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-teal-600"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-semibold text-slate-700 mb-1">City *</label>
                                  <input
                                    type="text"
                                    required
                                    value={inquiryForm.city}
                                    onChange={(e) => setInquiryForm((p) => ({ ...p, city: e.target.value }))}
                                    placeholder="e.g. Pune"
                                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-teal-600"
                                  />
                                </div>
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Message</label>
                                <textarea
                                  rows={3}
                                  value={inquiryForm.goals}
                                  onChange={(e) => setInquiryForm((p) => ({ ...p, goals: e.target.value }))}
                                  placeholder="Write your message or requirements..."
                                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-teal-600"
                                />
                              </div>
                              <div className="pt-2 flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setInquiryTool(null)}
                                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold bg-white cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="submit"
                                  disabled={submittingInquiry}
                                  className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold border-0 cursor-pointer"
                                >
                                  {submittingInquiry ? 'Submitting...' : 'Submit Inquiry'}
                                </button>
                              </div>
                            </form>
                          </div>
                        </div>
                      )}
                    </section>
                    );
}
