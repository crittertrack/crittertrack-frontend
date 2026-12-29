import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const guideSections = [
  {
    title: 'Plan for more than your starting pair',
    paragraphs: [
      'For a small breeding setup, I would start by thinking in terms of 2–3 enclosures for breeding females and around 4 individual enclosures for breeding males. For every litter, allow roughly three more enclosures: one maternity enclosure, one for young females and one for young males once they are separated.',
      'On top of that, I would want around 5–10 spare enclosures for quarantine, temporary separation, surplus males and unexpected situations. These are planning figures, not a shopping list or a target number of animals. What you need depends on how many litters you plan, how many youngsters remain with you and whether any groups need to be split.',
      'Spare enclosures are not wasted space. Groups can become incompatible, a mouse may need to be isolated, a placement may fall through or you may need to separate youngsters earlier than expected. You need somewhere safe to put them when that happens.'
    ]
  },
  {
    title: 'Enclosure sizes in a breeding setup',
    paragraphs: [
      'These are examples from my own breeding setup and planning. They are not general pet-housing minimums, and they should always be considered alongside the group, the enclosure design and how long the animals will live there.',
      'For breeding females, I use around 80 × 40 cm for a group of approximately 10–12. This is a breeding context, not a recommendation for keeping a group at that size indefinitely.',
      'For individually housed breeding males, around 60 × 40 cm works well; 55 × 39 cm can also work. For a mother with a litter, or a small grow-out group, I use enclosures in the region of 45 × 30 cm to 55 × 39 cm, depending on the animals and stage.',
      'Do not use these examples as a reason to overcrowd. Watch the animals, provide enough room for normal activity and adjust when a group needs more space or needs to be split.'
    ]
  },
  {
    title: 'Maternity housing',
    paragraphs: [
      'I keep maternity enclosures simple. I prefer a solid-sided enclosure with good ventilation and no side bars. Very young pups can wander away from the nest and may not be able to find their way back, so I avoid layouts that give them lots of places to get stuck or separated.',
      'I do not use a wheel while a mother is nursing. Pups can remain attached to her nipples when she leaves the nest, and if she gets into a running wheel they can be caught, crushed or seriously injured.',
      'I also avoid elevated platforms, tunnels and very tight objects during nursing. If you want to provide a hide, choose something low and open-sided, without a fall or trapping risk.',
      'Use a water bottle while pups are present. I do not recommend bowls in maternity enclosures: pups can drown in them or become trapped underneath.',
      'I use a thin layer of regular substrate and provide separate, light nesting material that the mother can move around. I do not work with a fixed minimum bedding depth for maternity housing. The main thing is keeping the nest accessible and avoiding unnecessary hazards.'
    ]
  },
  {
    title: 'Grow-out enclosures and equipment',
    paragraphs: [
      'Once the youngsters are weaned, males and females need separate housing. Have suitable grow-out enclosures ready before you need them, with enough room and resources for the group. You may also need to split a group if it becomes unstable.',
      'Safe bar spacing matters for young mice. Around 8 mm may be workable in some grow-out situations, but I personally prefer solid-sided enclosures. Whatever you use, check that youngsters cannot squeeze through, become trapped or injure themselves.',
      'You will also need enough bottles, food dishes, hides, bedding, nesting material, cleaning supplies and secure transport containers. Keep equipment used for quarantine separate, or clean it properly before it is used elsewhere.'
    ]
  },
  {
    title: 'Do not forget the less convenient housing',
    paragraphs: [
      'Think about where you will put a mouse that needs to live alone, a group that suddenly falls out, a returned animal or a retired breeder waiting for a suitable home. These are not rare enough to ignore when planning.',
      'If your available space only works when every group stays together and every youngster leaves on time, you do not have enough flexibility. Plan your enclosure capacity around realistic outcomes, not the best-case scenario.'
    ]
  }
];

export default function SpaceHousingAndEquipment() {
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
              Space, Housing &amp; Equipment
            </h1>

            <p className="text-gray-600 dark:text-dark-text-secondary italic leading-relaxed mb-5">
              Making room for the mice you produce, not just your breeding animals
            </p>

            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              One of the easiest things to underestimate when planning a mousery is how many separate enclosures you may actually need. It is not just about housing your breeding males and females. You also need somewhere for litters, growing youngsters, quarantine and mice that cannot be placed straight away.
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
