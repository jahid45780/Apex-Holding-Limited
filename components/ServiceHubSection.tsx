'use client';

import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Upload,
} from 'lucide-react';
import { CAREER_CATEGORIES } from '@/lib/apex-data';
import { apiFetch } from '@/lib/api-client';
import {
  FALLBACK_DIVISIONS,
  FALLBACK_SETTINGS,
  type DynamicDivision,
  type DynamicWebsiteSettings,
} from '@/lib/public-data';
import { trackEvent } from '@/lib/tracking';

export type HubTab = 'partnership' | 'careers';

interface ServiceHubSectionProps {
  activeTab: HubTab;
  onTabChange: (tab: HubTab) => void;
  division: string;
  onDivisionChange: (division: string) => void;
  unit: string;
  onUnitChange: (unit: string) => void;
  prefilledProduct?: string;
  inquirySubmitted: boolean;
  onInquirySubmittedChange: (submitted: boolean) => void;
  settings?: DynamicWebsiteSettings;
  divisions?: DynamicDivision[];
}

interface InquiryErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  message?: string;
}

interface CareerErrors {
  candidateName?: string;
  candidateEmail?: string;
  category?: string;
  resume?: string;
}

const INQUIRY_TYPES = [
  'B2B Partnership',
  'Apparel / Textile Sourcing',
  'Frozen Seafood Export',
  'Specialty Chemicals / Agro',
  'Renewable Energy EPC',
  'Compliance / Audit',
  'General Corporate Inquiry',
];

