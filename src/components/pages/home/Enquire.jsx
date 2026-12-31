import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import apiClient from '../../../utils/apiClient';
import { formatAnimalAge, formatDateShort } from '../../../utils/dateFormatter';
import { getSalePlacementTypeLabel } from '../../../utils/placementUtils';
import { getCurrencySymbol } from '../../../utils/locationUtils';
import AnimalNameWithFlag from '../../../components/AnimalNameWithFlag';

import {
  ArrowLeft,
  Image as ImageIcon,
  CheckCircle,
  AlertCircle,
  Loader2,
  Mars,
  PawPrint,
  Venus,
} from 'lucide-react';

export default function Enquire() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();

  const animalId = searchParams.get('animalId');

  // ------------------------------------------------
  // FORM STATE
  // ------------------------------------------------

  const initialFormData = {
    name: '',
    email: '',
    phone: '',
    message: '',
    contactPreference: 'whatsapp', // 'whatsapp' | 'email-only'
    enclosureType: '',
    hasExistingMice: '',
    existingMiceCount: '',
    enquiryPurpose: '', // 'pets' | 'breeding'
    policyAgreements: {
      adoptionProcess: false,
      introducingMice: false,
      keepingCare: false,
      adoptionPolicies: false,
      notConfirmedReservation: false,
    },
  };

  const [formData, setFormData] = useState(initialFormData);

  // ------------------------------------------------
  // ANIMAL DETAIL HELPERS (context card)
  // ------------------------------------------------
  const formatPrice = (amount, currency) => {
    if (
      currency === 'Negotiable' ||
      amount === null ||
      amount === undefined ||
      amount === ''
    ) {
      return t('homePages.readyForAdoption.negotiable');
    }
    return `${getCurrencySymbol(currency)}${amount}`;
  };

  const getAnimalBirthDate = (animal) =>
    animal.birthDate || animal.birthdate || null;

  const normalizeGender = (gender) => {
    const value = String(gender || '').toLowerCase();
    if (['male', 'm'].includes(value)) return 'male';
    if (['female', 'f'].includes(value)) return 'female';
    return null;
  };

  const getAnimalVariety = (animal) =>
    animal.variety ||
    [animal.color, animal.markings, animal.coat].filter(Boolean).join(' ');

  const getExpectedMovingDate = (animal) => {
    if (animal.movingDate) return animal.movingDate;
    const birthDate = getAnimalBirthDate(animal);
    if (!birthDate) return null;
    const d = new Date(birthDate);
    d.setDate(d.getDate() + 42); // ~6 weeks
    return d;
  };

  // The number of mice is only required when the visitor already has mice
  const hasValidMiceCount =
    formData.hasExistingMice !== 'yes' || Number(formData.existingMiceCount) >= 1;

  const [animal, setAnimal] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  // ------------------------------------------------
  // DERIVED ANIMAL VALUES (context card)
  // ------------------------------------------------
  const animalBirthDate = animal ? getAnimalBirthDate(animal) : null;
  const animalAgeLabel = animalBirthDate
    ? formatAnimalAge(animalBirthDate)?.label || t('homePages.readyForAdoption.unknown')
    : t('homePages.readyForAdoption.unknown');
  const placement = animal
    ? getSalePlacementTypeLabel(animal.salePlacementType)
    : null;
  const movingDate = animal ? getExpectedMovingDate(animal) : null;

  // ------------------------------------------------
  // FETCH ANIMAL DETAIL (when linked from an animal card)
  // ------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    const fetchAnimal = async () => {
      if (!animalId) return;

      try {
        const response = await apiClient.get(
          `/public/animal/${encodeURIComponent(animalId)}`
        );

        const payload =
          response?.data?.animal ??
          response?.data?.data?.animal ??
          response?.data?.data ??
          response?.data ??
          null;

        if (!cancelled && payload) {
          setAnimal(payload);
        }
      } catch (err) {
        console.warn('[Enquire] Could not fetch animal', animalId, err);
      }
    };

    fetchAnimal();

    return () => {
      cancelled = true;
    };
  }, [animalId]);

  // ------------------------------------------------
  // HANDLERS
  // ------------------------------------------------

  const handleChange = (key) => (event) => {
    setFormData((prev) => ({ ...prev, [key]: event.target.value }));
    if (submitStatus === 'error') setSubmitStatus(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.contactPreference ||
      !formData.enquiryPurpose ||
      !formData.enclosureType.trim() ||
      !hasValidMiceCount
    ) {
      setErrorMessage(t('homePages.enquire.errorRequiredFields'));
      setSubmitStatus('error');
      return;
    }

    if (
      !formData.policyAgreements.keepingCare ||
      !formData.policyAgreements.adoptionPolicies ||
      !formData.policyAgreements.notConfirmedReservation
    ) {
      setErrorMessage(t('homePages.enquire.errorPolicyAgreements'));
      setSubmitStatus('error');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        message: formData.message.trim(),
        contactPreference: formData.contactPreference,
        enquiryPurpose: formData.enquiryPurpose,
        enclosureType: formData.enclosureType.trim(),
        existingMiceCount:
          formData.hasExistingMice === 'yes' ? formData.existingMiceCount : '',
        ...(animalId ? { animalId } : {}),
        ...(animalId && animal
          ? { animalName: animal.name || '', animalGender: animal.gender || animal.sex || '' }
          : {}),
        ...(formData.policyAgreements
          ? {
              adoptionProcess: formData.policyAgreements.adoptionProcess,
              introducingMice: formData.policyAgreements.introducingMice,
              keepingCare: formData.policyAgreements.keepingCare,
              adoptionPolicies: formData.policyAgreements.adoptionPolicies,
              notConfirmedReservation: formData.policyAgreements.notConfirmedReservation,
            }
          : {}),
      };

      await apiClient.post('/enquiries', payload);

      setSubmitStatus('success');
    } catch (err) {
      console.error('[Enquire] Failed to submit enquiry:', err);

      setSubmitStatus('error');
      setErrorMessage(
        err?.response?.data?.message ||
          t('homePages.enquire.errorSending')
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ------------------------------------------------
  // FORM VALIDATION (controls the submit button disabled state)
  // ------------------------------------------------
  // Note: introducingMice and adoptionProcess are optional ("if applicable"),
  // so they are excluded from the required checks here and in handleSubmit above.
  const isFormValid = useMemo(() => {
    return (
      !!formData.name.trim() &&
      !!formData.email.trim() &&
      !!formData.phone.trim() &&
      !!formData.contactPreference &&
      !!formData.enquiryPurpose &&
      !!formData.enclosureType.trim() &&
      hasValidMiceCount &&
      formData.policyAgreements.keepingCare &&
      formData.policyAgreements.adoptionPolicies &&
      formData.policyAgreements.notConfirmedReservation
    );
  }, [formData, hasValidMiceCount]);

  // ------------------------------------------------
  // SUCCESS STATE
  // ------------------------------------------------

  if (submitStatus === 'success') {
    return (
      <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-0 sm:px-6 pt-1 pb-6 font-sans">
        <div className="max-w-md mx-auto">
          <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8 text-center">
            <CheckCircle size={48} className="mx-auto text-green-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-800 dark:text-dark-text mb-2">
              {t('homePages.enquire.title')}
            </h1>
            <p className="text-gray-600 dark:text-dark-text-secondary mb-6">
              {t('homePages.enquire.successMessage')}
            </p>
            <NavLink
              to="/"
              className="inline-flex items-center gap-1 px-4 py-2 bg-primary text-gray-900 font-semibold rounded-lg hover:bg-primary/90 transition"
            >
              <ArrowLeft size={14} /> {t('homePages.enquire.backToHome')}
            </NavLink>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-0 sm:px-6 pt-1 pb-6 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-4 sm:p-8">
          {/* Back navigation */}
          <nav className="mb-6">
            <NavLink
              to="/"
              className="text-sm text-gray-500 hover:text-primary flex items-center gap-1 py-2.5 -my-2.5"
            >
              <ArrowLeft size={16} /> {t('homePages.enquire.backToHome')}
            </NavLink>
          </nav>

          {/* Page introduction */}
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl hyphens-auto break-words font-bold text-gray-800 dark:text-dark-text mb-3">
              {t('homePages.enquire.title')}
            </h1>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              {t('homePages.enquire.subtitle')}
            </p>
          </div>

          {/* Enquiry form */}
          <form onSubmit={handleSubmit} noValidate>
            {/* Animal context card */}

            {animal && (
              <div className="mb-6 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-dark-surface p-4 sm:p-5 flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center">
                {/* Image */}
                <div className="shrink-0 w-24 h-24 sm:w-32 sm:h-32 rounded-lg overflow-hidden bg-gray-200 dark:bg-dark-surface flex items-center justify-center">
                  {animal.imageUrl || animal.photoUrl ? (
                    <img
                      src={animal.imageUrl || animal.photoUrl}
                      alt={animal.name || t('homePages.enquire.animalAlt')}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon size={20} className="text-primary/60" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] uppercase tracking-wide text-gray-400 mb-1.5">
                    {t('homePages.enquire.enquiryAbout')}
                  </p>
                  <div className="flex items-center gap-1.5 mb-1">
                    {normalizeGender(animal.gender) && (
                      <span
                        className={`text-xs shrink-0 ${
                          normalizeGender(animal.gender) === 'male'
                            ? 'text-blue-500'
                            : 'text-pink-500'
                        }`}
                      >
                        {normalizeGender(animal.gender) === 'male' ? (
                          <Mars size={12} />
                        ) : (
                          <Venus size={12} />
                        )}
                      </span>
                    )}
                    <AnimalNameWithFlag
                      animal={animal}
                      wrapperClassName="inline-flex items-center gap-1 text-left"
                      textClassName="text-sm sm:text-base font-semibold text-gray-800 dark:text-dark-text leading-tight break-words"
                    />
                  </div>
                  {getAnimalVariety(animal) && (
                    <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-2.5">
                      {getAnimalVariety(animal)}
                    </p>
                  )}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-2 sm:gap-x-3 gap-y-1.5">
                    <div className="min-w-0">
                      <p className="text-[11px] text-gray-500 dark:text-dark-text-secondary uppercase tracking-tight sm:tracking-wide mb-0.5">
                        {t('homePages.enquire.sex')}
                      </p>
                      <p className="text-xs font-semibold text-gray-700 dark:text-dark-text capitalize">
                        {normalizeGender(animal.gender || animal.sex)
                          ? t(`marketplace.${normalizeGender(animal.gender || animal.sex)}`)
                          : animal.gender || animal.sex || '—'}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] text-gray-500 dark:text-dark-text-secondary uppercase tracking-tight sm:tracking-wide mb-0.5">
                        {t('homePages.enquire.age')}
                      </p>
                      <p className="text-xs font-semibold text-gray-700 dark:text-dark-text">
                        {animalAgeLabel}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] text-gray-500 dark:text-dark-text-secondary uppercase tracking-tight sm:tracking-wide mb-0.5">
                        {t('homePages.enquire.placement')}
                      </p>
                      <p className="text-xs font-semibold text-gray-700 dark:text-dark-text break-words">
                        {placement || t('homePages.readyForAdoption.notSpecified')}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] text-gray-500 dark:text-dark-text-secondary uppercase tracking-tight sm:tracking-wide mb-0.5">
                        {t('homePages.enquire.price')}
                      </p>
                      <p className="text-xs font-semibold text-gray-700 dark:text-dark-text">
                        {formatPrice(
                          animal.salePriceAmount,
                          animal.salePriceCurrency
                        )}
                      </p>
                    </div>
                  </div>
                  {movingDate && (
                    <div className="mt-2 sm:mt-3">
                      <p className="text-[11px] text-gray-500 dark:text-dark-text-secondary uppercase tracking-tight sm:tracking-wide mb-0.5">
                        {t('homePages.enquire.expectedToMove')}
                      </p>
                      <p className="text-xs font-semibold text-gray-700 dark:text-dark-text">
                        {formatDateShort(movingDate)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Name */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1.5">
                {t('homePages.enquire.yourName')} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange('name')}
                required
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-page-bg dark:bg-dark-surface text-gray-900 dark:text-dark-text px-3 py-2 focus:border-primary focus:outline-none transition-colors"
                placeholder={t('homePages.enquire.namePlaceholder')}
              />
            </div>

            {/* Email */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1.5">
                {t('homePages.enquire.emailAddress')} <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange('email')}
                required
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-page-bg dark:bg-dark-surface text-gray-900 dark:text-dark-text px-3 py-2 focus:border-primary focus:outline-none transition-colors"
                placeholder={t('homePages.contact.form.emailExample')}
              />
            </div>

            {/* Phone */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1.5">
                {t('homePages.enquire.phoneNumber')} <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange('phone')}
                required
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-page-bg dark:bg-dark-surface text-gray-900 dark:text-dark-text px-3 py-2 focus:border-primary focus:outline-none transition-colors"
                placeholder="+31 6 12345678"
              />
            </div>

            {/* Contact preference */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1.5">
                {t('homePages.enquire.contactPreference')} <span className="text-red-500">*</span>
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-2 py-1.5 sm:py-0">
                  <input
                    type="radio"
                    name="contactPreference"
                    value="whatsapp"
                    checked={formData.contactPreference === 'whatsapp'}
                    onChange={(e) => setFormData((prev) => ({ ...prev, contactPreference: e.target.value }))}
                    className="primary-radio shrink-0 w-5 h-5 sm:w-[13px] sm:h-[13px]"
                  />
                  {t('homePages.enquire.contactPrefWhatsApp')}
                </label>
                <label className="flex items-center gap-2 py-1.5 sm:py-0">
                  <input
                    type="radio"
                    name="contactPreference"
                    value="email-only"
                    checked={formData.contactPreference === 'email-only'}
                    onChange={(e) => setFormData((prev) => ({ ...prev, contactPreference: e.target.value }))}
                    className="primary-radio shrink-0 w-5 h-5 sm:w-[13px] sm:h-[13px]"
                  />
                  {t('homePages.enquire.contactPrefEmail')}
                </label>
              </div>
            </div>

            {/* Enquiry purpose */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1.5">
                {t('homePages.enquire.enquiryPurpose')} <span className="text-red-500">*</span>
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-2 py-1.5 sm:py-0">
                  <input
                    type="radio"
                    name="enquiryPurpose"
                    value="pets"
                    checked={formData.enquiryPurpose === 'pets'}
                    onChange={(e) => setFormData((prev) => ({ ...prev, enquiryPurpose: e.target.value }))}
                    className="primary-radio shrink-0 w-5 h-5 sm:w-[13px] sm:h-[13px]"
                  />
                  {t('homePages.enquire.purposePets')}
                </label>
                <label className="flex items-center gap-2 py-1.5 sm:py-0">
                  <input
                    type="radio"
                    name="enquiryPurpose"
                    value="breeding"
                    checked={formData.enquiryPurpose === 'breeding'}
                    onChange={(e) => setFormData((prev) => ({ ...prev, enquiryPurpose: e.target.value }))}
                    className="primary-radio shrink-0 w-5 h-5 sm:w-[13px] sm:h-[13px]"
                  />
                  {t('homePages.enquire.purposeBreeding')}
                </label>
              </div>
            </div>

            {/* Housing & existing mice */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1.5">
                {t('homePages.enquire.enclosureType')} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="enclosureType"
                value={formData.enclosureType}
                onChange={(e) => setFormData((prev) => ({ ...prev, enclosureType: e.target.value }))}
                required
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-page-bg dark:bg-dark-surface text-gray-900 dark:text-dark-text px-3 py-2 focus:border-primary focus:outline-none transition-colors"
                placeholder={t('homePages.enquire.enclosurePlaceholder')}
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1.5">
                {t('homePages.enquire.existingMice')} <span className="text-red-500">*</span>
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-2 py-1.5 sm:py-0">
                  <input
                    type="radio"
                    name="hasExistingMice"
                    value="yes"
                    checked={formData.hasExistingMice === 'yes'}
                    onChange={(e) => setFormData((prev) => ({ ...prev, hasExistingMice: e.target.value }))}
                    className="primary-radio shrink-0 w-5 h-5 sm:w-[13px] sm:h-[13px]"
                  />
                  {t('homePages.enquire.yes')}
                </label>
                <label className="flex items-center gap-2 py-1.5 sm:py-0">
                  <input
                    type="radio"
                    name="hasExistingMice"
                    value="no"
                    checked={formData.hasExistingMice === 'no' || !formData.hasExistingMice}
                    onChange={(e) => setFormData((prev) => ({ ...prev, hasExistingMice: e.target.value }))}
                    className="primary-radio shrink-0 w-5 h-5 sm:w-[13px] sm:h-[13px]"
                  />
                  {t('homePages.enquire.no')}
                </label>
              </div>
            </div>

            {formData.hasExistingMice === 'yes' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1.5">
                  {t('homePages.enquire.existingMiceCount')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="existingMiceCount"
                  value={formData.existingMiceCount}
                  onChange={(e) => setFormData((prev) => ({ ...prev, existingMiceCount: e.target.value }))}
                  min="1"
                  required
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-page-bg dark:bg-dark-surface text-gray-900 dark:text-dark-text px-3 py-2 focus:border-primary focus:outline-none transition-colors"
                  placeholder={t('homePages.enquire.existingMicePlaceholder')}
                />
              </div>
            )}

            {/* Policy acknowledgements */}
            <div className="mb-4">
              <p className="text-sm font-medium text-gray-700 dark:text-dark-text mb-2">
                {t('homePages.enquire.acknowledgementsHeading')}
              </p>
              <div className="space-y-2">
                <label className="flex items-center gap-2 py-1.5 sm:py-0">
                  <input
                    type="checkbox"
                    checked={formData.policyAgreements.adoptionProcess}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        policyAgreements: {
                          ...prev.policyAgreements,
                          adoptionProcess: e.target.checked,
                        },
                      }))
                    }
                    className="checkbox shrink-0 w-5 h-5 sm:w-[13px] sm:h-[13px]"
                  />
                  <span>
                    {t('homePages.enquire.adoptionProcessRead')}{' '}
                    <a
                      href="/adoption-process"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline hover:text-primary/90 transition"
                    >
                      {t('homePages.enquire.readHere')}
                    </a>
                  </span>
                </label>

                <label className="flex items-center gap-2 py-1.5 sm:py-0">
                  <input
                    type="checkbox"
                    checked={formData.policyAgreements.introducingMice}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        policyAgreements: {
                          ...prev.policyAgreements,
                          introducingMice: e.target.checked,
                        },
                      }))
                    }
                    className="checkbox shrink-0 w-5 h-5 sm:w-[13px] sm:h-[13px]"
                  />
                  <span>
                    {t('homePages.enquire.introducingMiceRead')}{' '}
                    <a
                      href="/introducing-mice"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline hover:text-primary/90 transition"
                    >
                      {t('homePages.enquire.readHere')}
                    </a>
                  </span>
                </label>

                <label className="flex items-center gap-2 py-1.5 sm:py-0">
                  <input
                    type="checkbox"
                    checked={formData.policyAgreements.keepingCare}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        policyAgreements: {
                          ...prev.policyAgreements,
                          keepingCare: e.target.checked,
                        },
                      }))
                    }
                    className="checkbox shrink-0 w-5 h-5 sm:w-[13px] sm:h-[13px]"
                  />
                  <span>
                    {t('homePages.enquire.keepingCareAgree')} <span className="text-red-500">*</span>{' '}
                    <a
                      href="/care-guidelines"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline hover:text-primary/90 transition"
                    >
                      {t('homePages.enquire.readHere')}
                    </a>
                  </span>
                </label>

                <label className="flex items-center gap-2 py-1.5 sm:py-0">
                  <input
                    type="checkbox"
                    checked={formData.policyAgreements.adoptionPolicies}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        policyAgreements: {
                          ...prev.policyAgreements,
                          adoptionPolicies: e.target.checked,
                        },
                      }))
                    }
                    className="checkbox shrink-0 w-5 h-5 sm:w-[13px] sm:h-[13px]"
                  />
                  <span>
                    {t('homePages.enquire.adoptionPoliciesAgree')} <span className="text-red-500">*</span>{' '}
                    <a
                      href="/adoption-policies"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline hover:text-primary/90 transition"
                    >
                      {t('homePages.enquire.readHere')}
                    </a>
                  </span>
                </label>

                <label className="flex items-center gap-2 py-1.5 sm:py-0">
                  <input
                    type="checkbox"
                    checked={formData.policyAgreements.notConfirmedReservation}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        policyAgreements: {
                          ...prev.policyAgreements,
                          notConfirmedReservation: e.target.checked,
                        },
                      }))
                    }
                    className="checkbox shrink-0 w-5 h-5 sm:w-[13px] sm:h-[13px]"
                  />
                  <span>
                    {t('homePages.enquire.notConfirmedReservation')} <span className="text-red-500">*</span>
                  </span>
                </label>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                {t('homePages.enquire.disabledNotice')}
              </p>
            </div>

            {/* Message */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1.5">
                {t('homePages.enquire.messageLabel')} <span className="text-gray-400">{t('homePages.enquire.optional')}</span>
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange('message')}
                rows={4}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-page-bg dark:bg-dark-surface text-gray-900 dark:text-dark-text px-3 py-2 focus:border-primary focus:outline-none transition-colors"
                placeholder={t('homePages.enquire.messagePlaceholder')}
              />
            </div>

            {/* Submission error */}
            {submitStatus === 'error' && errorMessage && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-lg border border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-700 dark:text-red-300"
              >
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Action buttons row */}
            <div className="flex flex-col sm:flex-row gap-2 mt-2 sm:mt-3">
              <button
                type="button"
                onClick={() => {
                  setFormData(initialFormData);
                  setSubmitStatus(null);
                  setErrorMessage('');
                }}
                disabled={submitting}
                className="flex-1 sm:flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-page-bg dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary font-semibold py-3 px-4 hover:bg-gray-100 dark:hover:bg-dark-surface-disabled transition whitespace-nowrap"
              >
                {t('homePages.enquire.resetForm')}
              </button>
              <button
                type="submit"
                disabled={submitting || !isFormValid}
                className="flex-1 sm:flex-1 rounded-lg bg-primary text-gray-900 font-semibold py-3 px-4 disabled:opacity-60 disabled:cursor-not-allowed hover:bg-primary/90 transition whitespace-nowrap"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin mr-2" />
                    {t('homePages.enquire.sending')}
                  </>
                ) : (
                  <>
                    {t('homePages.enquire.sendForm')}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Footer note */}
        <div className="mt-8 rounded-xl bg-gray-50 dark:bg-dark-surface p-4 flex gap-3">
          <AlertCircle size={18} className="shrink-0 text-gray-400 mt-0.5" />
          <p className="text-sm text-gray-600 dark:text-dark-text-secondary leading-relaxed">
            {t('homePages.enquire.footerNote')}
          </p>
        </div>
      </div>
    </div>
  );
}

