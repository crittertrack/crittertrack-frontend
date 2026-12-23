import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  MapPin,
  Info,
  MessageCircle,
  Mail,
  ChevronDown,
} from 'lucide-react';

const TOPICS = [
  { value: 'general', label: 'General question' },
  { value: 'behaviour', label: 'Behaviour and temperament' },
  { value: 'health', label: 'Health and welfare' },
  { value: 'breeding', label: 'Breeding and genetics' },
  { value: 'care', label: 'Care and husbandry' },
  { value: 'collaboration', label: 'Collaboration' },
  { value: 'other', label: 'Something else' },
];

const fieldClass =
  'mt-1 w-full rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-dark-surface px-3 py-2.5 text-sm text-gray-800 dark:text-dark-text outline-none focus:border-primary';

function Field({ label, children, required = false }) {
  return (
    <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary">
      {label}{required && <span className="text-red-500"> *</span>}
      {children}
    </label>
  );
}

function TextInput({ label, required, ...props }) {
  return (
    <Field label={label} required={required}>
      <input
        {...props}
        required={required}
        className={fieldClass}
      />
    </Field>
  );
}

function TextArea({ label, required, rows = 3, ...props }) {
  return (
    <Field label={label} required={required}>
      <textarea
        {...props}
        rows={rows}
        required={required}
        className={`${fieldClass} resize-y`}
      />
    </Field>
  );
}

