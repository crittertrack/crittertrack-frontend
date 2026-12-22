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
      return 'Negotiable';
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

  const [animal, setAnimal] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  // ------------------------------------------------
  // DERIVED ANIMAL VALUES (context card)
  // ------------------------------------------------
  const animalBirthDate = animal ? getAnimalBirthDate(animal) : null;
  const animalAgeLabel = animalBirthDate
    ? formatAnimalAge(animalBirthDate)?.label || 'Unknown'
    : 'Unknown';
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
      !formData.enquiryPurpose
    ) {
      setErrorMessage('Please fill in all required fields.');
      setSubmitStatus('error');
      return;
    }

    if (
      !formData.policyAgreements.keepingCare ||
      !formData.policyAgreements.adoptionPolicies ||
      !formData.policyAgreements.notConfirmedReservation
    ) {
      setErrorMessage('Please agree to all policy acknowledgements.');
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
        enclosureType: formData.enclosureType,
        existingMiceCount: formData.existingMiceCount,
        ...(animalId ? { animalId } : {}),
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
          'Something went wrong while sending your enquiry. Please try again later.'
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
      !!formData.contactPreference &&
      !!formData.enquiryPurpose &&
      formData.policyAgreements.keepingCare &&
      formData.policyAgreements.adoptionPolicies &&
      formData.policyAgreements.notConfirmedReservation
    );
  }, [formData]);

  // ------------------------------------------------
  // SUCCESS STATE
  // ------------------------------------------------

  if (submitStatus === 'success') {
    return (
      <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-6 pt-1 pb-6 font-sans">
        <div className="max-w-md mx-auto">
          <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8 text-center">
            <CheckCircle size={48} className="mx-auto text-green-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-800 dark:text-dark-text mb-2">
              Enquiry sent
            </h1>
            <p className="text-gray-600 dark:text-dark-text-secondary mb-6">
              Thank you for your interest! Your enquiry has been sent and I will get
              back to you as soon as possible.
            </p>
            {animal && (
              <div className="text-left mb-6">
                <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-0.5">
                  Enquiry about
                </p>
                <p className="text-sm font-semibold text-gray-700 dark:text-dark-text leading-tight break-words">
                  <AnimalNameWithFlag
                    animal={animal}
                    wrapperClassName="inline-flex items-start gap-1 text-left"
                    textClassName="inline block break-words text-left"
                  />
                </p>
              </div>
            )}
            <NavLink
              to="/"
              className="inline-flex items-center gap-1 px-4 py-2 bg-primary text-gray-900 font-semibold rounded-lg hover:bg-primary/90 transition"
            >
              <ArrowLeft size={14} /> Back to home
            </NavLink>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-6 pt-1 pb-6 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">
          {/* Back navigation */}
          <nav className="mb-6">
            <NavLink
              to="/"
              className="text-sm text-gray-500 hover:text-primary flex items-center gap-1"
            >
              <ArrowLeft size={16} /> Back home
            </NavLink>
          </nav>

          {/* Page introduction */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-3">
              Show interest
            </h1>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              Interested in one of our mice? Fill out the form below and we'll get back
              to you to discuss the ins and outs of welcoming them in your home.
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
                      alt={animal.name || 'Animal'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon size={20} className="text-primary/60" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-1.5">
                    Enquiry about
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
                    <p className="text-[10px] sm:text-xs text-gray-500 dark:text-dark-text-secondary mb-2.5">
                      {getAnimalVariety(animal)}
                    </p>
                  )}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-2 sm:gap-x-3 gap-y-1.5">
                    <div className="min-w-0">
                      <p className="text-[9px] sm:text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">
                        Sex
                      </p>
                      <p className="text-[10px] sm:text-xs font-semibold text-gray-700 dark:text-dark-text capitalize">
                        {animal.gender || animal.sex || '—'}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[9px] sm:text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">
                        Age
                      </p>
                      <p className="text-[10px] sm:text-xs font-semibold text-gray-700 dark:text-dark-text">
                        {animalAgeLabel}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[9px] sm:text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">
                        Placement
                      </p>
                      <p className="text-[10px] sm:text-xs font-semibold text-gray-700 dark:text-dark-text break-words">
                        {placement || 'Not specified'}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[9px] sm:text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">
                        Price
                      </p>
                      <p className="text-[10px] sm:text-xs font-semibold text-gray-700 dark:text-dark-text">
                        {formatPrice(
                          animal.salePriceAmount,
                          animal.salePriceCurrency
                        )}
                      </p>
                    </div>
                  </div>
                  {movingDate && (
                    <div className="mt-2 sm:mt-3">
                      <p className="text-[9px] sm:text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">
                        Expected to move
                      </p>
                      <p className="text-[10px] sm:text-xs font-semibold text-gray-700 dark:text-dark-text">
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
                Your name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange('name')}
                required
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-page-bg dark:bg-dark-surface text-gray-900 dark:text-dark-text px-3 py-2 focus:border-primary focus:outline-none transition-colors"
                placeholder="John Doe"
              />
            </div>

            {/* Email */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1.5">
                Email address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange('email')}
                required
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-page-bg dark:bg-dark-surface text-gray-900 dark:text-dark-text px-3 py-2 focus:border-primary focus:outline-none transition-colors"
                placeholder="you@example.com"
              />
            </div>

            {/* Phone */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1.5">
                Phone number <span className="text-red-500">*</span>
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
                Contact preference <span className="text-red-500">*</span>
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="contactPreference"
                    value="whatsapp"
                    checked={formData.contactPreference === 'whatsapp'}
                    onChange={(e) => setFormData((prev) => ({ ...prev, contactPreference: e.target.value }))}
                    className="primary-radio"
                  />
                  WhatsApp (preferred by me)
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="contactPreference"
                    value="email-only"
                    checked={formData.contactPreference === 'email-only'}
                    onChange={(e) => setFormData((prev) => ({ ...prev, contactPreference: e.target.value }))}
                    className="primary-radio"
                  />
                  Email only – I absolutely do not want to be contacted through WhatsApp
                </label>
              </div>
            </div>

            {/* Enquiry purpose */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1.5">
                Are you enquiring for pets or breeding? <span className="text-red-500">*</span>
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="enquiryPurpose"
                    value="pets"
                    checked={formData.enquiryPurpose === 'pets'}
                    onChange={(e) => setFormData((prev) => ({ ...prev, enquiryPurpose: e.target.value }))}
                    className="primary-radio"
                  />
                  Pets – I want to buy mice as pets
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="enquiryPurpose"
                    value="breeding"
                    checked={formData.enquiryPurpose === 'breeding'}
                    onChange={(e) => setFormData((prev) => ({ ...prev, enquiryPurpose: e.target.value }))}
                    className="primary-radio"
                  />
                  Breeding – I want to breed with them
                </label>
              </div>
            </div>

            {/* Housing & existing mice */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1.5">
                Type/size of enclosure <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="enclosureType"
                value={formData.enclosureType}
                onChange={(e) => setFormData((prev) => ({ ...prev, enclosureType: e.target.value }))}
                required
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-page-bg dark:bg-dark-surface text-gray-900 dark:text-dark-text px-3 py-2 focus:border-primary focus:outline-none transition-colors"
                placeholder="e.g. 20 gallon tank, 80cm x 40cm enclosure"
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1.5">
                Do you already have mice? <span className="text-red-500">*</span>
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="hasExistingMice"
                    value="yes"
                    checked={formData.hasExistingMice === 'yes'}
                    onChange={(e) => setFormData((prev) => ({ ...prev, hasExistingMice: e.target.value }))}
                    className="primary-radio"
                  />
                  Yes
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="hasExistingMice"
                    value="no"
                    checked={formData.hasExistingMice === 'no' || !formData.hasExistingMice}
                    onChange={(e) => setFormData((prev) => ({ ...prev, hasExistingMice: e.target.value }))}
                    className="primary-radio"
                  />
                  No
                </label>
              </div>
            </div>

            {formData.hasExistingMice === 'yes' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1.5">
                  Number of existing mice <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="existingMiceCount"
                  value={formData.existingMiceCount}
                  onChange={(e) => setFormData((prev) => ({ ...prev, existingMiceCount: e.target.value }))}
                  min="0"
                  required
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-page-bg dark:bg-dark-surface text-gray-900 dark:text-dark-text px-3 py-2 focus:border-primary focus:outline-none transition-colors"
                  placeholder="How many mice do you already have?"
                />
              </div>
            )}

            {/* Policy acknowledgements */}
            <div className="mb-4">
              <p className="text-sm font-medium text-gray-700 dark:text-dark-text mb-2">
                Acknowledgements & Information
              </p>
              <div className="space-y-2">
                <label className="flex items-center gap-2">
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
                    className="checkbox"
                  />
                  I have read the Adoption Process
                  <a
                    href="/adoption-process"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline hover:text-primary/90 transition"
                  >
                    here
                  </a>
                </label>

                <label className="flex items-center gap-2">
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
                    className="checkbox"
                  />
                  I have read the Introducing Mice page (if applicable)
                  <a
                    href="/introducing-mice"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline hover:text-primary/90 transition"
                  >
                    here
                  </a>
                </label>

                <label className="flex items-center gap-2">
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
                    className="checkbox"
                  />
                  I have read and agree with the Keeping & care guidelines <span className="text-red-500">*</span>
                  <a
                    href="/care-guidelines"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline hover:text-primary/90 transition"
                  >
                    here
                  </a>
                </label>

                <label className="flex items-center gap-2">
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
                    className="checkbox"
                  />
                  I have read and agree to the Adoption policies <span className="text-red-500">*</span>
                  <a
                    href="/adoption-policies"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline hover:text-primary/90 transition"
                  >
                    here
                  </a>
                </label>

                <label className="flex items-center gap-2">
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
                    className="checkbox"
                  />
                  I understand that submitting this enquiry does not constitute a confirmed reservation <span className="text-red-500">*</span>
                </label>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                The submit button will remain disabled until required fields are completed and required acknowledgements are checked.
              </p>
            </div>

            {/* Message */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1.5">
                Your message <span className="text-gray-400">(optional)</span>
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange('message')}
                rows={4}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-page-bg dark:bg-dark-surface text-gray-900 dark:text-dark-text px-3 py-2 focus:border-primary focus:outline-none transition-colors"
                placeholder="Anything else you want to share... (optional)"
              />
            </div>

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
                Reset Form
              </button>
              <button
                type="submit"
                disabled={submitting || !isFormValid}
                className="flex-1 sm:flex-1 rounded-lg bg-primary text-gray-900 font-semibold py-3 px-4 disabled:opacity-60 disabled:cursor-not-allowed hover:bg-primary/90 transition whitespace-nowrap"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin mr-2" />
                    Sending…
                  </>
                ) : (
                  <>
                    Send Form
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
            Sending an enquiry is the first step in the adoption process. It does not
            automatically reserve an animal. All adoptions are discussed and confirmed
            individually.
          </p>
        </div>
      </div>
    </div>
  );
}

