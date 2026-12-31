import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';

const linkClassName = 'text-primary underline hover:text-primary/90';

// Link tags that can be used inside the homePages.faq translations,
// e.g. <policies>Adoption Policy</policies>
const answerLinks = {
  reservation: <NavLink to="/available-for-reservation" className={linkClassName} />,
  ready: <NavLink to="/ready-for-adoption" className={linkClassName} />,
  process: <NavLink to="/adoption-process" className={linkClassName} />,
  introducing: <NavLink to="/introducing-mice" className={linkClassName} />,
  policies: <NavLink to="/adoption-policies" className={linkClassName} />,
  breeding: <NavLink to="/summary-guide" className={linkClassName} />,
  care: <NavLink to="/care-guidelines" className={linkClassName} />,
  crittertrack: (
    // eslint-disable-next-line jsx-a11y/anchor-has-content
    <a
      href="https://crittertrack.net/"
      target="_blank"
      rel="noopener noreferrer"
      className={linkClassName}
    />
  ),
};

// Questions and the number of answer paragraphs (p1, p2, ...) each one has
const sections = [
  { number: '01', paragraphs: 4 },
  { number: '02', paragraphs: 3 },
  { number: '03', paragraphs: 3 },
  { number: '04', paragraphs: 4 },
  { number: '05', paragraphs: 4 },
  { number: '06', paragraphs: 1 },
  { number: '07', paragraphs: 2 },
  { number: '08', paragraphs: 2 },
  { number: '09', paragraphs: 2 },
  { number: '10', paragraphs: 2 },
];

export default function FAQ() {
  const { t } = useTranslation();
  const [openSections, setOpenSections] = useState({});

  const toggleSection = (number) => {
    setOpenSections((current) => ({
      ...current,
      [number]: !current[number],
    }));
  };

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
              {t('homePages.faq.title')}
            </h1>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              {t('homePages.faq.intro')}
            </p>
          </header>

          <div className="space-y-5">
            {sections.map((section) => {
              const isOpen = Boolean(openSections[section.number]);
              const sectionKey = `homePages.faq.sections.${section.number}`;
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
                        <h2 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-dark-text">
                          {t(`${sectionKey}.title`)}
                        </h2>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-dark-text-secondary leading-relaxed">
                        {t(`${sectionKey}.summary`)}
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
                    <div className="border-t border-pink-50 dark:border-gray-700 p-4 sm:p-6 bg-page-bg/50 dark:bg-dark-surface/50 text-gray-700 dark:text-dark-text-secondary text-sm space-y-4 leading-relaxed">
                      {Array.from({ length: section.paragraphs }, (_, index) => (
                        <p key={index}>
                          <Trans
                            i18nKey={`${sectionKey}.p${index + 1}`}
                            t={t}
                            components={answerLinks}
                          />
                        </p>
                      ))}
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
