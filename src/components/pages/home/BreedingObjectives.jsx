import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function BreedingObjectives() {
  const { t } = useTranslation();
  const [expandedSections, setExpandedSections] = useState({});

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const sections = [
    {
      id: 'health',
      number: '01',
      title: t('homePages.breedingObjectives.sections.01.title'),
      summary: t('homePages.breedingObjectives.sections.01.summary'),
      content: (
        <>
          <p>{t('homePages.breedingObjectives.sections.01.content.1')}</p>

          <p>{t('homePages.breedingObjectives.sections.01.content.2')}</p>

          <p>{t('homePages.breedingObjectives.sections.01.content.3')}</p>

          <p>{t('homePages.breedingObjectives.sections.01.content.4')}</p>
        </>
      ),
    },
    {
      id: 'temperament',
      number: '02',
      title: t('homePages.breedingObjectives.sections.02.title'),
      summary: t('homePages.breedingObjectives.sections.02.summary'),
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            {t('homePages.breedingObjectives.sections.02.humanHeading')}
          </h3>

          <p>{t('homePages.breedingObjectives.sections.02.content.1')}</p>

          <p>{t('homePages.breedingObjectives.sections.02.content.2')}</p>

          <p>{t('homePages.breedingObjectives.sections.02.content.3')}</p>

          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2 mt-5">
            {t('homePages.breedingObjectives.sections.02.otherMiceHeading')}
          </h3>

          <p>{t('homePages.breedingObjectives.sections.02.content.4')}</p>

          <p>{t('homePages.breedingObjectives.sections.02.content.5')}</p>

          <p>{t('homePages.breedingObjectives.sections.02.content.6')}</p>
        </>
      ),
    },
    {
      id: 'conformation',
      number: '03',
      title: t('homePages.breedingObjectives.sections.03.title'),
      summary: t('homePages.breedingObjectives.sections.03.summary'),
      content: (
        <>
          <p>{t('homePages.breedingObjectives.sections.03.content.1')}</p>

          <p>{t('homePages.breedingObjectives.sections.03.content.2')}</p>

          <p>{t('homePages.breedingObjectives.sections.03.content.3')}</p>
        </>
      ),
    },
    {
      id: 'varieties',
      number: '04',
      title: t('homePages.breedingObjectives.sections.04.title'),
      summary: t('homePages.breedingObjectives.sections.04.summary'),
      content: (
        <>
          <p>{t('homePages.breedingObjectives.sections.04.content.1')}</p>

          <p>{t('homePages.breedingObjectives.sections.04.content.2')}</p>
        </>
      ),
    },
    {
      id: 'genetics',
      number: '05',
      title: t('homePages.breedingObjectives.sections.05.title'),
      summary: t('homePages.breedingObjectives.sections.05.summary'),
      content: (
        <>
          <p>{t('homePages.breedingObjectives.sections.05.content.1')}</p>

          <p>{t('homePages.breedingObjectives.sections.05.content.2')}</p>
        </>
      ),
    },
    {
      id: 'improvement',
      number: '06',
      title: t('homePages.breedingObjectives.sections.06.title'),
      summary: t('homePages.breedingObjectives.sections.06.summary'),
      content: (
        <>
          <p>{t('homePages.breedingObjectives.sections.06.content.1')}</p>

          <p>{t('homePages.breedingObjectives.sections.06.content.2')}</p>
        </>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-0 sm:px-6 pt-1 pb-6 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-4 sm:p-8">

          <nav className="mb-3">
            <NavLink
              to="/"
              className="text-sm text-gray-500 hover:text-primary flex items-center gap-1 py-2.5 -my-2.5"
            >
              <span>←</span> {t('homePages.breedingObjectives.backToHome')}
            </NavLink>
          </nav>

          <h1 className="text-2xl sm:text-3xl hyphens-auto break-words font-bold text-gray-800 dark:text-dark-text mb-4">
            {t('homePages.breedingObjectives.title')}
          </h1>

          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-4">
            {t('homePages.breedingObjectives.intro')}
          </p>

          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-8">
            {t('homePages.breedingObjectives.priorities')}
          </p>

          <div className="space-y-4">
            {sections.map((section) => {
              const isExpanded = !!expandedSections[section.id];

              return (
                <section
                  key={section.id}
                  className="bg-page-bg dark:bg-dark-bg rounded-xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleSection(section.id)}
                    aria-expanded={isExpanded}
                    className="w-full text-left p-5 flex items-start gap-4 hover:bg-primary/5 transition-colors"
                  >
                    <span className="flex-shrink-0 text-sm font-bold text-primary mt-1">
                      {section.number}
                    </span>

                    <div className="flex-1 min-w-0">
                      <h2 className="text-lg font-bold text-gray-800 dark:text-dark-text mb-2">
                        {section.title}
                      </h2>

                      <p className="text-sm text-gray-600 dark:text-dark-text-secondary leading-relaxed">
                        {section.summary}
                      </p>

                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-black mt-3">
                        {isExpanded
                          ? t('homePages.breedingObjectives.readLess')
                          : t('homePages.breedingObjectives.readMore')}
                        <ChevronDown
                          size={16}
                          className={`transition-transform duration-300 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </span>
                    </div>
                  </button>

                  <div
                    className={`grid transition-all duration-300 ease-in-out ${
                      isExpanded
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-5 pb-5 pt-1 border-t border-gray-200/70 dark:border-gray-700/70">
                        <div className="text-gray-700 dark:text-dark-text-secondary leading-relaxed space-y-4 text-sm">
                          {section.content}
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>

        </div>
      </div>
    </div>
  );
}