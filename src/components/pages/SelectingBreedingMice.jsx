import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const guideSections = [
  {
    title: 'Look at the whole mouse',
    paragraphs: [
      'Health, temperament, structure, condition, age and reproductive history should all be part of the decision. Appearance can be one of your goals, but it should not outweigh the things that affect the animal and its offspring.',
      'Do not make a final decision based only on how a young mouse looks. Some features and problems become clearer as the animal matures, so suitability may need to be reassessed later.'
    ]
  },
  {
    title: 'Health and family background',
    paragraphs: [
      'Look at the mouse itself, but also ask about its parents, siblings and other relatives where that information is available. Early or recurring medical problems in a family are worth taking seriously.',
      'A mouse that is currently healthy is not automatically a good breeding candidate if there are concerns in its background. Equally, a pedigree does not guarantee good health. Use the information you have, and be honest about what you do not know.'
    ]
  },
  {
    title: 'Temperament matters',
    paragraphs: [
      'I would not breed from mice that show aggression, pronounced territorial behaviour or excessive flightiness. These are not traits I want to pass on, and they should not be brushed aside just because the mouse has a desirable colour or type.',
      'This is about selecting for temperament, not trying to make every mouse tame through handling. How an animal behaves and what it may pass on are part of the breeding decision.'
    ]
  },
  {
    title: 'Structure and physical faults',
    paragraphs: [
      'Pay attention to body and head shape, size and overall structure. I would exclude mice with kinked tails, spinal deformities or cranial deformities from breeding.',
      'Polydactyly is the one structural exception I personally allow. That is my own selection approach, not a general rule for every breeder or every line. If you are unsure whether something is a structural fault or could affect welfare, get an experienced opinion before making a decision.'
    ]
  },
  {
    title: 'Age and reproductive history',
    paragraphs: [
      'I personally recommend breeding females at around 5–9 months of age, with a maximum of two litters. This is my recommendation, not a universal standard, and other breeders may follow different age ranges or litter limits.',
      'In my experience, females bred somewhat later can sometimes show better maternal instincts, but that is not a guarantee. The individual mouse, her condition and her family history still matter. Do not breed a female simply because she has reached a particular age if she is not a suitable candidate.'
    ]
  },
  {
    title: 'Be prepared to change your mind',
    paragraphs: [
      'Choosing an animal for breeding does not mean you have to go through with it. If a health, temperament or structural concern appears as the mouse matures, you can decide not to breed it.',
      'That is not a failed breeding plan. It is part of selecting responsibly. A good-looking animal is never a reason to ignore something that makes you uncomfortable about passing it on.'
    ]
  }
];

export default function SelectingBreedingMice() {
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
              Selecting Breeding Mice
            </h1>

            <p className="text-gray-600 dark:text-dark-text-secondary italic leading-relaxed mb-5">
              Choosing for more than colour and appearance
            </p>

            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              Choosing breeding mice is not just a matter of picking the prettiest animals or the colours you want to work with. A mouse can look lovely and still be completely unsuitable for breeding. I look at the whole animal, its background and how it develops over time.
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
