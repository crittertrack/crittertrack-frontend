import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const guideSections = [
  {
    title: 'Prepare the maternity enclosure',
    paragraphs: [
      'I clean the enclosure shortly before the expected birth and keep the setup simple. I prefer a bare maternity enclosure because very young pups can wander away from the nest and may not be able to find their way back.',
      'I avoid wheels, tunnels, tight objects and elevated platforms while the mother is nursing. Pups may stay attached to the nipples when the mother leaves the nest, so a wheel can catch or crush them. A low, open-sided hide may be suitable if there is no risk of falling or getting trapped.',
      'Use a water bottle while pups are present. I do not recommend bowls in maternity enclosures: pups can drown in them or become trapped underneath.'
    ]
  },
  {
    title: 'After the birth',
    paragraphs: [
      'Once the litter has arrived, check that the mother and pups appear well. I do a quick milk-band check to see whether the pups seem to have nursed. Keep the check calm and avoid turning it into a long disturbance.',
      'I handle pups from birth in my own setup because my mothers are accustomed to my presence and scent. That is how I work; it does not mean every mother or every situation is the same. If a mother is nervous, keep checks brief and minimise handling. Familiar bedding can help keep the enclosure recognisable to her.'
    ]
  },
  {
    title: 'First checks and development',
    paragraphs: [
      'Around 7 days, I change the bedding and provide fresh nesting material. This is also when I do the first proper count, check sexes and take photographs, usually around 7–8 days.',
      'I do not weigh my pups. I keep an eye on their general development, activity, appearance and growth. Listen for unusual or persistent squeaking and look at whether the pups seem active and well. Very visible vertebrae in the tail can be a sign that a pup is not growing well, but it is not a diagnosis on its own.',
      'If a pup is clearly failing to thrive or appears to be suffering, get veterinary advice. Sometimes the kindest decision is not to prolong suffering when a pup has no realistic chance of doing well.'
    ]
  },
  {
    title: "Food and the mother's condition",
    paragraphs: [
      'A suitable regular mouse mix is generally enough for a nursing mother. Extra fibre or protein can be offered if you want to, but I do not consider special additions mandatory for every litter.',
      'Keep an eye on the mother\'s condition, appetite and behaviour as well as the pups. Make sure she has constant access to fresh water and food, and avoid unnecessary changes or disturbances.'
    ]
  },
  {
    title: 'Weaning and separating youngsters',
    paragraphs: [
      'I normally wean youngsters at around 4.5 weeks. Sometimes I leave them until 5 weeks if they are small or need a little longer. Males and females should be separated at weaning, so make sure you have the separate enclosures ready.',
      'After separation, youngsters still need time to grow and develop. I generally keep them in grow-out groups until around 6–9 weeks, depending on how they are doing and what their next placement will be.'
    ]
  },
  {
    title: 'Young male groups',
    paragraphs: [
      'Young males can sometimes remain together until around 9–12 weeks, but this is not a guarantee that a group will stay compatible. Serious aggression can appear suddenly, even when there has been no obvious squabbling beforehand, and it can be fatal.',
      'Have spare enclosures ready and do not assume that watching a group will always give you warning. If a group becomes incompatible, separate the animals. Your housing plan needs to allow for that possibility.'
    ]
  }
];

export default function PregnancyBirthAndLitterCare() {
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
              Pregnancy, Birth &amp; Litter Care
            </h1>

            <p className="text-gray-600 dark:text-dark-text-secondary italic leading-relaxed mb-5">
              Preparing for the mother, the pups and everything that follows
            </p>

            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              A litter is not something you can simply leave to the mother and
              check again a few weeks later. Most of the time things may go
              smoothly, but you still need to know what to look for, how to keep
              the maternity enclosure safe and what comes next as the pups grow.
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
