import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function CareGuidelines() {
  const { t } = useTranslation();
  const [openSections, setOpenSections] = useState({});

  const toggleSection = (number) => {
    setOpenSections((current) => ({
      ...current,
      [number]: !current[number],
    }));
  };

  const sections = [
    {
      number: '01',
      title: 'Housing & Enclosure',
      image: '/images/care-housing.jpg',
      imageAlt: 'A suitably furnished enclosure for fancy mice',
      summary: (
        <>
          Provide a secure enclosure with a maximum bar spacing of <strong>8 mm</strong>
          {' '}. Calculate the
          average group size using <strong>length × width ÷ 500</strong>, ideally keeping
          the group within two mice above or below that average. A solitary male needs
          an enclosure of at least <strong>55 × 39 cm</strong>.
        </>
      ),
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Recommended group sizes
          </h3>
          <p className="mb-3">
            The calculation gives an average, not a strict minimum or maximum. These
            are the recommended ranges for the enclosure sizes below:
          </p>
          <div className="overflow-x-auto mb-4">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="py-2 pr-4 font-semibold">Enclosure size</th>
                  <th className="py-2 pr-4 font-semibold">Average</th>
                  <th className="py-2 font-semibold">Recommended group</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-100 dark:border-gray-700">
                  <td className="py-2 pr-4">60 × 40 cm</td><td className="py-2 pr-4">4.8</td><td className="py-2">3–7 mice</td>
                </tr>
                <tr className="border-b border-gray-100 dark:border-gray-700">
                  <td className="py-2 pr-4">80 × 50 cm</td><td className="py-2 pr-4">8</td><td className="py-2">6–10 mice</td>
                </tr>
                <tr className="border-b border-gray-100 dark:border-gray-700">
                  <td className="py-2 pr-4">100 × 50 cm</td><td className="py-2 pr-4">10</td><td className="py-2">8–12 mice</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">120 × 50 cm</td><td className="py-2 pr-4">12</td><td className="py-2">10–14 mice</td>
                </tr>
              </tbody>
            </table>
          </div>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Why bigger isn't always better
          </h3>
          <p className="mb-3">
            Mice naturally live in social groups and establish territories within
            their environment. An enclosure that is disproportionately large for its
            group can encourage the mice to divide the space into separate territories
            rather than maintain one cohesive group. This may lead to disputes over
            hides, resources or preferred areas, potentially escalating into serious
            or even fatal fights.
          </p>
          <p>
            Larger enclosures can work, but the group size needs to be appropriate for
            the available space. The aim is to find a balance between floor area and
            group composition, rather than simply providing as much space as possible.
          </p>
        </>
      ),
    },
    {
      number: '02',
      title: 'Bedding & Enrichment',
      image: '/images/care-bedding-enrichment.jpg',
      imageAlt: 'Bedding and enrichment inside a mouse enclosure',
      summary: (
        <>
          Provide safe, dust-extracted bedding with at least <strong>10–15 cm</strong>
          {' '}of depth for digging, along with hides, tunnels and climbing opportunities.
          Exercise wheels should be approximately <strong>21–28 cm</strong> in diameter
          and have a solid running surface.
        </>
      ),
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Suitable bedding
          </h3>
          <p className="mb-2">
            Suitable examples include dust-extracted wood fibre (such as Plospan),
            hemp, Back2Nature, Carefresh, Cotton 'n Card, Ecobale, Green Mile,
            Card 'n Card, corn substrate (such as Corbo) and paper shreds.
          </p>
          <p className="mb-3">
            Hay and straw can also be offered as additional nesting and enrichment
            materials. As a precaution, freeze them before use.
          </p>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Avoid
          </h3>
          <p className="mb-3">
            Do not use clay cat litter, wooden cat litter pellets, cat litter,
            hamster cotton or wool, or fibrous materials that can form threads
            when chewed or damaged.
          </p>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Furnishings & safety
          </h3>
          <p>
            Offer a variety of hides, tunnels, ladders, cardboard boxes and climbing
            ropes. Wheels must have a solid running surface without spokes or open
            rungs, and allow mice to run without excessively bending their backs.
            Place heavy objects securely on the enclosure floor, so they cannot fall
            if mice dig underneath them.
          </p>
        </>
      ),
    },
    {
      number: '03',
      title: 'Food & Nutrition',
      image: '/images/care-food.jpg',
      imageAlt: 'A varied food mix for fancy mice',
      summary: (
        <>
          I recommend <strong>Versele-Laga Crispy Muesli Hamster</strong> as a suitable
          complete base mix for mice. It can be fed on its own; additional ingredients
          are optional and are not needed to make it suitable as a staple food.
        </>
      ),
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            My feeding approach
          </h3>
          <p className="mb-3">
            In my own mousery, I add variety with ingredients such as sunflower seeds,
            papaya, pineapple, flowers, herbs, lemon balm stalks and mealworms. These
            additions offer different flavours and textures, but they are not required
            to make the base mix suitable.
          </p>
          <p className="mb-3">
            All-in-one pellets are often chosen to reduce selective feeding, as each
            pellet contains a consistent combination of ingredients. I personally
            prefer a varied mix because it offers mice more choice between different
            ingredients, flavours and textures. 
          </p>

          <p className="mb-3">
            <strong>Mixed food and scatter feeding</strong> encourage natural foraging behaviour. 
            Rather than simply eating from a bowl, mice have to search for, find and gather their food, providing mental stimulation and an opportunity to engage in natural behaviours.
          </p>

          <p>
            I believe there is value in allowing animals some choice in what they eat,
            rather than making every mouthful identical. This is my personal feeding
            philosophy, not a claim that mice can reliably balance every nutrient
            themselves. Owners remain responsible for providing an appropriate,
            nutritionally suitable overall diet and keeping eye on the general health of their animals.
          </p>
        </>
      ),
    },
    {
      number: '04',
      title: 'Water & Hydration',
      image: '/images/care-water.jpg',
      imageAlt: 'A water bottle attached to a mouse enclosure',
      summary: (
        <>
          Always provide fresh drinking water. My mice are accustomed to water bottles.
          If you want to switch to bowls, introduce them alongside the bottle and
          check bowls at least <strong>once every hour</strong>.
        </>
      ),
      content: (
        <>
          <p className="mb-3">
            All mice from Mousery Morningstar are used to drinking from water bottles.
            If you prefer water bowls, introduce them gradually by placing a bowl
            alongside the existing bottle. Keep both available until you are certain
            the mice are drinking reliably from the bowl.
          </p>
          <p>
            Mice often dig bedding into water bowls, which can quickly make the water
            inaccessible or dirty. For that reason, bowls need to be checked at least
            once every hour. Whatever drinking method you choose, clean, accessible
            water must always be available.
          </p>
        </>
      ),
    },
    {
      number: '05',
      title: 'Temperature & Environment',
      image: '/images/care-temperature.jpg',
      imageAlt: 'A mouse enclosure placed in a comfortable indoor environment',
      summary: (
        <>
          My mice are normally kept at a consistent room temperature of approximately
          <strong> 20–22°C</strong>, outside of high summer. Avoid draughts, direct
          sunlight and sudden temperature changes.
        </>
      ),
      content: (
        <>
          <p className="mb-3">
            Mice can generally adapt to a relatively wide range of temperatures, but
            consistency is important. Sudden fluctuations higher than 4°C can be
            detrimental to their health, so avoid abrupt changes wherever possible.
          </p>
          <p>
            Consider the placement of the enclosure and keep it away from draughts
            and direct sunlight, including areas where the temperature may change
            quickly.
          </p>
        </>
      ),
    },
    {
      number: '06',
      title: 'Social Needs',
      image: '/images/care-social.jpg',
      imageAlt: 'A group of fancy mice resting together',
      summary: (
        <>
          Female mice are social animals and should be kept in groups of at least
          <strong> three</strong>. Groups do not need to have even numbers, and mice
          of different ages can live together when introduced correctly. 
          Males are exclusively placed for solitary housing.
        </>
      ),
      content: (
        <>
          <p className="mb-3">
            Female groups of three, five, six or other sizes can all work well.
            There is no requirement for every mouse in a group to be the same age.
            Males are exclusively placed for solitary housing, 
            in line with the mousery's adoption arrangements.
          </p>
          <p>
            When bringing unfamiliar female mice together, proper introductions are essential. Please follow the separate
            {' '}
            <NavLink
              to="/introducing-mice"
              className="text-primary underline hover:text-primary/90 transition"
            >
              introduction
            </NavLink>
            instructions.
          </p>
        </>
      ),
    },
    {
      number: '07',
      title: 'Cleaning & Daily Care',
      image: '/images/care-cleaning.jpg',
      imageAlt: 'A clean and naturally furnished mouse enclosure',
      summary: (
        <>
          Ideally, observe your mice daily and make sure to carry out a proper check
          at least <strong>once every three days</strong>. Avoid unnecessary daily
          spot-cleaning and excessive disturbance of their enclosure.
        </>
      ),
      content: (
        <>
          <p className="mb-3">
            Regular checks help you notice changes in behaviour, appetite, drinking
            or general condition. Daily observation is preferable, but a proper
            check at least every three days is the minimum I recommend.
          </p>
          <p className="mb-3">
            Mice rely on scent markings to recognise and feel comfortable in their
            environment. Frequent or excessive cleaning can remove these familiar
            scents, cause stress and encourage repeated marking. For that reason,
            I recommend cleaning only when and where it is genuinely needed rather
            than routinely disturbing the enclosure every day.
          </p>
          <p>
            A weekly cleaning routine is generally sufficient to keep odours under
            control. Clean water bottles regularly, including the drinking spout.
            Avoid strongly scented cleaning products; hot water, with a little
            natural vinegar if desired, is sufficient for routine cleaning.
          </p>
        </>
      ),
    },
    {
      number: '08',
      title: 'Health & Veterinary Care',
      image: '/images/care-health.jpg',
      imageAlt: 'A healthy fancy mouse being gently observed',
      summary: (
        <>
          Keep an eye out for changes in your mice's appearance, behaviour, appetite
          or breathing. If you notice concerning symptoms, contact a veterinarian
          promptly rather than waiting for them to worsen.
        </>
      ),
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Skin problems & parasites
          </h3>
          <p className="mb-3">
            Excessive scratching, hair loss, bald patches, redness, flaky skin,
            scabs or small wounds can indicate a skin problem. Mites or lice are
            possible causes, but symptoms should be assessed by a veterinarian.
            For suspected mite infestations, ivermectin is one possible treatment
            to discuss with your vet. The veterinarian must determine the
            appropriate product, dosage and treatment schedule. Ask whether the
            other mice in the group also need treatment.
          </p>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Tumours
          </h3>
          <p className="mb-3">
            It is a misconception that all rodents are equally prone to developing
            tumours. Tumour risk differs between species and, in mice, can also vary
            with age, genetic background and mouse strain. Mammary tumours are a
            recognised health concern in mice, but this does not mean every mouse
            will develop one.
          </p>
          <p className="mb-3">
            Mammary tumour development is complex. Mouse mammary tumour virus and
            genetic factors can play an important role, while hormonal influences
            and environmental stress may also affect risk. I personally believe
            that stress deserves more consideration than it often receives, but
            it would not be accurate to say that most mammary tumours are proven
            to be caused by stress.
          </p>
          <p className="mb-3">
            Check your mice regularly for new lumps or swellings, including around
            the chest, belly, sides and under the front legs. If you find a lump,
            have it assessed by a veterinarian promptly. Not every lump is a tumour,
            and only a veterinary examination can help determine what it is.
          </p>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Respiratory problems
          </h3>
          <p className="mb-3">
            Watch for frequent sniffing, sneezing, hiccup-like breathing, grunting,
            squeaking or rattling sounds. Respiratory problems can become chronic
            and may develop into serious, potentially fatal illness if left untreated.
            Contact a veterinarian promptly if you notice unusual breathing.
          </p>
          <p>
            I am not a veterinarian. If you are concerned about your mice's health,
            seek advice from a qualified veterinarian and do not delay treatment
            while waiting for a response from me.
          </p>
        </>
      ),
    },
    {
      number: '09',
      title: 'Handling & Taming',
      image: '/images/care-handling.jpg',
      imageAlt: 'A fancy mouse calmly interacting with a human hand',
      summary: (
        <>
          Mice from Mousery Morningstar are handled from birth and selected
          across generations for their temperament. They leave the mousery
          accustomed to human contact and hand-tame, but they are not trained
          to depend on people for attention or interaction.
        </>
      ),
      content: (
        <>
          <p className="mb-3">
            Mice can be handled daily, but they do not naturally seek human
            contact in the same way rats often do. Allow them to approach and
            explore at their own pace, and use treats to encourage them to climb
            onto your hand or approach you. Calm, consistent interaction helps
            maintain their confidence.
          </p>
          <p className="mb-3">
            I deliberately do not train my mice to expect treats or attention at
            a fixed time. This allows them to adapt to their new owner's routine
            rather than expecting interaction according to the schedule they
            learned at the mousery. The aim is to raise confident, approachable
            mice with a naturally good temperament, not mice that are dependent
            on a particular person.
          </p>
          <p>
            When picking them up, support their body securely and never lift
            them by the tail. Try to avoid chasing them, as this can
            undermine their trust.
          </p>
        </>
      ),
    },
    {
      number: '10',
      title: 'Breeding Expectations',
      image: '/images/care-breeding-expectations.jpg',
      imageAlt: 'A group of young fancy mice',
      summary: (
        <>
          Breeding mice means taking responsibility for every offspring, including
          surplus males. Male pups must be separated from their female siblings at
          approximately <strong>4.5 weeks</strong>, and breeders need a realistic
          plan for them before producing a litter.
        </>
      ),
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Planning for male offspring
          </h3>
          <p className="mb-3">
            Male pups need to be separated from their female siblings at around
            4.5 weeks of age to prevent accidental pregnancies. Keeping males
            together beyond this point is not a reliable long-term solution.
            Even brothers raised together can develop serious territorial
            aggression as they mature, potentially resulting in severe injuries
            or death.
          </p>
          <p className="mb-3">
            Anyone breeding mice must therefore have a realistic plan for surplus
            males before producing a litter. This may mean having suitable
            individual housing available, arranging responsible placement as
            feeder mice, or making the decision to have them humanely euthanised.
          </p>
          <p>
            These possibilities need to be considered in advance, not only once
            the litter has arrived. Breeding means taking responsibility for
            every offspring, including those that cannot be kept or placed as pets.
          </p>
        </>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-3 sm:px-6 pt-1 pb-10 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-2xl shadow-lg p-4 sm:p-6">
          <nav className="mb-5">
            <NavLink
              to="/"
              className="text-sm text-gray-500 dark:text-dark-text-secondary hover:text-primary transition-colors inline-flex items-center gap-1"
            >
              <span aria-hidden="true">←</span> {t('publicPages.goBack')}
            </NavLink>
          </nav>

          <header className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-dark-text mb-3">
              Keeping & Care Guidelines
            </h1>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              These guidelines explain the housing, care and general living
              conditions I recommend. Please read through them before bringing your new companions home.
            </p>
          </header>

          <div className="space-y-5">
            {sections.map((section, index) => {
              const isOpen = Boolean(openSections[section.number]);
              const imageFirst = index % 2 === 0;

              return (
                <section
                  key={section.number}
                  className="overflow-hidden rounded-2xl border border-pink-100 dark:border-gray-700 bg-white dark:bg-dark-card-bg shadow-sm"
                >
                  <div
                    className={`grid grid-cols-1 md:grid-cols-2 ${
                      imageFirst ? '' : 'md:[&>*:first-child]:order-2'
                    }`}
                  >
                    <div className="relative min-h-[220px] sm:min-h-[260px]">
                      <img
                        src={section.image}
                        alt={section.imageAlt}
                        className="absolute inset-0 w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>

                    <div className="p-5 sm:p-6 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-sm font-bold text-primary">
                            {section.number}
                          </span>
                          <h2 className="text-xl font-bold text-gray-800 dark:text-dark-text">
                            {section.title}
                          </h2>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-dark-text-secondary leading-relaxed">
                          {section.summary}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleSection(section.number)}
                        aria-expanded={isOpen}
                        className="mt-4 inline-flex items-center justify-between text-sm font-semibold text-primary hover:underline"
                      >
                        <span>{isOpen ? 'Show less' : 'Read more'}</span>
                        <span aria-hidden="true">{isOpen ? '↑' : '↓'}</span>
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="border-t border-pink-50 dark:border-gray-700 p-5 sm:p-6 bg-page-bg/50 dark:bg-dark-surface/50 text-gray-700 dark:text-dark-text-secondary text-sm space-y-4">
                      {section.content}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
