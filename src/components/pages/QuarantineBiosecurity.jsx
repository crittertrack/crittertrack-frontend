import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const guideSections = [
  {
    title: 'Quarantine new arrivals',
    paragraphs: [
      'I recommend a two-week quarantine for new animals in a separate enclosure. Ideally, that enclosure should not be directly next to or within reach of your other enclosures. The point is to reduce contact and give you time to notice possible problems before the new arrival joins your existing animals.',
      'Quarantine is not a guarantee that an animal is free of illness or parasites. Some problems are not immediately visible, and the level of separation you can achieve in a home environment may be limited. Treat it as one part of your biosecurity routine, not as a promise that nothing can spread.'
    ]
  },
  {
    title: 'Think about the layout',
    paragraphs: [
      'A separate room can be useful, but it does not automatically create a completely separate environment. Animals and parasites do not understand room boundaries, and some parasites can crawl between nearby enclosures or surfaces.',
      'Try to keep the quarantine enclosure physically separate and avoid placing it where other mice can reach it. Think about the route you take around the room and what you touch while caring for the animals.'
    ]
  },
  {
    title: 'Handle your mice in the right order',
    paragraphs: [
      'I would always take care of my established mice first and quarantine animals last. Wash your hands before and after handling them, and avoid touching your other enclosures or animals after you have handled a quarantine mouse.',
      'Keep equipment used for quarantine separate where possible. If something needs to be used elsewhere, clean it properly first. Do not share bedding, nesting material or cleaning tools between quarantine and established groups.'
    ]
  },
  {
    title: 'Build it into your daily routine',
    paragraphs: [
      'Biosecurity works best when it is part of your normal routine rather than something you only remember when an animal looks sick. Prepare food and supplies in a way that avoids going back and forth between groups, and get into the habit of washing your hands between them.',
      'If you notice itching, scratching, hair loss, unusual behaviour or signs of illness, do not assume it is harmless. Get appropriate advice and consider whether other groups may have been exposed.'
    ]
  },
  {
  title: 'Preventative treatment and veterinary advice',
  paragraphs: [
    'I strongly recommend that every mouse entering or leaving your mousery receives preventative parasite treatment. This includes new arrivals, returning mice and animals going to another home. Parasites can be introduced or spread without obvious symptoms, so I would not rely on visual checks alone. Treating animals consistently helps reduce the risk of bringing parasites into your mousery or passing them on to others.',
    'In my own mousery, I use a veterinarian-prescribed ivermectin preparation as part of this protocol. The choice of product, application and treatment schedule should be discussed with your veterinarian. Do not copy medication doses or schedules from another breeder, as these need to be appropriate for the individual animals.'
  ]
}
];

export default function QuarantineBiosecurity() {
  const { t } = useTranslation();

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
              Quarantine &amp; Biosecurity
            </h1>

            <p className="text-gray-600 dark:text-dark-text-secondary italic leading-relaxed mb-5">
              Reducing the risk of bringing illness and parasites into your mousery
            </p>

            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              A new mouse can bring more than just a new face into your mousery.
              Illnesses and parasites can spread between animals, and once
              something has been introduced it can be difficult to get rid of.
              I recommend having a quarantine routine and sticking to it.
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
            These guides reflect my own approach and experience. Where I
            describe a personal recommendation, it should not be read as a
            universal standard. This is educational material and does not
            replace veterinary advice or checking applicable local requirements.
          </p>
        </main>
      </div>
    </div>
  );
}
