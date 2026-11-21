import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Clock } from 'lucide-react';
import { isValidEmail } from '../../utils/format';
import { Button } from '../ui/Button';

interface ContactPageProps {
  onNotify: (type: 'success' | 'error' | 'info', title: string, message: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNotify }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Plan & Storage Inquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (fullName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 12) {
      setFormError('Please include a brief message (at least 12 characters).');
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      onNotify(
        'success',
        'Inquiry recorded',
        'Thank you for contacting Aleesha Cloud. Our team will follow up at your email address.'
      );
    }, 450);
  };

  return (
    <div className="bg-gradient-to-br from-slate-50 to-slate-100">
      <section className="saas-hero-mesh border-b border-slate-200/80 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-indigo-700 tracking-tight">Contact Us</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Questions about storage plans, security, or team onboarding?
          </h1>
          <p className="mt-3 text-base text-slate-600 max-w-2xl">
            Send our support and solutions team a direct message. We respond to all inquiries within
            one business day.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 bg-white border-t-4 border-indigo-500 saas-surface-interactive rounded-2xl">
              <div className="flex items-start gap-3.5">
                <span className="p-3 rounded-full bg-indigo-100 text-indigo-600 shrink-0">
                  <Mail className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Support & Billing</h2>
                  <p className="mt-1 text-sm text-slate-600">support@aleeshacloud.com</p>
                </div>
              </div>
            </div>

            <div className="p-6 bg-white border-t-4 border-blue-500 saas-surface-interactive rounded-2xl">
              <div className="flex items-start gap-3.5">
                <span className="p-3 rounded-full bg-blue-100 text-blue-600 shrink-0">
                  <Clock className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Response Hours</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Monday – Friday, 08:00 – 18:00 UTC
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 bg-white border-t-4 border-violet-500 saas-surface-interactive rounded-2xl">
              <div className="flex items-start gap-3.5">
                <span className="p-3 rounded-full bg-violet-100 text-violet-600 shrink-0">
                  <MapPin className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Cloud Operations</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Multi-region Supabase storage architecture with strict tenant isolation.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="saas-surface bg-white border-t-4 border-indigo-500 rounded-2xl p-6 sm:p-8">
              {submitted ? (
                <div className="py-10 text-center">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h2 className="mt-4 text-xl font-bold text-slate-900">Message Received</h2>
                  <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                    We have captured your inquiry for <span className="font-medium">{email}</span>.
                    For live automated ticket routing, connect your Supabase Edge Function in Step 2.
                  </p>
                  <Button
                    className="mt-6"
                    variant="secondary"
                    onClick={() => {
                      setSubmitted(false);
                      setMessage('');
                    }}
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="contact-name" className="block text-sm font-medium text-slate-800">
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Aleesha Naveed"
                        className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="block text-sm font-medium text-slate-800">
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-topic" className="block text-sm font-medium text-slate-800">
                      Inquiry Topic
                    </label>
                    <select
                      id="contact-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    >
                      <option>Plan & Storage Inquiry</option>
                      <option>Silver / Gold Team Upgrade</option>
                      <option>Security & Row Level Isolation</option>
                      <option>Technical Support</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-sm font-medium text-slate-800">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your team size, storage requirements, or question..."
                      className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    />
                  </div>

                  {formError && (
                    <p className="text-sm text-red-600 font-medium" role="alert">
                      {formError}
                    </p>
                  )}

                  <Button type="submit" loading={submitting} size="lg">
                    Send Message
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
