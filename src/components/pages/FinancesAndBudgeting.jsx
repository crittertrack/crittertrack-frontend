import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const guideSections = [
  {
    title: 'Budget for every mouse',
    paragraphs: [
      'Think of every mouse you produce as a pet you may need to keep for its entire life. That includes suitable housing, food, bedding, enrichment, routine care and veterinary treatment. It also includes the possibility that an animal may need to live alone or stay with you much longer than expected.',
      'If your budget only works when most of the litter is placed quickly, you are relying on the best-case scenario. Make sure you can cover the animals that remain with you too.'
    ]
  },
  {
    title: 'Do not rely on sales to pay the bills',
    paragraphs: [
      'Do not build your breeding budget around expected sales, reservations or adoption fees. Enquiries can fall through, people can change their minds and some animals may not be suitable for placement.',
      'Income from placements should not be what makes it possible to feed or house the animals you already have. You need to be able to provide for them regardless.'
    ]
  },
  {
    title: 'Plan for veterinary costs',
    paragraphs: [
      'Routine care is predictable; veterinary costs are not. A mouse may need an appointment, medication, treatment or emergency care at a time you did not plan for. If several animals need attention, the costs can add up quickly.',
      'Set aside money for veterinary care before you start. There is no single amount that will suit every breeder, because it depends on your numbers, local veterinary costs and the resources you have available. What matters is having a realistic plan and being able to act when an animal needs help.'
    ]
  },
  {
    title: 'Include equipment and replacement costs',
    paragraphs: [
      'Enclosures, bottles, food dishes, bedding, nesting material and cleaning supplies all need replacing eventually. You may also need extra enclosures when groups need to be separated or when a placement falls through.',
      'Do not forget the cost of keeping spare capacity. Having somewhere safe to put an animal is part of being able to care for it.'
    ]
  },
  {
    title: 'Be honest about your limits',
    paragraphs: [
      'Before making a pairing, ask yourself whether you could afford the litter if none of the youngsters were placed. Could you keep the males separately if they became incompatible? Could you pay for veterinary care and still provide the everyday supplies everyone needs?',
      'If the answer is no, reduce the number of planned litters or wait until your finances are in a better position. It is much better to plan within your means than to produce animals and hope the costs work themselves out.'
    ]
  }
];

export default function FinancesAndBudgeting() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-4 sm:px-6 pt-1 pb-10 font-sans">
      <div className="max-w-4xl mx-auto">
        <nav className="mb-6">
          <NavLink
            to="/"
            className="text-sm text-gray-500 hover:text-primary flex items-center gap-1"
          >
            <span aria-hidden="true">←</span> {t('publicPages.goBack')}
          </NavLink>
        </nav>

        <main className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-5 sm:p-8">
          <header className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-dark-text mb-2">
              Finances &amp; Budgeting
            </h1>

            <p className="text-gray-600 dark:text-dark-text-secondary italic leading-relaxed mb-5">
              Making sure you can care for every mouse, even when plans change
            </p>

            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              I would not start breeding unless I could afford to keep every
              mouse I produce. That is the most useful way I can think of to
              look at the finances. Sales and reservations are never guaranteed,
              and the animals still need care whether they find a home or not.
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
