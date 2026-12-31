
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const sections = [
  {
    number: '01',
    titleKey: 'homePages.nav.experienceMentorship',
    link: '/experience-and-mentorship'
  },
  {
    number: '02',
    titleKey: 'homePages.nav.spaceHousingEquipment',
    link: '/space-housing-and-equipment'
  },
  {
    number: '03',
    titleKey: 'homePages.nav.geneticsInheritance',
    link: '/genetics-and-inheritance'
  },
  {
    number: '04',
    titleKey: 'homePages.nav.selectingBreedingMice',
    link: '/selecting-breeding-mice'
  },
  {
    number: '05',
    titleKey: 'homePages.nav.healthWelfare',
    link: '/health-and-welfare'
  },
  {
    number: '06',
    titleKey: 'homePages.nav.quarantineBiosecurity',
    link: '/quarantine-and-biosecurity'
  },
  {
    number: '07',
    titleKey: 'homePages.nav.pregnancyBirthLitterCare',
    link: '/pregnancy-birth-and-litter-care'
  },
  {
    number: '08',
    titleKey: 'homePages.nav.finances',
    link: '/finances'
  },
  {
    number: '09',
    titleKey: 'homePages.nav.offspringPlacement',
    link: '/offspring-and-placement'
  },
  {
    number: '10',
    titleKey: 'homePages.nav.timeRecordsCommitment',
    link: '/time-records-and-commitment'
  }
];

function GuideSection({ section }) {
  const { t } = useTranslation();

  return (
    <section
      id={`section-${section.number}`}
      className="scroll-mt-8 border-t border-gray-200 dark:border-gray-700 pt-7 mt-7"
    >
      <div className="flex items-start gap-4">
        <span className="text-sm font-semibold tracking-widest text-primary pt-1">
          {section.number}
        </span>

        <div className="min-w-0 flex-1">
          <h2 className="text-xl sm:text-2xl hyphens-auto break-words font-bold text-gray-800 dark:text-dark-text mb-2">
            {t(section.titleKey)}
          </h2>

          <p className="text-gray-600 dark:text-dark-text-secondary font-medium leading-relaxed mb-4">
            {t(`homePages.guideToBreeding.sections.${section.number}.intro`)}
          </p>

          <div className="space-y-4 text-gray-700 dark:text-dark-text-secondary leading-relaxed">
            <p>{t(`homePages.guideToBreeding.sections.${section.number}.text`)}</p>
          </div>

          <div className="mt-5">
            <NavLink
              to={section.link}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            >
              {t('homePages.adoptionProcess.readMore')}
              <span aria-hidden="true">→</span>
            </NavLink>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function IwantToBreed() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-0 sm:px-6 pt-1 pb-10 font-sans">
      <div className="max-w-4xl mx-auto">
        <main className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-4 sm:p-8">
          <nav className="mb-6">
            <NavLink
              to="/"
              className="text-sm text-gray-500 hover:text-primary flex items-center gap-1 py-2.5 -my-2.5"
            >
              <span aria-hidden="true">←</span> {t('publicPages.goBack')}
            </NavLink>
          </nav>

          <header className="mb-8">
            <h1 className="text-2xl sm:text-4xl font-bold hyphens-auto break-words text-gray-800 dark:text-dark-text mb-4">
              {t('homePages.nav.guideToBreeding')}
            </h1>

            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-4">
              {t('homePages.guideToBreeding.intro')}
            </p>

            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              {t('homePages.guideToBreeding.subjects')}
            </p>
          </header>

          <div className="rounded-lg bg-primary dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 p-5 mb-8">
            <h2 className="text-lg font-bold text-gray-800 dark:text-dark-text mb-3">
              {t('homePages.guideToBreeding.startTitle')}
            </h2>

            <ol className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
              {sections.map((section) => (
                <li key={section.number}>
                  <a
                    href={`#section-${section.number}`}
                    className="text-black dark:text-white hover:text-accent dark:hover:text-accent hover:underline transition-colors"
                  >
                    <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 mr-2">
                      {section.number}
                    </span>
                    {t(section.titleKey)}
                  </a>
                </li>
              ))}
            </ol>
          </div>

          {sections.map((section) => (
            <GuideSection key={section.number} section={section} />
          ))}

          <section className="border-t border-gray-200 dark:border-gray-700 pt-7 mt-7">
            <h2 className="text-xl sm:text-2xl hyphens-auto break-words font-bold text-gray-800 dark:text-dark-text mb-3">
              {t('homePages.guideToBreeding.beforeTitle')}
            </h2>

            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              {t('homePages.guideToBreeding.beforeText')}
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}
