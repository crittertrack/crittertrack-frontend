import React, { useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import {
  MapPin,
  Info,
  MessageCircle,
  Mail,
  CheckCircle,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import apiClient from '../../../utils/apiClient';

const TOPICS = [
  { value: 'general', labelKey: 'homePages.contact.form.topics.general' },
  { value: 'behaviour', labelKey: 'homePages.contact.form.topics.behaviour' },
  { value: 'health', labelKey: 'homePages.contact.form.topics.health' },
  { value: 'breeding', labelKey: 'homePages.contact.form.topics.breeding' },
  { value: 'care', labelKey: 'homePages.contact.form.topics.care' },
  { value: 'collaboration', labelKey: 'homePages.contact.form.topics.collaboration' },
  { value: 'other', labelKey: 'homePages.contact.form.topics.other' },
];

const fieldClass =
  'mt-1 w-full rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-dark-surface px-3 py-2.5 text-base sm:text-sm text-gray-800 dark:text-dark-text outline-none focus:border-primary';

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
  const { t, i18n } = useTranslation();
  const [topic, setTopic] = useState('');
  const [contactPreference, setContactPreference] = useState('Email');
  const [form, setForm] = useState({
    name: '',
    email: '',
    country: '',
    phone: '',
  });

  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const sentRef = useRef(null);

  // The form is long, so bring the confirmation into view.
  useEffect(() => {
    if (sent) sentRef.current?.scrollIntoView?.({ block: 'center' });
  }, [sent]);

  const updateForm = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  // The answers are read from the form itself: every field with a name is sent along.
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (sending) return;
    const { website, ...answers } = Object.fromEntries(new FormData(event.currentTarget));
    if (!form.name.trim() || !answers.question?.trim()) {
      setError(t('homePages.enquire.errorRequiredFields'));
      return;
    }
    setError('');
    setSending(true);
    try {
      await apiClient.post('/enquiries/contact', {
        ...form,
        phone: contactPreference === 'WhatsApp' ? form.phone : '',
        contactPreference,
        topic,
        answers,
        website,
        language: i18n.language,
      });
      setSent(true);
    } catch (err) {
      const { status, data } = err?.response || {};
      setError((status < 500 && data?.message) || t('homePages.contact.form.errorSending'));
    } finally {
      setSending(false);
    }
  };

  const startAgain = () => {
    setTopic('');
    setSent(false);
  };

  const renderTopicFields = () => {
    switch (topic) {
      case 'behaviour':
        return (
          <div className="space-y-4">
            <TextInput name="miceNames" label={t('homePages.contact.form.miceNames')} placeholder={t('homePages.contact.form.miceNamesExample')} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextInput name="miceCount" label={t('homePages.contact.form.miceCount')} type="number" min="1" placeholder={t('homePages.contact.form.miceCountExample')} />
              <Field label={t('homePages.contact.form.groupComposition')}>
                <select name="group" className={fieldClass} defaultValue="">
                  <option value="" disabled>{t('homePages.contact.form.select')}</option>
                  <option value="Females">{t('homePages.contact.form.females')}</option>
                  <option value="Males">{t('homePages.contact.form.males')}</option>
                  <option value="Mixed group">{t('homePages.contact.form.mixedGroup')}</option>
                  <option value="Single mouse">{t('homePages.contact.form.singleMouse')}</option>
                </select>
              </Field>
              <TextInput name="ages" label={t('homePages.contact.form.ages')} placeholder={t('homePages.contact.form.agesExample')} />
              <TextInput name="enclosureSize" label={t('homePages.contact.form.enclosureSize')} placeholder={t('homePages.contact.form.enclosureSizeExample')} />
            </div>
            <TextArea name="housedTogether" label={t('homePages.contact.form.housedTogether')} placeholder={t('homePages.contact.form.housedTogetherHint')} />
            <TextArea name="question" label={t('homePages.contact.form.behaviourQuestion')} required placeholder={t('homePages.contact.form.behaviourQuestionHint')} />
          </div>
        );
      case 'health':
        return (
          <div className="space-y-4">
            <TextInput name="miceNames" label={t('homePages.contact.form.miceNames')} placeholder={t('homePages.contact.form.whichAnimals')} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextInput name="ages" label={t('homePages.contact.form.ages')} placeholder={t('homePages.contact.form.ageExample')} />
              <Field label={t('homePages.contact.form.sex')}>
                <select name="sex" className={fieldClass} defaultValue="">
                  <option value="" disabled>{t('homePages.contact.form.select')}</option>
                  <option value="Female">{t('homePages.contact.form.female')}</option>
                  <option value="Male">{t('homePages.contact.form.male')}</option>
                  <option value="Multiple / mixed">{t('homePages.contact.form.multipleMixed')}</option>
                  <option value="Unknown">{t('homePages.contact.form.unknown')}</option>
                </select>
              </Field>
            </div>
            <TextArea name="question" label={t('homePages.contact.form.noticed')} required placeholder={t('homePages.contact.form.noticedHint')} />
            <TextInput name="started" label={t('homePages.contact.form.started')} placeholder={t('homePages.contact.form.startedExample')} />
            <Field label={t('homePages.contact.form.vetConsulted')}>
              <select name="vet" className={fieldClass} defaultValue="">
                <option value="" disabled>{t('homePages.contact.form.select')}</option>
                <option value="Yes">{t('homePages.contact.form.yes')}</option>
                <option value="No">{t('homePages.contact.form.no')}</option>
                <option value="Appointment planned">{t('homePages.contact.form.appointmentPlanned')}</option>
              </select>
            </Field>
            <TextArea name="background" label={t('homePages.contact.form.background')} placeholder={t('homePages.contact.form.backgroundHint')} />
            <p className="text-xs text-gray-500 dark:text-dark-text-secondary">
              {t('homePages.contact.form.notEmergency')}
            </p>
          </div>
        );
      case 'breeding':
        return (
          <div className="space-y-4">
            <TextInput name="animals" label={t('homePages.contact.form.animalsInvolved')} placeholder={t('homePages.contact.form.animalsInvolvedHint')} />
            <Field label={t('homePages.contact.form.questionConcerns')}>
              <select name="concerns" className={fieldClass} defaultValue="">
                <option value="" disabled>{t('homePages.contact.form.select')}</option>
                <option value="Genetics">{t('homePages.contact.form.genetics')}</option>
                <option value="Pairing or breeding plans">{t('homePages.contact.form.pairingPlans')}</option>
                <option value="Pregnancy or litter">{t('homePages.contact.form.pregnancyLitter')}</option>
                <option value="Selection and breeding goals">{t('homePages.contact.form.selectionGoals')}</option>
                <option value="General breeding question">{t('homePages.contact.form.generalBreeding')}</option>
              </select>
            </Field>
            <TextArea name="geneticInfo" label={t('homePages.contact.form.geneticInfo')} placeholder={t('homePages.contact.form.geneticInfoHint')} />
            <TextArea name="question" label={t('homePages.contact.form.likeToKnow')} required placeholder={t('homePages.contact.form.describeQuestion')} />
          </div>
        );
      case 'care':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextInput name="miceCount" label={t('homePages.contact.form.miceCount')} type="number" min="1" placeholder={t('homePages.contact.form.miceCountExample')} />
              <Field label={t('homePages.contact.form.sexComposition')}>
                <select name="group" className={fieldClass} defaultValue="">
                  <option value="" disabled>{t('homePages.contact.form.select')}</option>
                  <option value="Females">{t('homePages.contact.form.females')}</option>
                  <option value="Males">{t('homePages.contact.form.males')}</option>
                  <option value="Mixed group">{t('homePages.contact.form.mixedGroup')}</option>
                </select>
              </Field>
              <TextInput name="ages" label={t('homePages.contact.form.ages')} placeholder={t('homePages.contact.form.agesExample')} />
              <TextInput name="enclosureSize" label={t('homePages.contact.form.enclosureSize')} placeholder={t('homePages.contact.form.enclosureSizeExample')} />
            </div>
            <TextArea name="setup" label={t('homePages.contact.form.currentSetup')} placeholder={t('homePages.contact.form.currentSetupHint')} />
            <TextArea name="question" label={t('homePages.contact.form.adviceAbout')} required placeholder={t('homePages.contact.form.describeQuestion')} />
          </div>
        );
      case 'collaboration':
        return (
          <div className="space-y-4">
            <TextInput name="organisation" label={t('homePages.contact.form.organisation')} placeholder={t('homePages.contact.form.organisationHint')} />
            <TextArea name="question" label={t('homePages.contact.form.collaborationKind')} required placeholder={t('homePages.contact.form.collaborationHint')} />
          </div>
        );
      case 'other':
      case 'general':
        return (
          <TextArea
            name="question" label={t('homePages.contact.form.likeToAsk')}
            required
            rows={5}
            placeholder={t('homePages.contact.form.likeToAskHint')}
          />
        );
      default:
        return (
          <p className="text-sm text-gray-500 dark:text-dark-text-secondary">
            {t('homePages.contact.form.selectTopicFirst')}
          </p>
        );
    }
  };

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-0 sm:px-6 pt-1 pb-10 font-sans">
      <div className="max-w-4xl mx-auto">
        <NavLink
          to="/"
          className="text-sm text-gray-500 hover:text-primary flex items-center gap-1 py-2.5 -mt-2.5 mb-0.5"
        >
          <span>←</span> {t('publicPages.goBack')}
        </NavLink>

        <main className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-4 sm:p-8 space-y-7">
          <header>
            <h1 className="text-2xl sm:text-4xl font-bold hyphens-auto break-words text-gray-800 dark:text-dark-text mb-2">
              {t('homePages.contact.title')}
            </h1>
            <p className="text-gray-600 dark:text-dark-text-secondary italic leading-relaxed">
              {t('homePages.contact.subtitle')}
            </p>
          </header>

          {/* General contact information */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-gray-800 dark:text-dark-text">
              {t('homePages.contact.form.generalTitle')}
            </h2>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              {t('homePages.contact.form.generalText')}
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
                  {t('homePages.contact.form.addressNote')}
                </p>
              </div>
            </div>
          </section>

          {/* Reservation enquiry notice */}
          <section className="rounded-lg border border-primary/40 bg-primary/10 p-4 flex items-start gap-3">
            <Info size={19} className="shrink-0 text-primary mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-semibold text-gray-800 dark:text-dark-text">
                {t('homePages.contact.form.availableMouseTitle')}
              </h2>
              <p className="text-sm text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                <Trans i18nKey="homePages.contact.form.availableMouseText" t={t} components={{ strong: <strong /> }} />
              </p>
            </div>
          </section>

          {sent ? (
            <section ref={sentRef} role="status" className="rounded-lg border border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/20 p-5 text-center space-y-3">
              <CheckCircle size={32} className="mx-auto text-green-600 dark:text-green-400" />
              <h2 className="text-xl font-bold text-gray-800 dark:text-dark-text">
                {t('homePages.contact.form.sentTitle')}
              </h2>
              <p className="text-sm text-gray-700 dark:text-dark-text-secondary">
                {t('homePages.contact.form.sentText')}
              </p>
              <button type="button" onClick={startAgain} className="text-sm font-medium text-gray-700 dark:text-dark-text underline">
                {t('homePages.contact.form.sendAnother')}
              </button>
            </section>
          ) : (
          <form onSubmit={handleSubmit} className="space-y-7">
            {/* Invisible for visitors; only spam robots fill it in */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

            <section className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-gray-800 dark:text-dark-text">
                  {t('homePages.contact.form.detailsTitle')}
                </h2>
                <p className="text-sm text-gray-600 dark:text-dark-text-secondary mt-1">
                  {t('homePages.contact.form.detailsText')}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label={t('homePages.contact.form.name')}
                  required
                  value={form.name}
                  onChange={(e) => updateForm('name', e.target.value)}
                  placeholder={t('homePages.contact.form.yourName')}
                  autoComplete="name"
                />
                <TextInput
                  label={t('homePages.contact.form.emailAddress')}
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => updateForm('email', e.target.value)}
                  placeholder={t('homePages.contact.form.emailExample')}
                  autoComplete="email"
                />
                <TextInput
                  label={t('homePages.contact.form.countryOptional')}
                  value={form.country}
                  onChange={(e) => updateForm('country', e.target.value)}
                  placeholder={t('homePages.contact.form.countryHint')}
                  autoComplete="country-name"
                />
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
                  {t('homePages.contact.form.replyTitle')}
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'Email', label: t('homePages.contact.form.email'), icon: Mail, description: t('homePages.contact.form.emailDescription') },
                    { value: 'WhatsApp', label: 'WhatsApp', icon: MessageCircle, description: t('homePages.contact.form.whatsAppDescription') },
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
                            {option.label}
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
                      label={t('homePages.contact.form.phone')}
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
                  {t('homePages.contact.form.topicTitle')}
                </h2>
                <p className="text-sm text-gray-600 dark:text-dark-text-secondary mt-1">
                  {t('homePages.contact.form.topicText')}
                </p>
              </div>

              <Field label={t('homePages.contact.form.subject')} required>
                <select
                  className={fieldClass}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  required
                >
                  <option value="" disabled>{t('homePages.contact.form.selectTopic')}</option>
                  {TOPICS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {t(item.labelKey)}
                    </option>
                  ))}
                </select>
              </Field>

              {topic && (
                <div key={topic} className="rounded-xl bg-page-bg/70 dark:bg-dark-surface/70 p-4 sm:p-5 space-y-4">
                  {renderTopicFields()}
                </div>
              )}
            </section>

            <section className="border-t border-gray-200 dark:border-gray-700 pt-6 space-y-3">
              <h2 className="text-xl font-bold text-gray-800 dark:text-dark-text">
                {t('homePages.contact.form.anythingElse')}
              </h2>
              <TextArea
                name="additional" label={t('homePages.contact.form.additional')}
                rows={4}
                placeholder={t('homePages.contact.form.additionalHint')}
              />
              <p className="text-xs text-gray-500 dark:text-dark-text-secondary">
                {t('homePages.contact.form.attachmentsNote')}
              </p>
            </section>

            <div className="rounded-lg bg-page-bg dark:bg-dark-surface p-3 flex items-start gap-2">
              <Info size={16} className="shrink-0 text-primary mt-0.5" />
              <p className="text-xs text-gray-600 dark:text-dark-text-secondary leading-relaxed">
                {t('homePages.contact.form.sendNote')}
              </p>
            </div>

            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-700 dark:text-red-300">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={sending}
              className="w-full rounded-xl bg-primary text-gray-900 font-semibold py-3 text-sm flex items-center justify-center gap-2 hover:bg-primary/90 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {sending && <Loader2 size={16} className="animate-spin" />}
              {sending ? t('homePages.enquire.sending') : t('homePages.contact.form.send')}
            </button>
          </form>
          )}
        </main>
      </div>
    </div>
  );
}
