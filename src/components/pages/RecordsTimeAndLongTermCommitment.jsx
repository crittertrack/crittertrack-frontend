import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const guideSections = [
  {
    title: 'Daily care is still the baseline',
    paragraphs: [
      'Feeding, fresh water, health checks, enclosure maintenance and watching group behaviour remain part of your daily routine. Having litters does not make those things any less important.',
      'On top of that, you may be checking pregnancies, monitoring births, counting and sexing pups, watching their development, changing groups, weaning youngsters and arranging separate housing. Some periods will be much busier than others.'
    ]
  },
  {
    title: 'There is work outside the enclosures too',
    paragraphs: [
      'You will need time to research traits, think about pairings, review your results, answer enquiries, communicate with prospective homes and arrange placements. Keeping records up to date is another job in itself.',
      'Think about your normal routine, work or study, holidays and busy periods. What happens if you are unexpectedly unavailable? Is there someone who can help and who knows how to care for your mice? Do not plan on the assumption that every week will go exactly as expected.'
    ]
  },
  {
    title: 'Keep proper records',
    paragraphs: [
      'Memory is not reliable enough once you are following multiple mice, litters and generations. Record information as it happens, and make a difference between what you know and what you only suspect.',
      'Useful records include the identification of each mouse and its parents; pairing dates and the animals involved; pregnancy, birth and litter dates; litter counts and sex information; visible traits and suspected carriers; health observations and veterinary concerns; developmental issues; temperament and structural assessments; and which animals were retained, retired or placed.',
      'Keep information about the whole litter, not just the youngsters you decide to keep. Unexpected outcomes and health concerns can be important when you make decisions about future pairings.'
    ]
  },
  {
    title: 'Reassess animals as they grow',
    paragraphs: [
      'A mouse you initially considered for breeding may turn out not to be suitable. A structural concern may become clearer, a health problem may appear later or you may learn something about its relatives that changes your plans.',
      'Review each litter and compare the results with what you hoped to achieve. Look at health, growth, structure, temperament and anything unexpected. Be prepared to change direction or stop using a line if the information points that way.'
    ]
  },
  {
    title: 'Your responsibility does not end at placement',
    paragraphs: [
      'Keep track of where your mice go and be prepared to answer questions after they leave. A home can become unsuitable, a reservation can be cancelled or an animal can be returned. You need to know what you will do in those situations.',
      'Retired breeding animals also need a plan. I prefer to rehome them into suitable pet homes, but they still need a place in your mousery while you find the right home.'
    ]
  },
  {
    title: 'Make breeding fit your life',
    paragraphs: [
      'A breeding program needs to fit around the time, space and resources you actually have. That may mean planning fewer pairings, keeping fewer breeding animals or taking a break between litters.',
      'You can pause. You can decide that an individual mouse should not be bred. You can stop using a line or stop breeding altogether. Having already started is not a reason to keep producing litters if your circumstances or the animals\' welfare say otherwise.'
    ]
  },
  {
    title: 'Before you begin',
    paragraphs: [
      'Can you provide daily care as well as the extra work that comes with litters? Can you keep accurate records, house separate groups and afford to care for every mouse for its entire life? Do you have veterinary support and a realistic plan for offspring, including surplus males?',
      'Most importantly, are you prepared to change your plans when something does not work out? If you are not there yet, use that as a list of things to prepare. There is no need to rush into breeding.'
    ]
  }
];

export default function RecordsTimeAndLongTermCommitment() {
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
              Records, Time &amp; Long-term Commitment
            </h1>

            <p className="text-gray-600 dark:text-dark-text-secondary italic leading-relaxed mb-5">
              The work that continues between litters and across generations
            </p>

            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              Breeding does not replace the everyday care you already provide.
              It adds to it. There are also plenty of things to keep track of
              outside the enclosures, and those can quickly build up when you
              have several groups or litters at the same time.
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
