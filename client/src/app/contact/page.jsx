'use client';

import React, { useState } from 'react';
import PublicLayout from '../../components/sqa/PublicLayout';
import api from '../../services/api';
import { toast } from 'react-toastify';
import {
  MapPin,
  Phone,
  Mail,
  Globe,
  Clock,
  Send,
  CheckCircle2,
  Building2
} from 'lucide-react';

export default function PublicContactPage() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    website_hp: '' // Honeypot spam trap
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [lastSubmittedKey, setLastSubmittedKey] = useState('');
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Spam honeypot check
    if (formData.website_hp) {
      setSubmitted(true);
      return;
    }

    const { fullName, email, phone, subject, message } = formData;
    if (!fullName.trim() || !email.trim() || !phone.trim() || !subject.trim() || !message.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    const dedupeKey = `${email.trim().toLowerCase()}|${subject.trim().toLowerCase()}|${message.trim().toLowerCase()}`;
    if (dedupeKey === lastSubmittedKey) {
      toast.info('Your enquiry has already been submitted.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/sqa/leads', {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        serviceCategory: 'Contact Enquiry',
        subStream: subject.trim(),
        goals: message.trim()
      });

      setLastSubmittedKey(dedupeKey);
      setSubmitted(true);
      toast.success('Thank you! Your enquiry has been sent to our team.');
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
        website_hp: ''
      });
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit enquiry. Please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      {({ config }) => {
        const contact = config?.contact || {};
        const socials = contact.social_links || {};

        return (
          <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            {/* Header */}
            <div className="text-center max-w-3xl mx-auto space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-teal">
                Get In Touch
              </span>
              <h1 className="text-3xl sm:text-4xl font-serif font-black text-slate-900 mb-0">
                Contact {(contact.org_name || 'Success Quest Academy').replace(/Success Quest Recruitment(?:\s*&\s*Placement Portal)?/i, 'Success Quest Academy')}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mb-0">
                {contact.description}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Dynamic Contact Information */}
              <div className="lg:col-span-5 space-y-5">
                <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-teal-50 text-brand-teal flex items-center justify-center">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-serif font-bold text-slate-900 mb-0">
                        {(contact.org_name || 'Success Quest Academy').replace(/Success Quest Recruitment(?:\s*&\s*Placement Portal)?/i, 'Success Quest Academy')}
                      </h2>
                      <p className="text-xs text-slate-500 mb-0">Official Support &amp; Placement Desk</p>
                    </div>
                  </div>

                  <div className="space-y-4 text-xs text-slate-700 pt-2 border-t border-slate-100">
                    {contact.address && (
                      <div className="flex items-start gap-3">
                        <MapPin className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold text-slate-900">Office Address</div>
                          <div className="text-slate-600">{contact.address}</div>
                        </div>
                      </div>
                    )}

                    {contact.email && (
                      <div className="flex items-start gap-3">
                        <Mail className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold text-slate-900">Email</div>
                          <a
                            href={`mailto:${contact.email}`}
                            className="text-teal-700 hover:underline no-underline"
                          >
                            {contact.email}
                          </a>
                        </div>
                      </div>
                    )}

                    {(contact.phone || contact.alt_phone) && (
                      <div className="flex items-start gap-3">
                        <Phone className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold text-slate-900">Phone</div>
                          {contact.phone && (
                            <a
                              href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                              className="block text-slate-600 hover:text-teal-700 no-underline"
                            >
                              {contact.phone}
                            </a>
                          )}
                          {contact.alt_phone && (
                            <a
                              href={`tel:${contact.alt_phone.replace(/\s+/g, '')}`}
                              className="block text-slate-600 hover:text-teal-700 no-underline"
                            >
                              {contact.alt_phone} (Alt)
                            </a>
                          )}
                        </div>
                      </div>
                    )}

                    {contact.working_hours && (
                      <div className="flex items-start gap-3">
                        <Clock className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold text-slate-900">Working Hours</div>
                          <div className="text-slate-600">{contact.working_hours}</div>
                        </div>
                      </div>
                    )}

                    {contact.website_url && (
                      <div className="flex items-start gap-3">
                        <Globe className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold text-slate-900">Website</div>
                          <a
                            href={contact.website_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-teal-700 hover:underline no-underline break-all"
                          >
                            {contact.website_url}
                          </a>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Social Links */}
                  {Object.values(socials).some(Boolean) && (
                    <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                      {Object.entries(socials)
                        .filter(([, url]) => Boolean(url))
                        .map(([name, url]) => (
                          <a
                            key={name}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-700 text-[11px] font-bold capitalize no-underline transition"
                          >
                            {name}
                          </a>
                        ))}
                    </div>
                  )}
                </div>

                {/* Optional Google Maps Embed */}
                {contact.maps_url && (
                  <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm h-64">
                    <iframe
                      src={contact.maps_url}
                      title="Office Location Map"
                      className="w-full h-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                )}
              </div>

              {/* Right: Contact Enquiry Form */}
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
                <h2 className="text-xl font-serif font-bold text-slate-900 mb-1">
                  Send Us an Enquiry
                </h2>
                <p className="text-xs text-slate-500 mb-5">
                  Have questions about job drives, employer partnerships, or training? Fill out the form below.
                </p>

                {submitted && (
                  <div className="mb-5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>
                      Your enquiry has been recorded! Our team will reach out to you shortly.
                    </span>
                  </div>
                )}

                {error && (
                  <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  {/* Honeypot field hidden from human users */}
                  <input
                    type="text"
                    name="website_hp"
                    value={formData.website_hp}
                    onChange={(e) => setFormData((p) => ({ ...p, website_hp: e.target.value }))}
                    tabIndex={-1}
                    autoComplete="off"
                    className="hidden"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        value={formData.fullName}
                        onChange={(e) => setFormData((p) => ({ ...p, fullName: e.target.value }))}
                        placeholder="e.g. Aarav Sharma"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 outline-none focus:border-teal-600"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                        placeholder="aarav@example.com"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 outline-none focus:border-teal-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        minLength={7}
                        value={formData.phone}
                        onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                        placeholder="+91 98765 43210"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 outline-none focus:border-teal-600"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Subject *</label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        value={formData.subject}
                        onChange={(e) => setFormData((p) => ({ ...p, subject: e.target.value }))}
                        placeholder="e.g. Employer Partnership / Placement Support"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 outline-none focus:border-teal-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Message *</label>
                    <textarea
                      rows={5}
                      required
                      minLength={5}
                      value={formData.message}
                      onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
                      placeholder="Write your message or hiring inquiry here..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 outline-none focus:border-teal-600"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto px-7 py-3 rounded-xl bg-brand-teal hover:brightness-110 text-white font-bold text-xs shadow-md transition inline-flex items-center justify-center gap-2 border-0 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? 'Sending...' : 'Submit Enquiry'}</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        );
      }}
    </PublicLayout>
  );
}
