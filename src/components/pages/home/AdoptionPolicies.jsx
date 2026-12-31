import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function AdoptionPolicies() {
  const { t } = useTranslation();
  const [openSections, setOpenSections] = useState({});

  const toggleSection = (number) => {
    setOpenSections((current) => ({
      ...current,
      [number]: !current[number],
    }));
  };

  const sections = [
    {
      number: '01',
      title: t('homePages.adoptionPolicies.sections.01.title'),
      summary: t('homePages.adoptionPolicies.sections.01.summary'),
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionPolicies.sections.01.housingTitle')}
          </h3>
          <p className="mb-3">
            {t('homePages.adoptionPolicies.sections.01.housingBefore')}
            <NavLink to="/care-guidelines" className="text-primary underline hover:text-primary/90">
              {t('homePages.adoptionPolicies.sections.01.housingLink')}
            </NavLink>
            {t('homePages.adoptionPolicies.sections.01.housingAfter')}
          </p>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionPolicies.sections.01.socialTitle')}
          </h3>
          <p className="mb-3">
            {t('homePages.adoptionPolicies.sections.01.socialBefore')}
            <NavLink to="/introducing-mice" className="text-primary underline hover:text-primary/90">
              {t('homePages.adoptionPolicies.sections.01.socialLink')}
            </NavLink>
            {t('homePages.adoptionPolicies.sections.01.socialAfter')}
          </p>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionPolicies.sections.01.healthTitle')}
          </h3>
          <p>
            {t('homePages.adoptionPolicies.sections.01.healthText')}
          </p>
        </>
      ),
    },
    {
      number: '02',
      title: t('homePages.adoptionPolicies.sections.02.title'),
      summary: t('homePages.adoptionPolicies.sections.02.summary'),
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionPolicies.sections.02.guaranteeTitle')}
          </h3>
          <p className="mb-3">
            {t('homePages.adoptionPolicies.sections.02.guaranteeText')}
          </p>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionPolicies.sections.02.conditionsTitle')}
          </h3>
          <p className="mb-3">
            {t('homePages.adoptionPolicies.sections.02.conditionsText')}
          </p>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionPolicies.sections.02.checkingTitle')}
          </h3>
          <p>
            {t('homePages.adoptionPolicies.sections.02.checkingText')}
          </p>
        </>
      ),
    },
    {
      number: '03',
      title: t('homePages.adoptionPolicies.sections.03.title'),
      summary: t('homePages.adoptionPolicies.sections.03.summary'),
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionPolicies.sections.03.securingTitle')}
          </h3>
          <ul className="list-disc pl-5 space-y-2 mb-5">
            <li>
              {t('homePages.adoptionPolicies.sections.03.securing1Before')}
              <strong>{t('homePages.adoptionPolicies.sections.03.securing1Strong')}</strong>
              {t('homePages.adoptionPolicies.sections.03.securing1After')}
            </li>
            <li>
              {t('homePages.adoptionPolicies.sections.03.securing2')}
            </li>
            <li>
              {t('homePages.adoptionPolicies.sections.03.securing3')}
            </li>
            <li>
              {t('homePages.adoptionPolicies.sections.03.securing4')}
            </li>
          </ul>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionPolicies.sections.03.arrangingTitle')}
          </h3>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              {t('homePages.adoptionPolicies.sections.03.arranging1Before')}
              <strong>{t('homePages.adoptionPolicies.sections.03.arranging1Strong')}</strong>
              {t('homePages.adoptionPolicies.sections.03.arranging1After')}
            </li>
            <li>
              {t('homePages.adoptionPolicies.sections.03.arranging2')}
            </li>
            <li>
              {t('homePages.adoptionPolicies.sections.03.arranging3')}
            </li>
            <li>
              {t('homePages.adoptionPolicies.sections.03.arranging4')}
            </li>
          </ul>
          <p className="mt-4">
            {t('homePages.adoptionPolicies.sections.03.expiry')}
          </p>
        </>
      ),
    },
    {
      number: '04',
      title: t('homePages.adoptionPolicies.sections.04.title'),
      summary: t('homePages.adoptionPolicies.sections.04.summary'),
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionPolicies.sections.04.checkingTitle')}
          </h3>
          <p className="mb-3">
            {t('homePages.adoptionPolicies.sections.04.checking1')}
          </p>
          <p className="mb-3">
            {t('homePages.adoptionPolicies.sections.04.checking2')}
          </p>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionPolicies.sections.04.paymentTitle')}
          </h3>
          <p>
            {t('homePages.adoptionPolicies.sections.04.paymentText')}
          </p>
        </>
      ),
    },
    {
      number: '05',
      title: t('homePages.adoptionPolicies.sections.05.title'),
      summary: t('homePages.adoptionPolicies.sections.05.summary'),
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionPolicies.sections.05.reschedulingTitle')}
          </h3>
          <ul className="list-disc pl-5 space-y-2 mb-5">
            <li>
              {t('homePages.adoptionPolicies.sections.05.rescheduling1')}
            </li>
            <li>
              {t('homePages.adoptionPolicies.sections.05.rescheduling2')}
            </li>
            <li>
              {t('homePages.adoptionPolicies.sections.05.rescheduling3Before')}
              <strong>{t('homePages.adoptionPolicies.sections.05.rescheduling3Strong')}</strong>
              {t('homePages.adoptionPolicies.sections.05.rescheduling3After')}
            </li>
            <li>
              {t('homePages.adoptionPolicies.sections.05.rescheduling4')}
            </li>
          </ul>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionPolicies.sections.05.missedTitle')}
          </h3>
          <p className="mb-3">
            {t('homePages.adoptionPolicies.sections.05.missed1')}
          </p>
          <p>
            {t('homePages.adoptionPolicies.sections.05.missed2')}
          </p>
        </>
      ),
    },
    {
      number: '06',
      title: t('homePages.adoptionPolicies.sections.06.title'),
      summary: t('homePages.adoptionPolicies.sections.06.summary'),
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionPolicies.sections.06.pedigreeTitle')}
          </h3>
          <p className="mb-3">
            {t('homePages.adoptionPolicies.sections.06.pedigreeText')}
          </p>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionPolicies.sections.06.ownershipTitle')}
          </h3>
          <p className="mb-3">
            {t('homePages.adoptionPolicies.sections.06.ownership1')}
          </p>
          <p className="mb-3">
            {t('homePages.adoptionPolicies.sections.06.ownership2Before')}{' '}
            <a
              href="https://crittertrack.net/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline hover:text-primary/90"
            >
              {t('homePages.adoptionPolicies.sections.06.ownershipLink')}
            </a>
            {t('homePages.adoptionPolicies.sections.06.ownership2After')}
          </p>
        </>
      ),
    },
    {
      number: '07',
      title: t('homePages.adoptionPolicies.sections.07.title'),
      summary: t('homePages.adoptionPolicies.sections.07.summary'),
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionPolicies.sections.07.rehomeTitle')}
          </h3>
          <p className="mb-3">
            {t('homePages.adoptionPolicies.sections.07.rehomeText')}
          </p>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.adoptionPolicies.sections.07.returnsTitle')}
          </h3>
          <p>
            {t('homePages.adoptionPolicies.sections.07.returnsText')}
          </p>
        </>
      ),
    },
    {
      number: '08',
      title: t('homePages.adoptionPolicies.sections.08.title'),
      summary: t('homePages.adoptionPolicies.sections.08.summary'),
      content: (
        <>
          <p>
            {t('homePages.adoptionPolicies.sections.08.text')}
          </p>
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
              {t('homePages.adoptionPolicies.title')}
            </h1>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              {t('homePages.adoptionPolicies.subtitle')}
            </p>
          </header>

          <div className="space-y-5">
            {sections.map((section, index) => {
              const isOpen = Boolean(openSections[section.number]);
              return (
                <section
                  key={section.number}
                  className="overflow-hidden rounded-2xl border border-pink-100 dark:border-gray-700 bg-white dark:bg-dark-card-bg shadow-sm"
                >
                  <div className="p-4 sm:p-6 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-sm font-bold text-primary">
                            {section.number}
                          </span>
                          <h2 className="text-xl font-bold text-gray-800 dark:text-dark-text">
                            {section.title}
                          </h2>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-dark-text-secondary leading-relaxed">
                          {section.summary}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleSection(section.number)}
                        aria-expanded={isOpen}
                        className="mt-1.5 -mb-2.5 py-2.5 self-start inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                      >
                        <span>{isOpen ? t('homePages.adoptionProcess.showLess') : t('homePages.adoptionProcess.readMore')}</span>
                        <span aria-hidden="true">{isOpen ? '↑' : '↓'}</span>
                      </button>
                  </div>

                  {isOpen && (
                    <div className="border-t border-pink-50 dark:border-gray-700 p-4 sm:p-6 bg-page-bg/50 dark:bg-dark-surface/50 text-gray-700 dark:text-dark-text-secondary text-sm space-y-4">
                      {section.content}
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
