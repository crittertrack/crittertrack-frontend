
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const stages = [
  {
    number: '01',
    title: 'Getting Started',
    image: '/getting-started.jpg',
    imageAlt: 'Getting started with adopting fancy mice',
    summary:
      'Considering adopting mice from Mousery Morningstar? Before getting in touch, please take a moment to read our Adoption Policy and familiarise yourself with our housing, care and adoption requirements.',
    content: (
      <>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
          Before enquiring
        </h3>
        <p className="mb-3">
          Please read the Adoption Policy carefully before contacting me.
          It contains important information about my adoption requirements,
          housing standards and the responsibilities involved in keeping fancy mice.
        </p>
        <p className="mb-3">
          Make sure you understand the housing requirements, including appropriate
          enclosure sizes, social housing arrangements and the ongoing costs of
          keeping mice.
        </p>
        <p className="mb-4">
          Adopting animals is a long-term commitment. Please take the time to
          consider whether you can provide them with a suitable and permanent home.
        </p>
        <NavLink
          to="/adoption-policies"
          className="inline-flex items-center gap-2 rounded-lg bg-primary text-white px-5 py-2.5 font-medium hover:opacity-90 transition"
        >
          Read the Adoption Policy
          <span aria-hidden="true">→</span>
        </NavLink>
      </>
    ),
  },
  {
    number: '02',
    title: 'Finding Your Mice',
    image: '/finding-your-mice.jpg',
    imageAlt: 'Fancy mice available for adoption',
    summary:
      'Browse our available mice and find the little ones that capture your heart. Our standard adoption process is based on photographs, allowing you to choose your mice from the comfort of your home.',
    content: (
      <>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
          Choosing your mice
        </h3>
        <p className="mb-3">
          Available mice are presented through photographs, and you can choose
          the individual mice you are interested in based on their pictures.
          This is the standard way I handle adoptions.
        </p>
        <p className="mb-3">
          If you would like to know more about a particular mouse, you are
          welcome to ask about their personality, temperament and individual
          characteristics. I am happy to share what I have observed about them.
        </p>

        <div className="mt-5 rounded-xl bg-page-bg dark:bg-dark-bg p-4">
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Would you prefer to meet the mice in person?
          </h3>
          <p>
            In-person selection is not part of my standard adoption process.
            Visits for this purpose are considered individually and depend on
            my availability, current bookings, schedule and personal circumstances.
            Please contact me beforehand to enquire about the possibility.
          </p>
          <NavLink
            to="/contact"
            className="inline-flex items-center gap-2 mt-3 font-semibold text-primary hover:underline"
          >
            Get in touch <span aria-hidden="true">→</span>
          </NavLink>
        </div>
      </>
    ),
  },
  {
    number: '03',
    title: 'Reservation',
    image: '/reservation.jpg',
    imageAlt: 'Fancy mice together',
    summary:
      "Once you've chosen your mice, we'll discuss the details and confirm whether the reservation can go ahead. A reservation is only secured once the required deposit has been received.",
    content: (
      <>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
          Securing your reservation
        </h3>
        <ul className="list-disc pl-5 space-y-2 mb-5">
          <li>
            Once we've mutually agreed on the reservation, a deposit of 50%
            of the total adoption fee is required.
          </li>
          <li>
            The deposit must be paid within <strong>48 hours</strong> of
            reservation approval.
          </li>
          <li>
            Your reservation is only secured once the deposit has been received.
          </li>
          <li>
            The deposit is non-refundable if you decide not to proceed with
            the adoption.
          </li>
        </ul>

        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
          Planning collection
        </h3>
        <ul className="list-disc pl-5 space-y-2 mb-5">
          <li>
            My offspring can normally move to their new homes from six weeks
            of age, with exceptions where appropriate.
          </li>
          <li>
            For mice that are already six weeks or older, an agreed collection
            date must be arranged within <strong>14 days</strong> of securing
            the reservation.
          </li>
          <li>
            For younger mice, this 14-day period starts on the date they reach
            six weeks of age.
          </li>
          <li>
            The actual collection date may be later than this 14-day period.
          </li>
          <li>
            This appointment requirement does not apply to collections
            arranged at a pet fair.
          </li>
        </ul>

        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
          Social-housing arrangements
        </h3>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            Females are normally only placed together with other mice, or
            when there are already mice present in their new home. Mice are
            highly social animals and should not be kept alone.
          </li>
          <li>
            Males are placed exclusively for solitary housing. Keeping males
            together is not recommended and is not permitted under my
            Adoption Policy.
          </li>
        </ul>

        <p className="mt-4">
          If the deposit is not received within 48 hours, or no collection
          date has been arranged within the applicable 14-day period,
          the reservation automatically expires without further notice.
        </p>

        <NavLink
          to="/adoption-policies"
          className="inline-flex items-center gap-2 mt-4 font-semibold text-primary hover:underline"
        >
          Read the full Adoption Policy <span aria-hidden="true">→</span>
        </NavLink>
      </>
    ),
  },
  {
    number: '04',
    title: 'Preparing for Arrival',
    image: '/preparing-for-arrival.jpg',
    imageAlt: 'A prepared enclosure for fancy mice',
    summary:
      'Before collection day, make sure your home and transportation arrangements are ready. A suitable environment, safe transport and proper preparation for introductions will help your new mice make a comfortable transition.',
    content: (
      <>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
          Preparing at home
        </h3>
        <ul className="list-disc pl-5 space-y-2 mb-5">
          <li>
            Have a suitable, fully prepared enclosure ready before collection.
          </li>
          <li>
            Make sure you have all the necessary supplies and equipment.
          </li>
          <li>
            If you already keep mice, consider how and when you intend to
            introduce your new mice to your existing group.
          </li>
          <li>
            Familiarise yourself with the proper introduction process
            beforehand. You can find more information on our dedicated
            Introducing Mice page.
          </li>
        </ul>

        <div className="rounded-xl border border-primary/30 bg-page-bg dark:bg-dark-bg p-4 mb-5">
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Important: introducing mice
          </h3>
          <p>
            New mice must never simply be placed directly into an existing
            group's enclosure. Introductions must always be carried out
            carefully and appropriately. Putting unfamiliar mice together
            without a proper introduction can result in serious injuries
            or even fatal fights.
          </p>
          <p className="mt-2">
            You may choose to house your new mice separately at first and
            introduce them to your existing group later, on your own terms.
            Just make sure you understand the proper introduction process
            before attempting it.
          </p>
          <NavLink
            to="/introducing-mice"
            className="inline-flex items-center gap-2 mt-3 font-semibold text-primary hover:underline"
          >
            Learn about introducing mice <span aria-hidden="true">→</span>
          </NavLink>
        </div>

        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
          A suitable transportation carrier
        </h3>
        <ul className="list-disc pl-5 space-y-2 mb-5">
          <li>
            Bring a proper, secure transportation carrier suitable for mice.
          </li>
          <li>
            Cardboard boxes and makeshift containers are not accepted.
            Mice can chew through them and escape.
          </li>
          <li>
            The carrier must provide adequate ventilation and prevent
            the mice from escaping during transport.
          </li>
        </ul>

        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
          Protection against the weather
        </h3>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            During colder weather, bring a blanket or similar covering
            to help protect the carrier against cold temperatures and wind.
          </li>
          <li>
            During warmer weather, bring suitable cooling supplies to
            help prevent overheating.
          </li>
          <li>
            Always consider the temperature throughout the journey,
            not just when leaving home.
          </li>
        </ul>
      </>
    ),
  },
  {
    number: '05',
    title: 'Collection Day',
    image: '/collection-day.jpg',
    imageAlt: 'A fancy mouse ready for its new home',
    summary:
      'Collection day has arrived! We will complete the handover together, giving you the opportunity to check your new mice before they begin their journey to their new home.',
    content: (
      <>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
          Checking your mice
        </h3>
        <p className="mb-3">
          At collection, it is your responsibility to assess each mouse
          yourself and confirm that you are happy with their:
        </p>
        <ul className="list-disc pl-5 space-y-2 mb-3">
          <li>{t('homePages.adoptionProcess.sex')}</li>
          <li>{t('homePages.adoptionProcess.health')}</li>
          <li>{t('homePages.adoptionProcess.physicalCondition')}</li>
        </ul>
        <p className="mb-5">
          Please check everything carefully before accepting the animals.
          If something is unclear or you are not satisfied with an animal,
          discuss this with me before the handover is completed. In case
          of doubt or non-acceptance, the adoption agreement is terminated.
        </p>

        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
          Completing the adoption
        </h3>
        <ul className="list-disc pl-5 space-y-2 mb-5">
          <li>
            Any remaining adoption fee must be settled at collection.
          </li>
          <li>
            Payment can be made in cash or through iDEAL.
          </li>
          <li>
            Pedigrees can be provided upon request.
          </li>
        </ul>

        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
          Taking your mice home
        </h3>
        <p className="mb-3">
          Please bring your own suitable, secure and well-ventilated
          transportation carrier.
        </p>
        <p>
          Make sure you have appropriate protection against the weather,
          whether that means insulation against cold or suitable cooling
          provisions during warmer weather. Your mice should be transported
          as safely and comfortably as possible.
        </p>

        <p className="mt-5 text-sm">
          Once the animals have been handed over, the conditions of the
          Adoption Policy and applicable health guarantee apply.
        </p>
        <NavLink
          to="/adoption-policies"
          className="inline-flex items-center gap-2 mt-3 font-semibold text-primary hover:underline"
        >
          Read the Adoption Policy <span aria-hidden="true">→</span>
        </NavLink>
      </>
    ),
  },
  {
    number: '06',
    title: 'Settling In',
    image: '/settling-in.jpg',
    imageAlt: 'A fancy mouse settling into its new home',
    summary:
      'Your new companions are finally home! Give them time to adjust to their new surroundings, settle into their enclosure and become familiar with their new environment at their own pace.',
    content: (
      <>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
          Give them time to settle
        </h3>
        <ul className="list-disc pl-5 space-y-2 mb-5">
          <li>
            Allow your mice some peace and quiet after their journey.
          </li>
          <li>
            Give them time to explore their new enclosure without too much
            disturbance.
          </li>
          <li>
            Avoid overwhelming them with handling or too many new
            experiences straight away.
          </li>
        </ul>

        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
          Keep an eye on their wellbeing
        </h3>
        <ul className="list-disc pl-5 space-y-2 mb-3">
          <li>
            Observe their eating, drinking, activity and general behaviour.
          </li>
          <li>
            Make sure they are adjusting comfortably to their new environment.
          </li>
          <li>
            If you notice anything unusual or concerning, you are welcome
            to contact me with questions.
          </li>
        </ul>

        <div className="rounded-xl border border-primary/30 bg-page-bg dark:bg-dark-bg p-4 mb-5">
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            A note about veterinary care
          </h3>
          <p>
            Please remember that I am not a veterinarian. If you have any
            concerns about your mice's health, or are in any doubt, consult
            a qualified veterinarian. Do not delay veterinary care while
            waiting for a response from me.
          </p>
        </div>

        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
          Introductions to existing mice
        </h3>
        <p className="mb-3">
          If you have chosen to introduce your new mice to an existing group,
          make sure you follow a proper introduction process. Never place
          unfamiliar mice directly into an established group's enclosure.
        </p>
        <NavLink
          to="/introducing-mice"
          className="inline-flex items-center gap-2 mb-5 font-semibold text-primary hover:underline"
        >
          Read about introducing mice <span aria-hidden="true">→</span>
        </NavLink>

        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
          Keep in touch!
        </h3>
        <p className="mb-3">
          Although your mice have found their new home, I would love to hear
          how they are doing! Updates, photos and little stories about their
          lives are always very welcome. Seeing them grow, develop and become
          part of your family is one of the most rewarding parts of breeding
          for me.
        </p>
        <p>
          Your updates also help me follow the development of my lines,
          learn from my breeding decisions and continuously improve the
          health, temperament and quality of future generations.
          Sharing updates is entirely voluntary, of course, but please know
          that every little update is genuinely appreciated!
        </p>
      </>
    ),
  },
];

