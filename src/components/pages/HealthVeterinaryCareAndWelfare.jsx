import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const guideSections = [
  {
    title: 'Learn what is normal for your mice',
    paragraphs: [
      "Mice are very good at hiding illness. By the time you notice obvious symptoms, a problem may already have progressed quite far. This is why daily observation matters. Get familiar with each mouse's normal activity, appetite, breathing, posture, body condition and behaviour.",
      'Do not wait for a mouse to look seriously unwell before taking a change seriously. If something seems wrong, seek veterinary advice promptly. A breeder should know where to go for help before an emergency happens.'
    ]
  },
  {
    title: 'Have veterinary support',
    paragraphs: [
      'Find a veterinarian who is willing and able to see mice, and know how you will contact them outside normal opening hours. Not every veterinary practice has the same experience with small rodents, so it is worth finding out in advance.',
      'Veterinary treatment options for mice can be limited, and their condition can change quickly. You may sometimes need to make decisions without having a perfect solution available. Ask your veterinarian about the options for the individual animal rather than relying on general advice from other keepers.'
    ]
  },
  {
    title: 'Be ready for difficult welfare decisions',
    paragraphs: [
      'Sadly, there are situations where treatment is not realistic or where an animal is suffering and is unlikely to recover. Humane euthanasia may be the kindest option. You should know how to access this through a veterinarian or another legally permitted and appropriately competent route.',
      'This is not something to leave until you are facing an emergency. Think about it beforehand and make sure you have a realistic plan. I am not going to provide euthanasia instructions here; decisions and methods need to be handled safely, humanely and within applicable requirements.'
    ]
  },
  {
    title: 'Watch mothers and litters',
    paragraphs: [
      "Pregnancy, birth and nursing all bring their own risks. Keep an eye on the mother's condition and behaviour, and check that the pups appear to be developing. If the mother seems unwell, is struggling or you are concerned about the litter, contact a veterinarian.",
      'Not every pup will thrive. If a youngster is clearly suffering or failing to develop, seek veterinary guidance rather than prolonging suffering because you feel you have to save every pup. These can be difficult decisions, but the animal\'s welfare has to come first.'
    ]
  },
  {
    title: 'Budget for the unexpected',
    paragraphs: [
      'Routine costs are only part of keeping breeding mice. You also need to be able to pay for veterinary consultations, treatment and emergencies. Do not assume that because your mice are healthy now, they will never need veterinary care.',
      'Set money aside before you start breeding. Your ability to care for the animals should not depend on whether a litter sells or whether an unexpected bill happens to arrive at a convenient time.'
    ]
  }
];

export default function HealthVeterinaryCareAndWelfare() {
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
              Health, Veterinary Care &amp; Welfare
            </h1>

            <p className="text-gray-600 dark:text-dark-text-secondary italic leading-relaxed mb-5">
              Being prepared for illness, emergencies and difficult decisions
            </p>

            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              Breeding means taking responsibility for the health of the mother and every pup, including the ones that may not develop as expected. Not every problem can be prevented, and not every mouse can be saved. You need to be prepared for both the practical and the difficult parts.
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