export default function ServiceHubSection({
  activeTab,
  onTabChange,
  division,
  onDivisionChange,
  unit,
  onUnitChange,
  prefilledProduct = '',
  inquirySubmitted,
  onInquirySubmittedChange,
  settings = FALLBACK_SETTINGS,
  divisions = FALLBACK_DIVISIONS,
}: ServiceHubSectionProps) {
  // B2B Partnership Inquiry State
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [inquiryType, setInquiryType] = useState(INQUIRY_TYPES[0]);
  const [interestedProduct, setInterestedProduct] = useState(unit || prefilledProduct);
  const [prevUnitProp, setPrevUnitProp] = useState(unit);
  const [prevPrefilledProp, setPrevPrefilledProp] = useState(prefilledProduct);

  if (unit !== prevUnitProp || prefilledProduct !== prevPrefilledProp) {
    setPrevUnitProp(unit);
    setPrevPrefilledProp(prefilledProduct);
    setInterestedProduct(unit || prefilledProduct);
  }
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);
  const [inquiryErrors, setInquiryErrors] = useState<InquiryErrors>({});
  const [inquiryApiError, setInquiryApiError] = useState('');
  const [inquiryLoading, setInquiryLoading] = useState(false);

  // Career Application State
  const [candidateName, setCandidateName] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [candidatePhone, setCandidatePhone] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [category, setCategory] = useState<string>(CAREER_CATEGORIES[5]);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [careerErrors, setCareerErrors] = useState<CareerErrors>({});
  const [careerApiError, setCareerApiError] = useState('');
  const [careerLoading, setCareerLoading] = useState(false);
  const [careerSubmitted, setCareerSubmitted] = useState(false);

  const validateEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  const validatePhone = (value: string) =>
    value.trim() === '' || /^[+\d\s()-]{7,20}$/.test(value.trim());

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInquiryApiError('');
    const errors: InquiryErrors = {};

    if (fullName.trim().length < 2) errors.fullName = 'Please enter your full name.';
    if (!validateEmail(email)) errors.email = 'Please enter a valid corporate email address.';
    if (!validatePhone(phone)) errors.phone = 'Please enter a valid phone number.';
    if (message.trim().length < 10) {
      errors.message = 'Please describe your sourcing, export, or partnership requirements (min 10 chars).';
    }

    setInquiryErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setInquiryLoading(true);
    try {
      const formData = new FormData();
      formData.append('fullName', fullName.trim());
      formData.append('companyName', companyName.trim());
      formData.append('email', email.trim());
      formData.append('phone', phone.trim());
      formData.append('country', country.trim());
      formData.append('inquiryType', inquiryType);
      formData.append('interestedDivision', unit ? `${division} — ${unit}` : division);
      formData.append('interestedProduct', interestedProduct.trim());
      formData.append('subject', subject.trim() || `${inquiryType}: ${division}`);
      formData.append('message', message.trim());
      if (attachmentFile) {
        formData.append('attachment', attachmentFile);
      }

      await apiFetch('/inquiries', {
        method: 'POST',
        body: formData,
        isFormData: true,
      });

      trackEvent('contact_form_submission', {
        division: division || 'General',
        inquiry_type: inquiryType,
      });
      onInquirySubmittedChange(true);
    } catch (err) {
      setInquiryApiError(
        err instanceof Error
          ? err.message
          : 'Unable to submit inquiry right now. Please try again.'
      );
    } finally {
      setInquiryLoading(false);
    }
  };

  const handleCareerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCareerApiError('');
    const errors: CareerErrors = {};

    if (candidateName.trim().length < 2) errors.candidateName = 'Please enter your full name.';
    if (!validateEmail(candidateEmail)) errors.candidateEmail = 'Please enter a valid email address.';
    if (!category) errors.category = 'Please select a job category.';
    if (!resumeFile) errors.resume = 'Please attach your CV / resume file (PDF or DOCX).';

    setCareerErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setCareerLoading(true);
    try {
      const formData = new FormData();
      formData.append('candidateName', candidateName.trim());
      formData.append('candidateEmail', candidateEmail.trim());
      formData.append('phone', candidatePhone.trim());
      formData.append('gender', gender);
      formData.append('category', category);
      if (resumeFile) {
        formData.append('resume', resumeFile);
        formData.append('resumeOriginalName', resumeFile.name);
      }

      await apiFetch('/career/apply', {
        method: 'POST',
        body: formData,
        isFormData: true,
      });

      trackEvent('career_application', { category });
      setCareerSubmitted(true);
    } catch (err) {
      setCareerApiError(
        err instanceof Error
          ? err.message
          : 'Unable to submit application right now. Please try again.'
      );
    } finally {
      setCareerLoading(false);
    }
  };

  const inputClassName =
    'mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-500 dark:focus:ring-sky-500';
  const labelClassName = 'block text-xs font-medium text-slate-700 dark:text-slate-300';

  return (
    <section
      id="contact"
      className="border-b border-slate-200 bg-white py-16 sm:py-20 dark:border-slate-800 dark:bg-slate-900"
    >
      <div id="careers" className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Head Office & Direct Channels */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wide text-sky-700 dark:text-sky-400">
              Corporate Services &amp; Talent Desk
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl [text-wrap:balance]">
              {settings.contactTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {settings.contactDescription}
            </p>

            {/* Head Office Directory */}
            <div className="mt-8 space-y-5 border-t border-slate-200 pt-6 text-sm dark:border-slate-800">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">Head Office</div>
                  <div className="mt-0.5 text-slate-600 dark:text-slate-300">{settings.officeAddress}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">Official Inquiries</div>
                  <div className="mt-0.5 flex flex-col gap-0.5">
                    {settings.emails.map((addr) => (
                      <a
                        key={addr}
                        href={`mailto:${addr}`}
                        className="inline-block text-sky-700 hover:underline dark:text-sky-400"
                      >
                        {addr}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">Telephone Directory</div>
                  <div className="mt-0.5 flex flex-col gap-0.5 font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    {settings.phones.map((num) => (
                      <a
                        key={num}
                        href={`tel:${num.replace(/[^+\d]/g, '')}`}
                        className="hover:text-slate-900 dark:hover:text-white"
                      >
                        {num}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">Office Hours</div>
                  <div className="mt-0.5 text-slate-600 dark:text-slate-300">{settings.workingHours}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Tabbed Service & Career Form */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-950">
              <div
                role="tablist"
                aria-label="Select inquiry or career workflow"
                className="inline-flex w-full sm:w-auto items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'partnership'}
                  onClick={() => onTabChange('partnership')}
                  className={`flex-1 sm:flex-initial min-h-[40px] rounded-md px-4 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    activeTab === 'partnership'
                      ? 'bg-slate-900 text-white dark:bg-sky-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                >
                  B2B Partnership Inquiry
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'careers'}
                  onClick={() => onTabChange('careers')}
                  className={`flex-1 sm:flex-initial min-h-[40px] rounded-md px-4 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    activeTab === 'careers'
                      ? 'bg-slate-900 text-white dark:bg-sky-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                >
                  Careers &amp; Resume Portal
                </button>
              </div>

              {activeTab === 'partnership' ? (
                inquirySubmitted ? (
                  <div className="mt-6 rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                          Partnership Inquiry Recorded
                        </h3>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                          Thank you, {fullName}. Your inquiry for{' '}
                          <span className="font-medium text-slate-900 dark:text-white">
                            {unit ? `${unit} (${division})` : division}
                          </span>{' '}
                          has been saved to our corporate inquiry desk.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            onInquirySubmittedChange(false);
                            setMessage('');
                            setSubject('');
                            setAttachmentFile(null);
                          }}
                          className="mt-4 inline-flex min-h-[40px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                        >
                          Submit Another Inquiry
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleInquirySubmit} noValidate className="mt-6 space-y-4">
                    {inquiryApiError && (
                      <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{inquiryApiError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="full-name" className={labelClassName}>
                          Full Name *
                        </label>
                        <input
                          id="full-name"
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="e.g., Tariq Rahman"
                          className={inputClassName}
                        />
                        {inquiryErrors.fullName && (
                          <p className="mt-1 text-xs text-red-700 dark:text-red-400">{inquiryErrors.fullName}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="organization" className={labelClassName}>
                          Company Name
                        </label>
                        <input
                          id="organization"
                          type="text"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          placeholder="e.g., Nordic Retail Sourcing"
                          className={inputClassName}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label htmlFor="corporate-email" className={labelClassName}>
                          Corporate Email *
                        </label>
                        <input
                          id="corporate-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@company.com"
                          className={inputClassName}
                        />
                        {inquiryErrors.email && (
                          <p className="mt-1 text-xs text-red-700 dark:text-red-400">{inquiryErrors.email}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="phone-number" className={labelClassName}>
                          Telephone
                        </label>
                        <input
                          id="phone-number"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+880 1XXX-XXXXXX"
                          className={inputClassName}
                        />
                        {inquiryErrors.phone && (
                          <p className="mt-1 text-xs text-red-700 dark:text-red-400">{inquiryErrors.phone}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="country-input" className={labelClassName}>
                          Country
                        </label>
                        <input
                          id="country-input"
                          type="text"
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                          placeholder="e.g., Germany / USA"
                          className={inputClassName}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="inquiry-type" className={labelClassName}>
                          Inquiry Type
                        </label>
                        <select
                          id="inquiry-type"
                          value={inquiryType}
                          onChange={(e) => setInquiryType(e.target.value)}
                          className={inputClassName}
                        >
                          {INQUIRY_TYPES.map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="division-select" className={labelClassName}>
                          Interested Division
                        </label>
                        <select
                          id="division-select"
                          value={division}
                          onChange={(e) => {
                            onDivisionChange(e.target.value);
                            onUnitChange('');
                            setInterestedProduct('');
                          }}
                          className={inputClassName}
                        >
                          {divisions.map((div) => (
                            <option key={div._id || div.slug} value={div.name}>
                              {div.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="unit-input" className={labelClassName}>
                          Interested Product / Subsidiary
                        </label>
                        <input
                          id="unit-input"
                          type="text"
                          value={interestedProduct}
                          onChange={(e) => {
                            setInterestedProduct(e.target.value);
                            onUnitChange(e.target.value);
                          }}
                          placeholder="e.g., GRS Knitwear or Apex Fashion Wear"
                          className={inputClassName}
                        />
                      </div>

                      <div>
                        <label htmlFor="inquiry-subject" className={labelClassName}>
                          Subject
                        </label>
                        <input
                          id="inquiry-subject"
                          type="text"
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          placeholder="e.g., Seasonal Knitwear OEM Inquiry"
                          className={inputClassName}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="inquiry-message" className={labelClassName}>
                        Sourcing / Partnership Brief *
                      </label>
                      <textarea
                        id="inquiry-message"
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share product lines, volume specifications, compliance requirements, or meeting availability..."
                        className={inputClassName}
                      />
                      {inquiryErrors.message && (
                        <p className="mt-1 text-xs text-red-700 dark:text-red-400">{inquiryErrors.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="inquiry-attachment" className={labelClassName}>
                        Optional Tech Pack / Specification File (PDF, DOC, JPG)
                      </label>
                      <label
                        htmlFor="inquiry-attachment"
                        className="mt-1.5 flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-2.5 text-xs text-slate-600 transition-colors hover:border-sky-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-sky-500"
                      >
                        <span className="inline-flex items-center gap-2 truncate">
                          <Upload className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                          <span className="truncate">
                            {attachmentFile?.name || 'Attach optional specification or RFx document'}
                          </span>
                        </span>
                        <span className="font-semibold text-sky-700 whitespace-nowrap shrink-0 dark:text-sky-400">
                          Browse
                        </span>
                        <input
                          id="inquiry-attachment"
                          type="file"
                          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
                          className="sr-only"
                          onChange={(e) => setAttachmentFile(e.target.files?.[0] || null)}
                        />
                      </label>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={inquiryLoading}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-sky-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-sky-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 dark:bg-sky-600 dark:hover:bg-sky-500"
                      >
                        {inquiryLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                        <span>{inquiryLoading ? 'Submitting...' : 'Send Corporate Inquiry'}</span>
                      </button>
                    </div>
                  </form>
                )
              ) : careerSubmitted ? (
                <div className="mt-6 rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                        Candidate Profile Received
                      </h3>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                        Thank you, {candidateName}. Your resume ({resumeFile?.name}) for{' '}
                        <span className="font-medium text-slate-900 dark:text-white">{category}</span> has been
                        registered for review by the Apex Holdings Human Resources team.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setCareerSubmitted(false);
                          setResumeFile(null);
                        }}
                        className="mt-4 inline-flex min-h-[40px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                      >
                        Submit Another Application
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCareerSubmit} noValidate className="mt-6 space-y-4">
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    The people across our factories and offices have driven our growth since 1980.
                    Submit your profile across any of our 14 core functional departments.
                  </p>

                  {careerApiError && (
                    <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{careerApiError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="candidate-name" className={labelClassName}>
                        Candidate Full Name *
                      </label>
                      <input
                        id="candidate-name"
                        type="text"
                        value={candidateName}
                        onChange={(e) => setCandidateName(e.target.value)}
                        placeholder="Your full name"
                        className={inputClassName}
                      />
                      {careerErrors.candidateName && (
                        <p className="mt-1 text-xs text-red-700 dark:text-red-400">{careerErrors.candidateName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="candidate-email" className={labelClassName}>
                        Email Address *
                      </label>
                      <input
                        id="candidate-email"
                        type="email"
                        value={candidateEmail}
                        onChange={(e) => setCandidateEmail(e.target.value)}
                        placeholder="you@example.com"
                        className={inputClassName}
                      />
                      {careerErrors.candidateEmail && (
                        <p className="mt-1 text-xs text-red-700 dark:text-red-400">{careerErrors.candidateEmail}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label htmlFor="candidate-phone" className={labelClassName}>
                        Phone
                      </label>
                      <input
                        id="candidate-phone"
                        type="tel"
                        value={candidatePhone}
                        onChange={(e) => setCandidatePhone(e.target.value)}
                        placeholder="+880 1XXX-XXXXXX"
                        className={inputClassName}
                      />
                    </div>

                    <div>
                      <label htmlFor="job-category" className={labelClassName}>
                        Job Category *
                      </label>
                      <select
                        id="job-category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className={inputClassName}
                      >
                        {CAREER_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                      {careerErrors.category && (
                        <p className="mt-1 text-xs text-red-700 dark:text-red-400">{careerErrors.category}</p>
                      )}
                    </div>

                    <div>
                      <span className={labelClassName}>Gender</span>
                      <div className="mt-1.5 flex items-center gap-2">
                        {(['Male', 'Female'] as const).map((option) => (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setGender(option)}
                            aria-pressed={gender === option}
                            className={`flex-1 min-h-[42px] rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                              gender === option
                                ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600'
                                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                            }`}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="resume-upload" className={labelClassName}>
                      Attach Resume / CV (PDF or DOCX) *
                    </label>
                    <label
                      htmlFor="resume-upload"
                      className="mt-1.5 flex min-h-[56px] cursor-pointer items-center justify-between gap-3 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-3 text-xs text-slate-600 transition-colors hover:border-sky-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-sky-500"
                    >
                      <span className="inline-flex items-center gap-2 truncate">
                        <Upload className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                        <span className="truncate">
                          {resumeFile?.name || 'Choose CV file from your device'}
                        </span>
                      </span>
                      <span className="font-semibold text-sky-700 whitespace-nowrap shrink-0 dark:text-sky-400">
                        Browse
                      </span>
                      <input
                        id="resume-upload"
                        type="file"
                        accept=".pdf,.doc,.docx"
                        className="sr-only"
                        onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                      />
                    </label>
                    {careerErrors.resume && (
                      <p className="mt-1 text-xs text-red-700 dark:text-red-400">{careerErrors.resume}</p>
                    )}
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={careerLoading}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-sky-700 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 dark:bg-sky-600 dark:hover:bg-sky-500"
                    >
                      {careerLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                      <span>{careerLoading ? 'Submitting...' : 'Submit Application'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
