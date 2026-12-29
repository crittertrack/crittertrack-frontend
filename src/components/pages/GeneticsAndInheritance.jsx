import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function GeneticsAndInheritance() {
  const { t } = useTranslation();

  const guideSections = [
    {
      title: t('geneticsGuide.whatYouSeeIsNotEverything.title'),
      paragraphs: [
        t('geneticsGuide.whatYouSeeIsNotEverything.p1'),
        t('geneticsGuide.whatYouSeeIsNotEverything.p2'),
        t('geneticsGuide.whatYouSeeIsNotEverything.p3')
      ]
    },
    {
      title: t('geneticsGuide.learnTraitsYouWorkWith.title'),
      paragraphs: [
        t('geneticsGuide.learnTraitsYouWorkWith.p1'),
        t('geneticsGuide.learnTraitsYouWorkWith.p2')
      ]
    },
    {
      title: t('geneticsGuide.inbreedingLinebreedingOutcrossing.title'),
      paragraphs: [
        t('geneticsGuide.inbreedingLinebreedingOutcrossing.p1'),
        t('geneticsGuide.inbreedingLinebreedingOutcrossing.p2'),
        t('geneticsGuide.inbreedingLinebreedingOutcrossing.p3'),
        t('geneticsGuide.inbreedingLinebreedingOutcrossing.p4')
      ]
    },
    {
      title: t('geneticsGuide.keepRecords.title'),
      paragraphs: [
        t('geneticsGuide.keepRecords.p1'),
        t('geneticsGuide.keepRecords.p2')
      ]
    },
    {
      title: t('geneticsGuide.pedigrees.title'),
      paragraphs: [
        t('geneticsGuide.pedigrees.p1'),
        t('geneticsGuide.pedigrees.p2'),
        t('geneticsGuide.pedigrees.p3'),
        t('geneticsGuide.pedigrees.p4')
      ]
    },
    {
      title: t('geneticsGuide.useApproachesThoughtfully.title'),
      paragraphs: [
        t('geneticsGuide.useApproachesThoughtfully.p1'),
        t('geneticsGuide.useApproachesThoughtfully.p2')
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
              {t('publicPages.geneticsTitle')}
            </h1>

            <p className="text-gray-600 dark:text-dark-text-secondary italic leading-relaxed mb-5">
              {t('publicPages.geneticsSubtitle')}
            </p>

            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              {t('publicPages.geneticsNotice')}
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
