import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const guideSections = [
  {
    title: 'Plan for every outcome',
    paragraphs: [
      'Some youngsters may be suitable for pet homes, some may be kept for your own program and some may need another destination. A reservation or enquiry is not a guarantee that an animal will leave your care.',
      'Do not assume every pup will be suitable for a pet home, that every enquiry will turn into a placement or that a rescue will take animals you deliberately bred. If a placement falls through, the responsibility remains yours.'
    ]
  },
  {
    title: 'Surplus males need a plan of their own',
    paragraphs: [
      'In my experience, I would not expect to place more than half of the males as pets. Plan on the basis that a substantial proportion may need another suitable destination. If your plan only works when nearly every male is adopted, it is not realistic enough.',
      'You do not need to own snakes yourself, but you do need a reliable arrangement for surplus males before you start breeding. That might be a trusted person who keeps snakes, local enquiries or communities, or a store that accepts feeder mice. Make sure the arrangement is real and agreed in advance.',
      'If you intend for surplus males to be used as feeder animals, make that part of your plan from the beginning. It should not be a last-minute solution after you have produced more mice than you can house. Be clear about the destination and make sure the transfer is handled appropriately.'
    ]
  },
  {
    title: 'Do not use rescues as an outlet',
    paragraphs: [
      'I do not consider a rescue a solution for surplus offspring. Rescues are there to help animals in need, not to provide breeders with somewhere to send mice they have deliberately produced.',
      'If a placement falls through, you need to keep that mouse safely until another suitable arrangement is available. That means having the space, supplies and money to do so.'
    ]
  },
  {
    title: 'Sex separation and young male groups',
    paragraphs: [
      'Males and females need to be separated at weaning. Plan separate grow-out housing and have extra enclosures available in case a group needs to be split.',
      'In my experience, young male groups may sometimes stay together until around 9–12 weeks. However, compatibility can change suddenly. Serious aggression can happen without obvious earlier warning and may be fatal. Do not assume that a group is safe just because it has been peaceful so far, and do not rely on observation to guarantee that it will remain compatible.',
      'Your plan needs to include what you will do if males need to be separated earlier than expected. Do not wait until there is a fight to think about where they will go.'
    ]
  },
  {
    title: 'Female offspring and pet homes',
    paragraphs: [
      'Female youngsters also need a placement plan. Make sure prospective homes have suitable housing and compatible companions, and that they understand the needs of mice. Do not place an animal simply because someone is willing to take it.',
      'Give people accurate information and keep track of where your animals go. Be prepared to answer questions after placement and to help if a home becomes unsuitable.'
    ]
  },
  {
    title: 'Retired breeders, cancellations and returns',
    paragraphs: [
      'My preference is to rehome retired breeding animals into suitable pet homes rather than keeping a separate retirement enclosure indefinitely. That does not mean you can count on them leaving immediately. You still need room for them while you look for the right home.',
      'Think about cancelled reservations, unsuitable homes and animals that are returned. Your ability to care for a mouse should never depend on the original plan working perfectly.'
    ]
  },
  {
    title: 'If the plan does not work',
    paragraphs: [
      'If you cannot house the animals that remain, or you do not have a reliable plan for surplus males, reduce the number of litters or wait before breeding. Producing fewer litters is better than producing animals without a workable plan for their care.'
    ]
  }
];

export default function OffspringSurplusMalesAndPlacement() {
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
              Offspring, Surplus Males &amp; Placement
            </h1>

            <p className="text-gray-600 dark:text-dark-text-secondary italic leading-relaxed mb-5">
              Having a plan for every mouse before the first pairing
            </p>

            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              Before you breed a litter, you should already have an idea of
              where every youngster could go. Not every mouse will find a pet
              home, and you cannot make those plans after the litter has
              arrived. You need to be prepared to keep the animals yourself for
              as long as necessary.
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
