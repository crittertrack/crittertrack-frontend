import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function HealthVeterinaryCareAndWelfare() {
  const { t } = useTranslation();

  const guideSections = [
    {
      title: t('healthGuide.learnWhatIsNormal.title'),
      paragraphs: [
        t('healthGuide.learnWhatIsNormal.p1'),
        t('healthGuide.learnWhatIsNormal.p2')
      ]
    },
    {
      title: t('healthGuide.haveVeterinarySupport.title'),
      paragraphs: [
        t('healthGuide.haveVeterinarySupport.p1'),
        t('healthGuide.haveVeterinarySupport.p2')
      ]
    },
    {
      title: t('healthGuide.beReadyForDifficultWelfareDecisions.title'),
      paragraphs: [
        t('healthGuide.beReadyForDifficultWelfareDecisions.p1'),
        t('healthGuide.beReadyForDifficultWelfareDecisions.p2')
      ]
    },
    {
      title: t('healthGuide.watchMothersAndLitters.title'),
      paragraphs: [
        t('healthGuide.watchMothersAndLitters.p1'),
        t('healthGuide.watchMothersAndLitters.p2')
      ]
    },
    {
      title: t('healthGuide.budgetForTheUnexpected.title'),
      paragraphs: [
        t('healthGuide.budgetForTheUnexpected.p1'),
        t('healthGuide.budgetForTheUnexpected.p2')
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-4 sm:px-6 pt-1 pb-10 font-sans">
      <div className="max-w-4xl mx-auto">
        <main className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-5 sm:p-8">
          <nav className="mb-6">
            <NavLink
              to="/"
              className="text-sm text-gray-500 hover:text-primary flex items-center gap-1"
            >
              <span aria-hidden="true">←</span> {t('publicPages.goBack')}
            </NavLink>
          </nav>
          <header className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-dark-text mb-2">
              {t('publicPages.healthTitle')}
            </h1>

            <p className="text-gray-600 dark:text-dark-text-secondary italic leading-relaxed mb-5">
              {t('publicPages.healthSubtitle')}
            </p>

            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              {t('publicPages.healthNotice')}
            </p>
          </header>

          <div className="space-y-7">
            {guideSections.map((section, index) => (
              <section
                key={section.title}
                className={index === 0 ? '' : 'border-t border-gray-200 dark:border-gray-700 pt-7'}
              >
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-dark-text mb-3">
                  {section.title}
                </h2>

                <div className="space-y-4 text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                  {section.paragraphs.map((paragraph, paragraphIndex) => (
                    <p key={paragraphIndex}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <p className="border-t border-gray-200 dark:border-gray-700 mt-8 pt-5 text-sm italic text-gray-500 dark:text-dark-text-secondary leading-relaxed">
            These guides reflect my own approach and experience. Where I describe a personal recommendation, it should not be read as a universal standard. This is educational material and does not replace veterinary advice or checking applicable local requirements.
          </p>
        </main>
      </div>
    </div>
  );
}
