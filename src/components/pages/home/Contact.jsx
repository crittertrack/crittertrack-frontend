import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import {
  MapPin,
  Info,
  MessageCircle,
  Mail,
  ChevronDown,
} from 'lucide-react';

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
            <TextInput label={t('homePages.contact.form.miceNames')} placeholder={t('homePages.contact.form.miceNamesExample')} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextInput label={t('homePages.contact.form.miceCount')} type="number" min="1" placeholder={t('homePages.contact.form.miceCountExample')} />
              <Field label={t('homePages.contact.form.groupComposition')}>
                <select className={fieldClass} defaultValue="">
                  <option value="" disabled>{t('homePages.contact.form.select')}</option>
                  <option value="Females">{t('homePages.contact.form.females')}</option>
                  <option value="Males">{t('homePages.contact.form.males')}</option>
                  <option value="Mixed group">{t('homePages.contact.form.mixedGroup')}</option>
                  <option value="Single mouse">{t('homePages.contact.form.singleMouse')}</option>
                </select>
              </Field>
              <TextInput label={t('homePages.contact.form.ages')} placeholder={t('homePages.contact.form.agesExample')} />
              <TextInput label={t('homePages.contact.form.enclosureSize')} placeholder={t('homePages.contact.form.enclosureSizeExample')} />
            </div>
            <TextArea label={t('homePages.contact.form.housedTogether')} placeholder={t('homePages.contact.form.housedTogetherHint')} />
            <TextArea label={t('homePages.contact.form.behaviourQuestion')} required placeholder={t('homePages.contact.form.behaviourQuestionHint')} />
          </div>
        );
      case 'health':
        return (
          <div className="space-y-4">
            <TextInput label={t('homePages.contact.form.miceNames')} placeholder={t('homePages.contact.form.whichAnimals')} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextInput label={t('homePages.contact.form.ages')} placeholder={t('homePages.contact.form.ageExample')} />
              <Field label={t('homePages.contact.form.sex')}>
                <select className={fieldClass} defaultValue="">
                  <option value="" disabled>{t('homePages.contact.form.select')}</option>
                  <option value="Female">{t('homePages.contact.form.female')}</option>
                  <option value="Male">{t('homePages.contact.form.male')}</option>
                  <option value="Multiple / mixed">{t('homePages.contact.form.multipleMixed')}</option>
                  <option value="Unknown">{t('homePages.contact.form.unknown')}</option>
                </select>
              </Field>
            </div>
            <TextArea label={t('homePages.contact.form.noticed')} required placeholder={t('homePages.contact.form.noticedHint')} />
            <TextInput label={t('homePages.contact.form.started')} placeholder={t('homePages.contact.form.startedExample')} />
            <Field label={t('homePages.contact.form.vetConsulted')}>
              <select className={fieldClass} defaultValue="">
                <option value="" disabled>{t('homePages.contact.form.select')}</option>
                <option value="Yes">{t('homePages.contact.form.yes')}</option>
                <option value="No">{t('homePages.contact.form.no')}</option>
                <option value="Appointment planned">{t('homePages.contact.form.appointmentPlanned')}</option>
              </select>
            </Field>
            <TextArea label={t('homePages.contact.form.background')} placeholder={t('homePages.contact.form.backgroundHint')} />
            <p className="text-xs text-gray-500 dark:text-dark-text-secondary">
              {t('homePages.contact.form.notEmergency')}
            </p>
          </div>
        );
      case 'breeding':
        return (
          <div className="space-y-4">
            <TextInput label={t('homePages.contact.form.animalsInvolved')} placeholder={t('homePages.contact.form.animalsInvolvedHint')} />
            <Field label={t('homePages.contact.form.questionConcerns')}>
              <select className={fieldClass} defaultValue="">
                <option value="" disabled>{t('homePages.contact.form.select')}</option>
                <option value="Genetics">{t('homePages.contact.form.genetics')}</option>
                <option value="Pairing or breeding plans">{t('homePages.contact.form.pairingPlans')}</option>
                <option value="Pregnancy or litter">{t('homePages.contact.form.pregnancyLitter')}</option>
                <option value="Selection and breeding goals">{t('homePages.contact.form.selectionGoals')}</option>
                <option value="General breeding question">{t('homePages.contact.form.generalBreeding')}</option>
              </select>
            </Field>
            <TextArea label={t('homePages.contact.form.geneticInfo')} placeholder={t('homePages.contact.form.geneticInfoHint')} />
            <TextArea label={t('homePages.contact.form.likeToKnow')} required placeholder={t('homePages.contact.form.describeQuestion')} />
          </div>
        );
      case 'care':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextInput label={t('homePages.contact.form.miceCount')} type="number" min="1" placeholder={t('homePages.contact.form.miceCountExample')} />
              <Field label={t('homePages.contact.form.sexComposition')}>
                <select className={fieldClass} defaultValue="">
                  <option value="" disabled>{t('homePages.contact.form.select')}</option>
                  <option value="Females">{t('homePages.contact.form.females')}</option>
                  <option value="Males">{t('homePages.contact.form.males')}</option>
                  <option value="Mixed group">{t('homePages.contact.form.mixedGroup')}</option>
                </select>
              </Field>
              <TextInput label={t('homePages.contact.form.ages')} placeholder={t('homePages.contact.form.agesExample')} />
              <TextInput label={t('homePages.contact.form.enclosureSize')} placeholder={t('homePages.contact.form.enclosureSizeExample')} />
            </div>
            <TextArea label={t('homePages.contact.form.currentSetup')} placeholder={t('homePages.contact.form.currentSetupHint')} />
            <TextArea label={t('homePages.contact.form.adviceAbout')} required placeholder={t('homePages.contact.form.describeQuestion')} />
          </div>
        );
      case 'collaboration':
        return (
          <div className="space-y-4">
            <TextInput label={t('homePages.contact.form.organisation')} placeholder={t('homePages.contact.form.organisationHint')} />
            <TextArea label={t('homePages.contact.form.collaborationKind')} required placeholder={t('homePages.contact.form.collaborationHint')} />
          </div>
        );
      case 'other':
      case 'general':
        return (
          <TextArea
            label={t('homePages.contact.form.likeToAsk')}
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

          {/* Contact form preview */}
          <form
            onSubmit={(event) => event.preventDefault()}
            className="space-y-7"
          >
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
                <div className="rounded-xl bg-page-bg/70 dark:bg-dark-surface/70 p-4 sm:p-5 space-y-4">
                  {renderTopicFields()}
                </div>
              )}
            </section>

            <section className="border-t border-gray-200 dark:border-gray-700 pt-6 space-y-3">
              <h2 className="text-xl font-bold text-gray-800 dark:text-dark-text">
                {t('homePages.contact.form.anythingElse')}
              </h2>
              <TextArea
                label={t('homePages.contact.form.additional')}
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
                {t('homePages.contact.form.previewNote')}
              </p>
            </div>

            <button
              type="button"
              disabled
              className="w-full rounded-xl bg-primary text-gray-900 font-semibold py-3 text-sm opacity-60 cursor-not-allowed"
              title={t('homePages.contact.form.submitDisabledTitle')}
            >
              {t('homePages.contact.form.submitDisabled')}
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}
