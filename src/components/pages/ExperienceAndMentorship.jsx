import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const guideSections = [
  {
    title: 'Start with keeping mice',
    paragraphs: [
      'I recommend at least one year of hands-on experience keeping mice before you start breeding. That gives you time to get to know their normal behaviour, appetite, activity, body condition and social dynamics. You also become more familiar with the everyday work: feeding, cleaning, checking water, keeping groups stable and noticing when something is not quite right.',
      'Reading guides and watching other breeders can teach you a lot, but it is not quite the same as living with mice and observing them every day. You need to know what is normal for your own animals before you can recognise when something has changed.'
    ]
  },
  {
    title: 'Find someone you can ask',
    paragraphs: [
      'I strongly recommend having an experienced breeder you can turn to. There will be questions you cannot answer from a book, especially when a litter does not go as expected or you are unsure whether a young animal should be kept for breeding.',
      'Try to find someone who is willing to talk about the difficult parts too, not just the nice litters and successful pairings. Health problems, unexpected genetics, animals that do not meet your goals and difficult placement decisions are all part of breeding. A good mentor should be able to discuss those things honestly.'
    ]
  },
  {
    title: 'You do not need a ready-made line',
    paragraphs: [
      'You do not need to start with a large collection of pedigreed mice or an established breeding line. A pedigree can be useful, but it does not automatically make an animal suitable for breeding. The animal still needs to be assessed for health, temperament, structure, condition and background.',
      'Being able to ask questions, learn and change your plans when needed is more important than simply having impressive paperwork.'
    ]
  },
  {
    title: 'Have a reason for breeding',
    paragraphs: [
      'Think about what you actually want to work towards. That might be healthy, stable pet mice with good temperaments, or it might include specific colours, markings or coat types. Whatever your goals are, appearance should never come before health and welfare.',
      'Before making a pairing, you should be able to explain what you hope to maintain, improve or learn from it. I would avoid breeding simply because you want to experience a litter or because two mice look nice together.'
    ]
  },
  {
    title: 'Keep learning',
    paragraphs: [
      'Different breeders may have different approaches, and not every confident statement you hear is necessarily correct. Ask questions, compare information and be willing to revise an opinion when you learn something new.',
      'Also remember that buying a mouse from a breeder does not guarantee that it is suitable for breeding. Every mouse is an individual and needs to be assessed on its own merits.'
    ]
  },
  {
    title: 'Before you begin',
    paragraphs: [
      'Have you kept mice long enough to recognise normal behaviour and spot changes? Do you have someone experienced you can ask for advice? Do you have a clear reason for breeding, and are you prepared for animals that do not meet your goals or find a pet home?',
      'If some of this is not in place yet, there is no need to rush. Take the time to build your experience first. Waiting for the right foundation is much easier than trying to learn everything while you already have litters to care for.'
    ]
  }
];

export default function ExperienceAndMentorship() {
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
              Experience &amp; Mentorship
            </h1>

            <p className="text-gray-600 dark:text-dark-text-secondary italic leading-relaxed mb-5">
              Getting some experience before you start breeding
            </p>

            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              I would not recommend starting a breeding programme while you are still learning the basics of keeping mice. Breeding adds another layer of responsibility, and it is much easier to deal with that when everyday care and mouse behaviour are already familiar to you.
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
