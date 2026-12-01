'use client';

import React, { useRef, useState } from 'react';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { X, Send, Upload, FileText, Plus, Trash2 } from 'lucide-react';

const QUICK_SKILLS = [
  'JavaScript',
  'React',
  'Node.js',
  'Python',
  'Java',
  'SQL',
  'Excel',
  'Communication'
];

export default function ApplyModal({
  isOpen,
  onClose,
  targetRole = 'Placement Candidate Drive',
  onApplicationAdded
}) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState([]);
  const [resumeFile, setResumeFile] = useState(null);
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const addSkill = (raw) => {
    const cleaned = (raw || '').trim();
    if (!cleaned) return;
    if (skills.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      setSkillInput('');
      return;
    }
    if (skills.length >= 25) {
      toast.warning('You can add up to 25 skills.');
      return;
    }
    setSkills((prev) => [...prev, cleaned]);
    setSkillInput('');
  };

  const removeSkill = (skillToRemove) => {
    setSkills((prev) => prev.filter((s) => s !== skillToRemove));
  };

  const handleSkillKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addSkill(skillInput.replace(/,$/, ''));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedExts = ['.pdf', '.doc', '.docx'];
    const lowerName = file.name.toLowerCase();
    const hasValidExt = allowedExts.some((ext) => lowerName.endsWith(ext));

    if (!hasValidExt) {
      toast.error('Please upload a PDF, DOC, or DOCX resume file.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Resume file size must be 5 MB or less.');
      e.target.value = '';
      return;
    }

    setResumeFile(file);
  };

  const resetForm = () => {
    setFullName('');
    setEmail('');
    setPhone('');
    setSkillInput('');
    setSkills([]);
    setResumeFile(null);
    setPortfolioUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName || !email || !phone) {
      toast.warning('Please complete all required fields.');
      return;
    }

    // Include any unsubmitted text typed into the skill input
    const pendingSkill = skillInput.trim();
    const finalSkills =
      pendingSkill && !skills.some((s) => s.toLowerCase() === pendingSkill.toLowerCase())
        ? [...skills, pendingSkill]
        : skills;

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('fullName', fullName.trim());
      formData.append('email', email.trim());
      formData.append('phone', phone.trim());
      formData.append('serviceCategory', 'Corporate Internship & placement support');
      formData.append('targetRole', targetRole.trim());
      formData.append('experienceLevel', 'Fresher / Rising Professional');
      formData.append('skills', JSON.stringify(finalSkills));
      if (portfolioUrl.trim()) {
        formData.append('portfolioUrl', portfolioUrl.trim());
      }
      formData.append('statement', 'Direct SQA Candidate Application from Placement Desk');
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }

      await api.post('/sqa/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Application submitted to Corporate Placement Desk!');

      if (onApplicationAdded) {
        onApplicationAdded({
          fullName,
          email,
          phone,
          targetRole,
          skills: finalSkills
        });
      }

      resetForm();
      onClose();
    } catch (err) {
      console.error('Failed to submit application:', err);
      const errorMsg =
        err.response?.data?.message || 'Failed to submit application. Please try again.';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const suggestedSkills = QUICK_SKILLS.filter(
    (qs) => !skills.some((s) => s.toLowerCase() === qs.toLowerCase())
  );

  return (
    <div
      id="modal-apply"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 sm:p-8 relative shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-500 hover:text-slate-800 cursor-pointer"
          aria-label="Close application modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1 pr-6">
          <span className="text-[10px] font-bold uppercase tracking-wider text-brand-teal">
            Corporate Placement &amp; Internship Desk
          </span>
          <h3 id="apply-modal-title" className="font-serif font-bold text-lg text-slate-900 mb-0">
            {targetRole}
          </h3>
          <p className="text-xs text-slate-500 mb-0">
            Direct fast-track submission to 50+ hiring partner networks.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="text-slate-700 font-semibold block mb-1">Full Legal Name *</label>
            <input
              type="text"
              id="app-name"
              placeholder="e.g. Sahil Kulkarni"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 outline-none focus:border-brand-teal"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-slate-700 font-semibold block mb-1">Email Address *</label>
              <input
                type="email"
                id="app-email"
                placeholder="sahil@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 outline-none focus:border-brand-teal"
              />
            </div>

            <div>
              <label className="text-slate-700 font-semibold block mb-1">Phone / WhatsApp *</label>
              <input
                type="tel"
                id="app-phone"
                placeholder="+91 98221 44332"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 outline-none focus:border-brand-teal"
              />
            </div>
          </div>

          {/* Add Skills Section */}
          <div>
            <label className="text-slate-700 font-semibold block mb-1">
              Skills <span className="text-slate-400 font-normal">(Type &amp; press Enter or Add)</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                id="app-skills-input"
                placeholder="e.g. React, Python, SQL..."
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={handleSkillKeyDown}
                className="flex-grow bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 outline-none focus:border-brand-teal"
              />
              <button
                type="button"
                onClick={() => addSkill(skillInput)}
                className="px-3 py-2 rounded-xl bg-teal-50 text-teal-700 border border-teal-200 hover:bg-teal-100 font-bold flex items-center gap-1 transition cursor-pointer flex-shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            {/* Added Skill Tags */}
            {skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-600 text-white text-[11px] font-semibold"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="hover:text-teal-200 cursor-pointer leading-none"
                      aria-label={`Remove ${skill}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Quick Pick Suggestions */}
            {suggestedSkills.length > 0 && (
              <div className="flex flex-wrap items-center gap-1 mt-2">
                <span className="text-[10px] text-slate-400 mr-0.5">Quick add:</span>
                {suggestedSkills.slice(0, 6).map((qs) => (
                  <button
                    key={qs}
                    type="button"
                    onClick={() => addSkill(qs)}
                    className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-medium border border-slate-200 transition cursor-pointer"
                  >
                    + {qs}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Separate Upload Resume File Option */}
          <div>
            <label className="text-slate-700 font-semibold block mb-1">
              Upload Resume <span className="text-slate-400 font-normal">(PDF, DOC, DOCX • Max 5MB)</span>
            </label>
            <input
              ref={fileInputRef}
              type="file"
              id="app-resume-file"
              accept=".pdf,.doc,.docx"
              onChange={handleFileChange}
              className="hidden"
            />
            {!resumeFile ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-slate-300 hover:border-teal-500 bg-slate-50 hover:bg-teal-50/40 rounded-xl p-3.5 text-center transition cursor-pointer flex flex-col items-center gap-1"
              >
                <Upload className="w-4 h-4 text-teal-600" />
                <span className="font-semibold text-slate-700">Click to Upload Resume File</span>
                <span className="text-[10px] text-slate-400">Supports .pdf, .doc, .docx up to 5 MB</span>
              </button>
            ) : (
              <div className="flex items-center justify-between gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                  <div className="min-w-0">
                    <div className="font-semibold text-emerald-900 truncate">{resumeFile.name}</div>
                    <div className="text-[10px] text-emerald-700">
                      {(resumeFile.size / 1024).toFixed(1)} KB
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setResumeFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-100 transition cursor-pointer flex-shrink-0"
                  title="Remove uploaded resume"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Separate Portfolio / Profile Link */}
          <div>
            <label className="text-slate-700 font-semibold block mb-1">
              Portfolio / LinkedIn / GitHub URL <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <input
              type="url"
              id="app-portfolio"
              placeholder="https://linkedin.com/in/... or https://github.com/..."
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 outline-none focus:border-brand-teal"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 text-white font-bold text-xs shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{loading ? 'Submitting...' : 'Submit Placement Application'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