export default function Contact() {
  const { t } = useTranslation();
  const [topic, setTopic] = useState('');
  const [contactPreference, setContactPreference] = useState('Email');
  const [form, setForm] = useState({
    name: '',
    email: '',
    country: '',
    phone: '',
  });

  const updateForm = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const renderTopicFields = () => {
    switch (topic) {
      case 'behaviour':
        return (
          <div className="space-y-4">
            <TextInput label="Names or IDs of the mice" placeholder="e.g. Briar, Dante, CTC1234" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextInput label="Number of mice" type="number" min="1" placeholder="e.g. 4" />
              <Field label="Group composition">
                <select className={fieldClass} defaultValue="">
                  <option value="" disabled>Select...</option>
                  <option>Females</option>
                  <option>Males</option>
                  <option>Mixed group</option>
                  <option>Single mouse</option>
                </select>
              </Field>
              <TextInput label="Age(s), approximately" placeholder="e.g. 3–8 months" />
              <TextInput label="Enclosure dimensions" placeholder="e.g. 80 × 50 × 50 cm" />
            </div>
            <TextArea label="How are the mice housed together?" placeholder="Tell me about the group, introductions, enclosure layout and any relevant changes." />
            <TextArea label="What behaviour or concern would you like to ask about?" required placeholder="Describe what you have observed, when it happens and how often." />
          </div>
        );
      case 'health':
        return (
          <div className="space-y-4">
            <TextInput label="Names or IDs of the mice" placeholder="Which animal(s) is this about?" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextInput label="Age(s), approximately" placeholder="e.g. 6 months" />
              <Field label="Sex">
                <select className={fieldClass} defaultValue="">
                  <option value="" disabled>Select...</option>
                  <option>Female</option>
                  <option>Male</option>
                  <option>Multiple / mixed</option>
                  <option>Unknown</option>
                </select>
              </Field>
            </div>
            <TextArea label="What have you noticed?" required placeholder="Describe the signs or changes you have observed." />
            <TextInput label="When did it start?" placeholder="e.g. Yesterday, or gradually over two weeks" />
            <Field label="Has a veterinarian been consulted?">
              <select className={fieldClass} defaultValue="">
                <option value="" disabled>Select...</option>
                <option>Yes</option>
                <option>No</option>
                <option>Appointment planned</option>
              </select>
            </Field>
            <TextArea label="Relevant background (optional)" placeholder="Any known medical history, recent changes, medication or other context?" />
            <p className="text-xs text-gray-500 dark:text-dark-text-secondary">
              This form is not an emergency or veterinary service. For urgent concerns, contact a veterinarian directly.
            </p>
          </div>
        );
      case 'breeding':
        return (
          <div className="space-y-4">
            <TextInput label="Animals or varieties involved (optional)" placeholder="Names, IDs, colours or varieties" />
            <Field label="What does your question concern?">
              <select className={fieldClass} defaultValue="">
                <option value="" disabled>Select...</option>
                <option>Genetics</option>
                <option>Pairing or breeding plans</option>
                <option>Pregnancy or litter</option>
                <option>Selection and breeding goals</option>
                <option>General breeding question</option>
              </select>
            </Field>
            <TextArea label="Relevant genetic or pedigree information (optional)" placeholder="Include any known genes, ancestry or relevant background." />
            <TextArea label="What would you like to know?" required placeholder="Describe your question." />
          </div>
        );
      case 'care':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextInput label="Number of mice" type="number" min="1" placeholder="e.g. 4" />
              <Field label="Sex composition">
                <select className={fieldClass} defaultValue="">
                  <option value="" disabled>Select...</option>
                  <option>Females</option>
                  <option>Males</option>
                  <option>Mixed group</option>
                </select>
              </Field>
              <TextInput label="Age(s), approximately" placeholder="e.g. 3–8 months" />
              <TextInput label="Enclosure dimensions" placeholder="e.g. 80 × 50 × 50 cm" />
            </div>
            <TextArea label="Tell me about the current setup" placeholder="You can include enclosure type, bedding, wheel, enrichment, diet and group setup." />
            <TextArea label="What would you like advice about?" required placeholder="Describe your question." />
          </div>
        );
      case 'collaboration':
        return (
          <div className="space-y-4">
            <TextInput label="Organisation or mousery (optional)" placeholder="Name, if applicable" />
            <TextArea label="What kind of collaboration do you have in mind?" required placeholder="Tell me a little about your idea and what you would like to discuss." />
          </div>
        );
      case 'other':
      case 'general':
        return (
          <TextArea
            label="What would you like to ask?"
            required
            rows={5}
            placeholder="Please include any background information that might help me answer."
          />
        );
      default:
        return (
          <p className="text-sm text-gray-500 dark:text-dark-text-secondary">
            Select a topic above to see the questions relevant to your enquiry.
          </p>
        );
    }
  };

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-4 sm:px-6 pt-1 pb-10 font-sans">
      <div className="max-w-4xl mx-auto">
        <NavLink
          to="/"
          className="text-sm text-gray-500 hover:text-primary flex items-center gap-1 mb-3"
        >
          <span>←</span> {t('publicPages.goBack')}
        </NavLink>

        <main className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-5 sm:p-8 space-y-7">
          <header>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-dark-text mb-2">
              {t('homePages.contact.title')}
            </h1>
            <p className="text-gray-600 dark:text-dark-text-secondary italic leading-relaxed">
              {t('homePages.contact.subtitle')}
            </p>
          </header>

          {/* General contact information */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-gray-800 dark:text-dark-text">
              General contact information
            </h2>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              You are welcome to get in touch if you have a general question about
              Mousery Morningstar, my mice, care, breeding, or the information
              shared on this website.
            </p>
            <div className="flex items-start gap-3 rounded-lg bg-page-bg dark:bg-dark-surface p-4">
              <MapPin size={19} className="shrink-0 text-primary mt-0.5" />
              <div>
                <p className="font-semibold text-gray-800 dark:text-dark-text">
                  {t('homePages.contact.location')}
                </p>
                <p className="text-sm text-gray-600 dark:text-dark-text-secondary">
                  {t('homePages.contact.country')}
                </p>
                <p className="text-xs text-gray-500 dark:text-dark-text-secondary mt-1">
                  Exact address and collection details are shared when relevant and arranged individually.
                </p>
              </div>
            </div>
          </section>

          {/* Reservation enquiry notice */}
          <section className="rounded-lg border border-primary/40 bg-primary/10 p-4 flex items-start gap-3">
            <Info size={19} className="shrink-0 text-primary mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-semibold text-gray-800 dark:text-dark-text">
                Interested in an available mouse?
              </h2>
              <p className="text-sm text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                Please do not use this contact form to enquire about mice available
                for reservation. Instead, use the <strong>Show Interest</strong>{' '}
                button on the relevant animal&apos;s availability listing. This
                keeps your enquiry connected to the correct animal and the
                reservation process.
              </p>
            </div>
          </section>

          {/* Contact form preview */}
          <form
            onSubmit={(event) => event.preventDefault()}
            className="space-y-7"
          >
            <section className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-gray-800 dark:text-dark-text">
                  Your contact details
                </h2>
                <p className="text-sm text-gray-600 dark:text-dark-text-secondary mt-1">
                  First, let me know who I am speaking with and how I can reply.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Name"
                  required
                  value={form.name}
                  onChange={(e) => updateForm('name', e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                />
                <TextInput
                  label="Email address"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => updateForm('email', e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
                <TextInput
                  label="Country (optional)"
                  value={form.country}
                  onChange={(e) => updateForm('country', e.target.value)}
                  placeholder="Where are you contacting me from?"
                  autoComplete="country-name"
                />
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
                  Preferred way to receive a reply
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'Email', icon: Mail, description: 'Reply by email' },
                    { value: 'WhatsApp', icon: MessageCircle, description: 'Reply via WhatsApp' },
                  ].map((option) => {
                    const Icon = option.icon;
                    const selected = contactPreference === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setContactPreference(option.value)}
                        className={`rounded-xl border p-3 text-left transition-colors ${
                          selected
                            ? 'border-primary bg-primary/10'
                            : 'border-gray-200 dark:border-gray-600 hover:bg-page-bg dark:hover:bg-dark-surface'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <Icon size={17} className="text-primary" />
                          <span className="text-sm font-semibold text-gray-800 dark:text-dark-text">
                            {option.value}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-dark-text-secondary">
                          {option.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
                {contactPreference === 'WhatsApp' && (
                  <div className="mt-3">
                    <TextInput
                      label="Phone / WhatsApp number"
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => updateForm('phone', e.target.value)}
                      placeholder="+31..."
                      autoComplete="tel"
                    />
                  </div>
                )}
              </div>
            </section>

            <section className="border-t border-gray-200 dark:border-gray-700 pt-6 space-y-4">
              <div>
                <h2 className="text-xl font-bold text-gray-800 dark:text-dark-text">
                  What would you like to contact me about?
                </h2>
                <p className="text-sm text-gray-600 dark:text-dark-text-secondary mt-1">
                  Choose the topic that best matches your question. I&apos;ll ask
                  for a little relevant background so I can respond more
                  effectively.
                </p>
              </div>

              <Field label="Subject" required>
                <select
                  className={fieldClass}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  required
                >
                  <option value="" disabled>Select a topic...</option>
                  {TOPICS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </Field>

              {topic && (
                <div className="rounded-xl bg-page-bg/70 dark:bg-dark-surface/70 p-4 sm:p-5 space-y-4">
                  {renderTopicFields()}
                </div>
              )}
            </section>

            <section className="border-t border-gray-200 dark:border-gray-700 pt-6 space-y-3">
              <h2 className="text-xl font-bold text-gray-800 dark:text-dark-text">
                Anything else?
              </h2>
              <TextArea
                label="Additional information (optional)"
                rows={4}
                placeholder="Add anything else that might help me understand your question."
              />
              <p className="text-xs text-gray-500 dark:text-dark-text-secondary">
                If a photo or video would help explain your question, you can
                mention that here. File attachments can be added when the form
                submission system is connected.
              </p>
            </section>

            <div className="rounded-lg bg-page-bg dark:bg-dark-surface p-3 flex items-start gap-2">
              <Info size={16} className="shrink-0 text-primary mt-0.5" />
              <p className="text-xs text-gray-600 dark:text-dark-text-secondary leading-relaxed">
                This form is currently a layout and interaction preview. It does
                not send or store submissions yet; a submission endpoint still
                needs to be connected.
              </p>
            </div>

            <button
              type="button"
              disabled
              className="w-full rounded-xl bg-primary text-gray-900 font-semibold py-3 text-sm opacity-60 cursor-not-allowed"
              title="Contact form submission is not connected yet"
            >
              Contact form submission not connected yet
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}
