import { useState } from 'react';
import {
  AlertCircle,
  Check,
  Clock,
  Copy,
  HeartHandshake,
  Info,
  LifeBuoy,
  Mail,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { RouteState } from '../types';
import { SITE_CONFIG } from '../data/siteConfig';
import { ASSETS } from '../data/assets';
import { CommunityBanner } from '../components/CommunityBanner';

interface FindSupportPageProps {
  onNavigate: (route: RouteState) => void;
}

interface FormState {
  preferredName: string;
  contactMethod: 'email' | 'phone' | 'whatsapp';
  contactValue: string;
  supportTopic: string;
  format: 'online' | 'in-person' | 'either';
  generalNote: string;
  consent: boolean;
}

const INITIAL_FORM: FormState = {
  preferredName: '',
  contactMethod: 'email',
  contactValue: '',
  supportTopic: 'General emotional support',
  format: 'online',
  generalNote: '',
  consent: false,
};

export function FindSupportPage({ onNavigate }: FindSupportPageProps) {
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'preview' | 'sent' | 'error'>('idle');

  const isFormConfigured = Boolean(SITE_CONFIG.integrations.specialistFormEndpoint.trim());

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.founder.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.preferredName.trim()) {
      next.preferredName = 'Please enter a preferred first name or nickname.';
    }
    const cv = form.contactValue.trim();
    if (!cv) {
      next.contactValue = 'Please provide a safe way to reach you.';
    } else if (form.contactMethod === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cv)) {
      next.contactValue = 'Please enter a valid email address.';
    } else if (form.contactMethod !== 'email' && cv.replace(/\D/g, '').length < 7) {
      next.contactValue = 'Please include a valid phone/WhatsApp number with area or country code.';
    }
    if (!form.consent) {
      next.consent = 'Please confirm that you consent to be contacted once a service is available.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    // Never pretend a booking or transmission occurred when no real backend is connected
    if (!isFormConfigured) {
      setStatus('preview');
      return;
    }

    setStatus('submitting');
    try {
      const res = await fetch(SITE_CONFIG.integrations.specialistFormEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Request failed');
      setStatus('sent');
      setForm(INITIAL_FORM);
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <section className="glass-header-band">
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-12 sm:px-6 sm:pb-14 sm:pt-16 lg:px-8">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9A5533]">
            <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
            Find Support &amp; Talk to a Specialist
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-medium tracking-tight text-[#1C2A24] sm:text-5xl">
            Honest, transparent paths to real human support.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#46584F]">
            Asking for help is a strong step. We believe in being completely straightforward about
            what is available today, what is still coming soon, and where to turn right now if you
            need urgent or professional care.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Urgent banner first so distressed visitors see it immediately */}
        <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-[#E8C9C4] bg-[#FBF1EF]/94 p-6 backdrop-blur-md shadow-[0_14px_34px_-24px_rgba(140,59,54,0.3)] sm:flex-row sm:items-center sm:p-7">
          <div className="flex items-start gap-3.5">
            <LifeBuoy className="mt-0.5 h-6 w-6 shrink-0 text-[#8C3B36]" aria-hidden="true" />
            <div>
              <h2 className="font-sans text-base font-semibold text-[#5A2421]">
                Need urgent help or feeling unsafe right now?
              </h2>
              <p className="mt-1 text-sm text-[#6B3330]">
                Please contact your country’s local emergency services, go to the nearest hospital,
                reach out to someone you trust, or browse verified global crisis directories.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'urgent-help' })}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#8C3B36] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#732F2B]"
          >
            Go to Urgent Help
          </button>
        </div>

        {/* 1. TALK DIRECTLY WITH THE FOUNDER (Free online / $10 in person) */}
        <section
          aria-labelledby="founder-talk-heading"
          className="glass-card overflow-hidden rounded-[2rem]"
        >
          <div className="grid lg:grid-cols-12">
            <div className="aspect-[16/10] bg-[#ECE3D4] lg:col-span-5 lg:aspect-auto">
              <img
                src={ASSETS.twoCupsTea.src}
                alt={ASSETS.twoCupsTea.alt}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-7 sm:p-10 lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5E6DC] px-3 py-1 text-xs font-semibold text-[#7A3F21]">
                Available Now · Peer Listening (Not Therapy)
              </span>
              <h2 id="founder-talk-heading" className="mt-3 text-3xl font-medium text-[#1F2D27]">
                Talk directly with the CalmaraHealth founder
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#46574F] sm:text-base">
                Because licensed therapists are not yet available through CalmaraHealth, you are
                welcome to reach out directly to our founder if you want a warm, non-judgmental
                person to quickly chat with or meet up and talk things through.
              </p>

              {/* Transparent fee cards */}
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#C6DDD0] bg-[#F2F7F4] p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#2E5744]">
                    Talking Online
                  </p>
                  <p className="mt-1 font-display text-3xl font-medium text-[#1F2D27]">
                    Completely Free
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#3F544A]">
                    No charge ($0) for a friendly, supportive conversation online — just send an
                    email to suggest a time.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E5D3C4] bg-[#FAF4EC] p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8E4B2B]">
                    Meet Up in Person
                  </p>
                  <p className="mt-1 font-display text-3xl font-medium text-[#1F2D27]">Only $10</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#574236]">
                    Meet face-to-face in a safe, public daytime space to talk when you want real-world
                    human company and a listening ear.
                  </p>
                </div>
              </div>

              {/* Contact actions */}
              <div className="mt-6 rounded-2xl border border-[#E5DFD2] bg-[#FAF8F4] p-4 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#54665D]">
                  Direct contact email
                </p>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
                  <a
                    href={`mailto:${SITE_CONFIG.founder.email}`}
                    className="inline-flex items-center gap-2 font-display text-xl font-medium text-[#1F2D27] hover:text-[#2E5744] hover:underline underline-offset-4 break-all"
                  >
                    <Mail className="h-5 w-5 shrink-0 text-[#3B6E57]" aria-hidden="true" />
                    {SITE_CONFIG.founder.email}
                  </a>
                  <button
                    type="button"
                    onClick={() => void copyEmail()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D4CFC2] bg-white px-4 py-2 text-xs font-semibold text-[#2E4239] transition-colors hover:bg-[#EFEBE2]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#2E5744]" aria-hidden="true" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy email
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  <a
                    href={`mailto:${SITE_CONFIG.founder.email}?subject=CalmaraHealth%20%E2%80%94%20Free%20Online%20Chat%20Request&body=Hi%2C%0A%0AI%27d%20love%20to%20arrange%20a%20free%20online%20chat.%20My%20preferred%20name%20is%20_____%20and%20some%20times%20that%20work%20for%20me%20are%20_____.`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#3B6E57] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2E5744]"
                  >
                    Email for free online chat
                  </a>
                  <a
                    href={`mailto:${SITE_CONFIG.founder.email}?subject=CalmaraHealth%20%E2%80%94%20%2410%20In-Person%20Meetup%20Request&body=Hi%2C%0A%0AI%27d%20like%20to%20ask%20about%20a%20%2410%20in-person%20meetup%20in%20a%20public%20location.%20My%20preferred%20name%20is%20_____%20and%20my%20general%20area%2Favailability%20is%20_____.`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1F2D27] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#31453C]"
                  >
                    Email for $10 in-person meetup
                  </a>
                </div>
              </div>

              {/* Editable location/hours placeholders */}
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#596B62]">
                <span className="inline-flex items-center gap-1.5 italic">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#9A5533]" aria-hidden="true" />
                  {SITE_CONFIG.founder.locationPlaceholder}
                </span>
                <span className="inline-flex items-center gap-1.5 italic">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-[#3B6E57]" aria-hidden="true" />
                  {SITE_CONFIG.founder.responseTimePlaceholder}
                </span>
              </div>

              {/* Clear safety & non-therapy disclosure */}
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#E6DCD0] bg-[#FAF4EC]/75 p-4 text-xs leading-relaxed text-[#4E3C31]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#9A5533]" aria-hidden="true" />
                <p>
                  <strong className="font-semibold text-[#1F2D27]">Important boundaries &amp; safety:</strong>{' '}
                  Conversations with the founder are <strong>informal peer listening</strong> — not
                  licensed therapy, counseling, medical advice, diagnosis, or crisis intervention.
                  Please do not send sensitive medical records by email. For in-person meetups,
                  always meet in a <strong>well-lit public daytime place</strong> (like a café),
                  tell a trusted friend or family member where you are going, and if you are{' '}
                  <strong>under 18</strong>, please include a parent or legal guardian before
                  meeting in person.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. TALK TO A SPECIALIST — THERAPISTS COMING SOON */}
        <section
          aria-labelledby="specialist-heading"
          className="grid gap-10 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <div className="glass-card rounded-3xl p-6 sm:p-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2EDF3] px-3.5 py-1 text-xs font-semibold text-[#234354]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Therapists: Coming Soon
            </span>
            <h2 id="specialist-heading" className="mt-3 text-3xl font-medium text-[#1F2D27]">
              Talk to a Specialist
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#46574F] sm:text-base">
              <strong className="font-semibold text-[#1F2D27]">
                Professional therapist connections are coming soon.
              </strong>{' '}
              If you need support now, please contact a qualified provider or use the verified
              urgent-support resources listed here.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#52655C]">
              To earn your trust, we do not display placeholder therapist profiles, invented
              availability, fake reviews, unverified qualifications, or simulated booking
              confirmations. When vetted, licensed professionals join CalmaraHealth, they will be
              listed transparently right here.
            </p>
            </div>

            <div className="glass-card-sage mt-6 rounded-3xl p-5 text-xs leading-relaxed text-[#384F44]">
              <p className="font-semibold text-[#1F2D27]">
                Admin-editable verified local services
              </p>
              <p className="mt-1 text-[#52665C]">
                Until therapist connections launch, administrators can publish verified local
                clinics and directories in <code className="rounded bg-white px-1">src/data/siteConfig.ts</code>:
              </p>
              <ul className="mt-3 space-y-2.5">
                {SITE_CONFIG.localServicesPlaceholder.map((svc) => (
                  <li key={svc.name} className="rounded-xl bg-white/85 p-3">
                    <p className="font-medium italic text-[#40544A]">{svc.name}</p>
                    <p className="mt-0.5 text-[11px] text-[#63756C]">{svc.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Future Specialist Request Form */}
          <div className="glass-card rounded-[2rem] p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFEAE0] pb-4">
              <div>
                <h3 className="text-2xl font-medium text-[#1F2D27]">
                  Future specialist interest form
                </h3>
                <p className="mt-1 text-xs text-[#54665D]">
                  {isFormConfigured
                    ? 'Connected to our secure inquiry handler.'
                    : 'Form preview — not yet connected to a live secure backend.'}
                </p>
              </div>
              <span className="rounded-full bg-[#F3EFE6] px-3 py-1 text-[11px] font-semibold text-[#5C6D64]">
                {isFormConfigured ? 'Live' : 'Not yet connected'}
              </span>
            </div>

            {!isFormConfigured && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#DCE5EB] bg-[#F1F6F9] p-4 text-xs leading-relaxed text-[#354B57]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6980]" aria-hidden="true" />
                <p>
                  This form is designed and ready to connect to a secure server later. Submitting it
                  right now will <strong>not</strong> send your details over the internet or confirm
                  an appointment. To reach someone today, please email{' '}
                  <a
                    href={`mailto:${SITE_CONFIG.founder.email}`}
                    className="font-semibold underline underline-offset-2"
                  >
                    {SITE_CONFIG.founder.email}
                  </a>{' '}
                  or contact a verified local provider.
                </p>
              </div>
            )}

            {status === 'preview' ? (
              <div
                className="mt-6 rounded-3xl border border-[#D4E2DA] bg-[#F2F7F4] p-6"
                role="status"
                aria-live="polite"
              >
                <p className="font-display text-xl font-medium text-[#1F2D27]">
                  Thanks for checking in — no data was sent yet
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#3D5248]">
                  Professional therapist connections are coming soon, and this form is not yet
                  linked to a live secure backend, so your details stayed strictly on this page and
                  were not stored or booked.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#3D5248]">
                  If you would like support right now, please contact a qualified local provider,
                  visit our{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'urgent-help' })}
                    className="font-semibold text-[#8C3B36] underline underline-offset-4"
                  >
                    Urgent Help resources
                  </button>
                  , or email{' '}
                  <a
                    href={`mailto:${SITE_CONFIG.founder.email}`}
                    className="font-semibold text-[#2E5744] underline underline-offset-4"
                  >
                    {SITE_CONFIG.founder.email}
                  </a>{' '}
                  for a peer conversation.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus('idle')}
                  className="mt-5 rounded-full border border-[#C6DDD0] bg-white px-5 py-2 text-xs font-semibold text-[#224033] hover:bg-[#FAF8F4]"
                >
                  Return to form
                </button>
              </div>
            ) : status === 'sent' ? (
              <div
                className="mt-6 rounded-3xl border border-[#B8D5C5] bg-[#EBF4EE] p-6"
                role="status"
                aria-live="polite"
              >
                <p className="font-display text-xl font-medium text-[#1F2D27]">
                  Thank you — your interest was recorded
                </p>
                <p className="mt-2 text-sm text-[#385044]">
                  This is not an appointment confirmation or crisis response. If you need support
                  before hearing back, please contact a qualified provider or visit Urgent Help.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus('idle')}
                  className="mt-4 rounded-full bg-[#3B6E57] px-5 py-2 text-xs font-semibold text-white"
                >
                  Submit another note
                </button>
              </div>
            ) : (
              <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 space-y-5">
                {status === 'error' && (
                  <div
                    className="flex items-start gap-2 rounded-2xl border border-[#E8C9C4] bg-[#FBF1EF] p-3.5 text-xs text-[#6B2D2A]"
                    role="alert"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <p>Something went wrong submitting the form. Please try again later or email us directly.</p>
                  </div>
                )}

                <div>
                  <label htmlFor="pref-name" className="block text-sm font-medium text-[#1F2D27]">
                    Preferred name <span className="text-[#8C3B36]">*</span>
                  </label>
                  <p className="mt-0.5 text-xs text-[#62746B]">
                    A first name or nickname is completely fine — no need for your full legal name.
                  </p>
                  <input
                    id="pref-name"
                    type="text"
                    value={form.preferredName}
                    onChange={(e) => setForm({ ...form, preferredName: e.target.value })}
                    aria-invalid={Boolean(errors.preferredName)}
                    className="mt-1.5 w-full rounded-2xl border border-[#D4CFC2] bg-[#FAF8F4] px-4 py-3 text-sm text-[#1F2D27] focus:border-[#3B6E57] focus:bg-white"
                  />
                  {errors.preferredName && (
                    <p className="mt-1 text-xs font-medium text-[#8C3B36]" role="alert">
                      {errors.preferredName}
                    </p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-12">
                  <div className="sm:col-span-5">
                    <label htmlFor="contact-method" className="block text-sm font-medium text-[#1F2D27]">
                      Safe contact method <span className="text-[#8C3B36]">*</span>
                    </label>
                    <select
                      id="contact-method"
                      value={form.contactMethod}
                      onChange={(e) =>
                        setForm({ ...form, contactMethod: e.target.value as FormState['contactMethod'] })
                      }
                      className="mt-1.5 w-full rounded-2xl border border-[#D4CFC2] bg-[#FAF8F4] px-4 py-3 text-sm text-[#1F2D27] focus:border-[#3B6E57] focus:bg-white"
                    >
                      <option value="email">Email</option>
                      <option value="phone">Phone call / SMS</option>
                      <option value="whatsapp">WhatsApp</option>
                    </select>
                  </div>

                  <div className="sm:col-span-7">
                    <label htmlFor="contact-value" className="block text-sm font-medium text-[#1F2D27]">
                      {form.contactMethod === 'email' ? 'Email address' : 'Phone / WhatsApp number'}{' '}
                      <span className="text-[#8C3B36]">*</span>
                    </label>
                    <input
                      id="contact-value"
                      type={form.contactMethod === 'email' ? 'email' : 'tel'}
                      value={form.contactValue}
                      onChange={(e) => setForm({ ...form, contactValue: e.target.value })}
                      placeholder={
                        form.contactMethod === 'email' ? 'you@example.com' : '+263 / +27 …'
                      }
                      aria-invalid={Boolean(errors.contactValue)}
                      className="mt-1.5 w-full rounded-2xl border border-[#D4CFC2] bg-[#FAF8F4] px-4 py-3 text-sm text-[#1F2D27] focus:border-[#3B6E57] focus:bg-white"
                    />
                    {errors.contactValue && (
                      <p className="mt-1 text-xs font-medium text-[#8C3B36]" role="alert">
                        {errors.contactValue}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="support-topic" className="block text-sm font-medium text-[#1F2D27]">
                      General area of interest
                    </label>
                    <select
                      id="support-topic"
                      value={form.supportTopic}
                      onChange={(e) => setForm({ ...form, supportTopic: e.target.value })}
                      className="mt-1.5 w-full rounded-2xl border border-[#D4CFC2] bg-[#FAF8F4] px-4 py-3 text-sm text-[#1F2D27] focus:border-[#3B6E57] focus:bg-white"
                    >
                      <option>General emotional support</option>
                      <option>Stress, worry, or overwhelm</option>
                      <option>Low mood or grief</option>
                      <option>Relationships or family</option>
                      <option>Trauma-informed support</option>
                      <option>Not sure yet — just exploring</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="support-format" className="block text-sm font-medium text-[#1F2D27]">
                      Preferred format
                    </label>
                    <select
                      id="support-format"
                      value={form.format}
                      onChange={(e) =>
                        setForm({ ...form, format: e.target.value as FormState['format'] })
                      }
                      className="mt-1.5 w-full rounded-2xl border border-[#D4CFC2] bg-[#FAF8F4] px-4 py-3 text-sm text-[#1F2D27] focus:border-[#3B6E57] focus:bg-white"
                    >
                      <option value="online">Online / video or voice</option>
                      <option value="in-person">In-person (when available locally)</option>
                      <option value="either">Either works</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="general-note" className="block text-sm font-medium text-[#1F2D27]">
                    Brief general request (optional)
                  </label>
                  <p className="mt-0.5 text-xs text-[#62746B]">
                    Please keep this brief and avoid unnecessary sensitive medical or personal
                    details.
                  </p>
                  <textarea
                    id="general-note"
                    rows={3}
                    maxLength={400}
                    value={form.generalNote}
                    onChange={(e) => setForm({ ...form, generalNote: e.target.value })}
                    placeholder="e.g., Please notify me when affordable online counselors become available."
                    className="mt-1.5 w-full resize-none rounded-2xl border border-[#D4CFC2] bg-[#FAF8F4] px-4 py-3 text-sm text-[#1F2D27] focus:border-[#3B6E57] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="flex items-start gap-3 text-xs leading-relaxed text-[#3D4F47]">
                    <input
                      type="checkbox"
                      checked={form.consent}
                      onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                      className="mt-0.5 h-4 w-4 rounded border-[#BFC7C1] accent-[#3B6E57]"
                    />
                    <span>
                      I consent to be contacted via the safe method above once a verified specialist
                      connection service is launched. I understand this form is not for emergencies
                      and does not book a therapist today. <span className="text-[#8C3B36]">*</span>
                    </span>
                  </label>
                  {errors.consent && (
                    <p className="mt-1 text-xs font-medium text-[#8C3B36]" role="alert">
                      {errors.consent}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="inline-flex items-center gap-2 rounded-full bg-[#3B6980] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2D5266] disabled:opacity-50"
                >
                  <Users className="h-4 w-4" aria-hidden="true" />
                  {status === 'submitting'
                    ? 'Sending…'
                    : isFormConfigured
                    ? 'Request notification'
                    : 'Preview submission (not yet connected)'}
                </button>
              </form>
            )}
          </div>
        </section>

        {/* Community */}
        <CommunityBanner />
      </div>
    </div>
  );
}
