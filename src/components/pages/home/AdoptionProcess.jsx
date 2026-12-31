import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function AdoptionProcess() {
  const { t } = useTranslation();
  const [openStages, setOpenStages] = useState({});

  const toggleStage = (number) => {
    setOpenStages((current) => ({
      ...current,
      [number]: !current[number],
    }));
  };

  const stages = [
    {
      number: '01',
      title: t('homePages.adoptionProcess.01.title'),
      image: '/images/getting-started.jpg',
      imageAlt: t('homePages.adoptionProcess.imageAlts.01'),
      summary: t('homePages.adoptionProcess.01.summary'),
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionProcess.01.beforeEnquiry')}
          </h3>
          <p className="mb-3">
            {t('homePages.adoptionProcess.01.beforeEnquiryText')}
          </p>
          <p className="mb-3">
            {t('homePages.adoptionProcess.01.housingRequirements')}
          </p>
          <p className="mb-4">
            {t('homePages.adoptionProcess.01.longTermCommitment')}
          </p>
          <NavLink
            to="/adoption-policies"
            className="inline-flex items-center gap-2 rounded-lg bg-primary text-white px-5 py-2.5 font-medium hover:opacity-90 transition"
          >
            {t('homePages.adoptionProcess.01.readAdoptionPolicy')}
            <span aria-hidden="true">→</span>
          </NavLink>
        </>
      ),
    },
    {
      number: '02',
      title: t('homePages.adoptionProcess.02.title'),
      image: '/images/finding-your-mice.jpg',
      imageAlt: t('homePages.adoptionProcess.imageAlts.02'),
      summary: t('homePages.adoptionProcess.02.summary'),
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionProcess.02.choosingYourMice')}
          </h3>
          <p className="mb-3">
            {t('homePages.adoptionProcess.02.choosingMiceText')}
          </p>
          <p className="mb-3">
            {t('homePages.adoptionProcess.02.moreAboutMouse')}
          </p>

          <div className="mt-5 rounded-xl bg-page-bg dark:bg-dark-bg p-4">
            <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
              {t('homePages.adoptionProcess.02.preferMeetInPerson')}
            </h3>
            <p>
              {t('homePages.adoptionProcess.02.inPersonNotStandard')}
            </p>
            <NavLink
              to="/contact"
              className="inline-flex items-center gap-2 mt-3 font-semibold text-primary hover:underline"
            >
              {t('homePages.adoptionProcess.02.getInTouch')} <span aria-hidden="true">→</span>
            </NavLink>
          </div>
        </>
      ),
    },
    {
      number: '03',
      title: t('homePages.adoptionProcess.03.title'),
      image: '/images/reservation.jpg',
      imageAlt: t('homePages.adoptionProcess.imageAlts.03'),
      summary: t('homePages.adoptionProcess.03.summary'),
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionProcess.03.securingYourReservation')}
          </h3>
          <ul className="list-disc pl-5 space-y-2 mb-5">
            <li>
              {t('homePages.adoptionProcess.03.depositRequired')}
            </li>
            <li>
              {t('homePages.adoptionProcess.03.depositMustPayBefore')} <strong>{t('homePages.adoptionProcess.03.depositMustPayStrong')}</strong>{t('homePages.adoptionProcess.03.depositMustPayAfter')}
            </li>
            <li>
              {t('homePages.adoptionProcess.03.depositReceived')}
            </li>
            <li>
              {t('homePages.adoptionProcess.03.depositNonRefundable')}
            </li>
          </ul>

          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionProcess.03.planningCollection')}
          </h3>
          <ul className="list-disc pl-5 space-y-2 mb-5">
            <li>
              {t('homePages.adoptionProcess.03.offspringAge')}
            </li>
            <li>
              {t('homePages.adoptionProcess.03.collectionDateOlderBefore')} <strong>{t('homePages.adoptionProcess.03.collectionDateOlderStrong')}</strong>{t('homePages.adoptionProcess.03.collectionDateOlderAfter')}
            </li>
            <li>
              {t('homePages.adoptionProcess.03.collectionDateYounger')}
            </li>
            <li>
              {t('homePages.adoptionProcess.03.actualCollectionDate')}
            </li>
            <li>
              {t('homePages.adoptionProcess.03.petFairException')}
            </li>
          </ul>

          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionProcess.03.socialHousingArrangements')}
          </h3>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              {t('homePages.adoptionProcess.03.femalesTogether')}
            </li>
            <li>
              {t('homePages.adoptionProcess.03.malesSolitary')}
            </li>
          </ul>

          <p className="mt-4">
            {t('homePages.adoptionProcess.03.depositExpiry')}
          </p>

          <NavLink
            to="/adoption-policies"
            className="inline-flex items-center gap-2 mt-4 font-semibold text-primary hover:underline"
          >
            {t('homePages.adoptionProcess.03.readFullPolicy')} <span aria-hidden="true">→</span>
          </NavLink>
        </>
      ),
    },
    {
      number: '04',
      title: t('homePages.adoptionProcess.04.title'),
      image: '/images/preparing-for-arrival.jpg',
      imageAlt: t('homePages.adoptionProcess.imageAlts.04'),
      summary: t('homePages.adoptionProcess.04.summary'),
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionProcess.04.preparingAtHome')}
          </h3>
          <ul className="list-disc pl-5 space-y-2 mb-5">
            <li>{t('homePages.adoptionProcess.04.preparedEnclosure')}</li>
            <li>{t('homePages.adoptionProcess.04.supplies')}</li>
            <li>{t('homePages.adoptionProcess.04.introduceExisting')}</li>
            <li>{t('homePages.adoptionProcess.04.introductionProcess')}</li>
          </ul>

          <NavLink
            to="/introducing-mice"
            className="inline-flex items-center gap-2 mt-4 font-semibold text-primary hover:underline"
          >
            {t('homePages.adoptionProcess.04.learnAboutIntroducingMice')} <span aria-hidden="true">→</span>
          </NavLink>

          <div className="rounded-xl border border-primary/30 bg-page-bg dark:bg-dark-bg p-4 mb-5">
            <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
              {t('homePages.adoptionProcess.04.importantIntroducingMice')}
            </h3>
            <p>{t('homePages.adoptionProcess.04.introductionText1')}</p>
            <p className="mt-2">{t('homePages.adoptionProcess.04.introduceSeparately')}</p>
          </div>

          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionProcess.04.suitableCarrier')}
          </h3>
          <ul className="list-disc pl-5 space-y-2 mb-5">
            <li>{t('homePages.adoptionProcess.04.bringCarrier')}</li>
            <li>{t('homePages.adoptionProcess.04.cardboardNotAccepted')}</li>
            <li>{t('homePages.adoptionProcess.04.carrierVentilation')}</li>
            <li>{t('homePages.adoptionProcess.04.protectionAgainstWeather')}</li>
            <li>{t('homePages.adoptionProcess.04.colderWeather')}</li>
            <li>{t('homePages.adoptionProcess.04.warmerWeather')}</li>
            <li>{t('homePages.adoptionProcess.04.considerTemperature')}</li>
          </ul>
        </>
      ),
    },
    {
      number: '05',
      title: t('homePages.adoptionProcess.05.title'),
      image: '/images/collection-day.jpg',
      imageAlt: t('homePages.adoptionProcess.imageAlts.05'),
      summary: t('homePages.adoptionProcess.05.summary'),
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionProcess.05.checkingYourMice')}
          </h3>
          <p className="mb-3">
            {t('homePages.adoptionProcess.05.checkResponsibility')}
          </p>
          <ul className="list-disc pl-5 space-y-2 mb-3">
            <li>{t('homePages.adoptionProcess.sex')}</li>
            <li>{t('homePages.adoptionProcess.health')}</li>
            <li>{t('homePages.adoptionProcess.physicalCondition')}</li>
          </ul>
          <p className="mb-5">
            {t('homePages.adoptionProcess.05.checkEverything')}
          </p>

          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionProcess.05.completingTheAdoption')}
          </h3>
          <ul className="list-disc pl-5 space-y-2 mb-5">
            <li>{t('homePages.adoptionProcess.05.remainingFee')}</li>
            <li>{t('homePages.adoptionProcess.05.paymentOptions')}</li>
            <li>{t('homePages.adoptionProcess.05.pedigreesAvailable')}</li>
          </ul>

          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionProcess.05.takingYourMiceHome')}
          </h3>
          <p className="mb-3">
            {t('homePages.adoptionProcess.05.bringYourCarrier')}
          </p>
          <p>
            {t('homePages.adoptionProcess.05.weatherProtection')}
          </p>

          <p className="mt-5 text-sm">
            {t('homePages.adoptionProcess.05.conditionsApply')}
          </p>
          <NavLink
            to="/adoption-policies"
            className="inline-flex items-center gap-2 mt-3 font-semibold text-primary hover:underline"
          >
            {t('homePages.adoptionProcess.05.readAdoptionPolicy')} <span aria-hidden="true">→</span>
          </NavLink>
        </>
      ),
    },
    {
      number: '06',
      title: t('homePages.adoptionProcess.06.title'),
      image: '/images/settling-in.jpg',
      imageAlt: t('homePages.adoptionProcess.imageAlts.06'),
      summary: t('homePages.adoptionProcess.06.summary'),
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionProcess.06.giveThemTimeToSettle')}
          </h3>
          <ul className="list-disc pl-5 space-y-2 mb-5">
            <li>{t('homePages.adoptionProcess.06.settle1')}</li>
            <li>{t('homePages.adoptionProcess.06.settle2')}</li>
            <li>{t('homePages.adoptionProcess.06.settle3')}</li>
          </ul>

          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionProcess.06.keepAnEyeOnWellbeing')}
          </h3>
          <ul className="list-disc pl-5 space-y-2 mb-3">
            <li>{t('homePages.adoptionProcess.06.observe1')}</li>
            <li>{t('homePages.adoptionProcess.06.observe2')}</li>
            <li>{t('homePages.adoptionProcess.06.observe3')}</li>
          </ul>

          <div className="rounded-xl border border-primary/30 bg-page-bg dark:bg-dark-bg p-4 mb-5">
            <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
              {t('homePages.adoptionProcess.06.noteAboutVeterinaryCare')}
            </h3>
            <p>{t('homePages.adoptionProcess.06.notAVet')}</p>
          </div>

          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionProcess.06.introductionsToExistingMice')}
          </h3>
          <p className="mb-3">
            {t('homePages.adoptionProcess.06.introductionReminder1')}
          </p>
          <NavLink
            to="/introducing-mice"
            className="inline-flex items-center gap-2 mb-5 font-semibold text-primary hover:underline"
          >
            {t('homePages.adoptionProcess.06.readAboutIntroducingMice')} <span aria-hidden="true">→</span>
          </NavLink>

          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionProcess.06.keepInTouch')}
          </h3>
          <p className="mb-3">
            {t('homePages.adoptionProcess.06.keepInTouch1')}
          </p>
          <p>{t('homePages.adoptionProcess.06.keepInTouch2')}</p>
        </>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-0 sm:px-6 pt-1 pb-10 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-2xl shadow-lg p-4 sm:p-6">
          <nav className="mb-5">
            <NavLink
              to="/"
              className="text-sm text-gray-500 dark:text-dark-text-secondary hover:text-primary transition-colors inline-flex items-center gap-1 py-2.5 -my-2.5"
            >
              <span aria-hidden="true">←</span> {t('publicPages.goBack')}
            </NavLink>
          </nav>

          <header className="mb-8">
            <h1 className="text-2xl sm:text-4xl font-bold hyphens-auto break-words text-gray-800 dark:text-dark-text mb-3">
              {t('homePages.adoptionProcess.title')}
            </h1>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              {t('homePages.adoptionProcess.subtitle')}
            </p>
          </header>

          <div className="space-y-5">
            {stages.map((stage, index) => {
              const isOpen = Boolean(openStages[stage.number]);
              const imageFirst = index % 2 === 0;

              return (
                <section
                  key={stage.number}
                  className="overflow-hidden rounded-2xl border border-pink-100 dark:border-gray-700 bg-white dark:bg-dark-card-bg shadow-sm"
                >
                  <div
                    className={`grid grid-cols-1 md:grid-cols-2 ${
                      imageFirst ? '' : 'md:[&>*:first-child]:order-2'
                    }`}
                  >
                    <div className="relative min-h-[220px] sm:min-h-[260px]">
                      <img
                        src={stage.image}
                        alt={stage.imageAlt}
                        className="absolute inset-0 w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-4 sm:p-6 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-sm font-bold text-primary">
                            {stage.number}
                          </span>
                          <h2 className="text-xl font-bold text-gray-800 dark:text-dark-text">
                            {stage.title}
                          </h2>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-dark-text-secondary leading-relaxed">
                          {stage.summary}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleStage(stage.number)}
                        className="mt-1.5 -mb-2.5 py-2.5 self-start inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                      >
                        <span>{isOpen ? t('homePages.adoptionProcess.showLess') : t('homePages.adoptionProcess.readMore')}</span>
                        <span aria-hidden="true">{isOpen ? '↑' : '↓'}</span>
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="border-t border-pink-50 dark:border-gray-700 p-4 sm:p-6 bg-page-bg/50 dark:bg-dark-surface/50 text-gray-700 dark:text-dark-text-secondary text-sm space-y-4">
                      {stage.content}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