export default function AdoptionProcess() {
  const { t } = useTranslation();
  const [openStages, setOpenStages] = useState({});

  const toggleStage = (number) => {
    setOpenStages((current) => ({
      ...current,
      [number]: !current[number],
    }));
  };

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
              Adoption Process
            </h1>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              Interested in adopting mice from Mousery Morningstar?
              Here is a step-by-step guide to what you can expect, from
              your first enquiry to welcoming your new companions home.
            </p>
          </header>

          <div className="space-y-5">
            {stages.map((stage, index) => {
              const isOpen = Boolean(openStages[stage.number]);
              const imageFirst = index % 2 === 0;

              return (
                <section
                  key={stage.number}
                  className="overflow-hidden rounded-2xl border border-pink-100 dark:border-gray-700 bg-white dark:bg-dark-card-bg shadow-sm"
                >
                  <div
                    className={`grid grid-cols-1 md:grid-cols-2 ${
                      imageFirst ? '' : 'md:[&>*:first-child]:order-2'
                    }`}
                  >
                    <div className="relative min-h-[220px] sm:min-h-[260px]">
                      <img
                        src={stage.image}
                        alt={stage.imageAlt}
                        className="absolute inset-0 w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>

                    <div className="p-5 sm:p-6 flex flex-col justify-center">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full bg-primary text-white font-bold text-sm">
                          {stage.number}
                        </span>
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-dark-text">
                          {stage.title}
                        </h2>
                      </div>

                      <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                        {stage.summary}
                      </p>

                      <button
                        type="button"
                        onClick={() => toggleStage(stage.number)}
                        aria-expanded={isOpen}
                       className="mt-5 self-start inline-flex items-center gap-2 rounded-lg px-4 py-2.5 bg-page-bg dark:bg-dark-bg text-black dark:text-dark-text font-semibold hover:bg-pink-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        {isOpen ? 'Show less' : 'Read more'}
                        <span
                          className={`inline-block transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        >
                          ↓
                        </span>
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="border-t border-pink-100 dark:border-gray-700 px-5 sm:px-7 py-6 text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                      {stage.content}
                    </div>
                  )}
                </section>
              );
            })}
          </div>

          <div className="mt-8 rounded-2xl bg-page-bg dark:bg-dark-bg p-5 sm:p-6 text-center">
            <h2 className="text-xl font-bold text-gray-800 dark:text-dark-text mb-2">
              Have questions?
            </h2>
            <p className="text-gray-700 dark:text-dark-text-secondary mb-4">
              If you have any questions about the adoption process or would
              like to enquire about available mice, feel free to get in touch.
            </p>
            <NavLink
              to="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-white px-6 py-3 font-semibold hover:opacity-90 transition"
            >
              Contact Me <span aria-hidden="true">→</span>
            </NavLink>
          </div>
        </div>
      </div>
    </div>
  );
}
