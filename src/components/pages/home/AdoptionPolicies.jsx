import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function AdoptionPolicies() {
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
      title: 'Adopter Responsibilities & Care Requirements',
      summary:
        'Adopting mice comes with an ongoing responsibility to provide appropriate housing, care and a safe, suitable home throughout their lives. Please familiarise yourself with the care and introduction requirements before reserving.',
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Housing, feeding & daily care
          </h3>
          <p className="mb-3">
            By reserving or purchasing mice from Mousery Morningstar, you agree
            to provide suitable housing, nutrition, enrichment and daily care
            in accordance with the <NavLink to="/care-guidelines" className="text-primary underline hover:text-primary/90">Keeping & Care Guidelines</NavLink>.
            These guidelines form part of the requirements for adopting my mice.
          </p>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Social needs & introductions
          </h3>
          <p className="mb-3">
            You agree to keep the mice in the appropriate social arrangements
            for their sex and to follow the <NavLink to="/introducing-mice" className="text-primary underline hover:text-primary/90">Introducing Mice</NavLink> guidelines
            whenever introducing unfamiliar mice, where applicable.
          </p>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Health & lifelong responsibility
          </h3>
          <p>
            You are responsible for monitoring the mice's health and wellbeing
            and arranging appropriate veterinary care whenever necessary.
            Adoption is a lifelong commitment; if you can no longer keep a
            mouse, please contact the mousery to discuss the available options.
          </p>
        </>
      ),
    },
    {
      number: '02',
      title: 'Health Guarantee',
      summary:
        'Each mouse has an individual six-month health guarantee. The guarantee applies to a qualifying death caused by a congenital defect and provides a replacement mouse for that particular loss.',
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Six-month guarantee per mouse
          </h3>
          <p className="mb-3">
            Each mouse adopted from Mousery Morningstar has its own six-month
            health guarantee, starting on the date of collection. If a mouse
            passes away within this period as a result of a congenital defect,
            the adopter is entitled to choose one replacement mouse free of
            charge for that particular mouse.
          </p>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Conditions of the guarantee
          </h3>
          <p className="mb-3">
            After the mice have been handed over, a guarantee claim can only be
            considered where there is demonstrable evidence that the cause of
            death was a defect originating from the mousery or a genetic
            predisposition.
          </p>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Checking your mice at collection
          </h3>
          <p>
            At collection, you are responsible for checking each mouse's sex,
            health and physical condition and confirming that you are happy to
            accept them. Any doubts or concerns must be raised before handover.
            If you do not accept a mouse, the sale agreement for that mouse is
            dissolved.
          </p>
        </>
      ),
    },
    {
      number: '03',
      title: 'Reservations & Deposits',
      summary:
        'A reservation is made by mutual agreement and is secured once the required payment has been received. Deposit and collection-scheduling deadlines apply to every reservation.',
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Securing your reservation
          </h3>
          <ul className="list-disc pl-5 space-y-2 mb-5">
            <li>
              Once the reservation has been mutually agreed, a deposit of 50%
              of the total adoption cost is required within <strong>48 hours</strong>.
            </li>
            <li>
              Your reservation is only secured once the deposit has been received.
            </li>
            <li>
              If you decide not to proceed with the adoption, the deposit is
              non-refundable.
            </li>
            <li>
              Reservations involving third-party transport require full
              payment of the total adoption cost in advance to secure the
              reservation.
            </li>
          </ul>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Arranging collection
          </h3>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              For mice that are already six weeks or older, a collection date
              must be agreed upon within <strong>14 days</strong> of the
              reservation being confirmed.
            </li>
            <li>
              For mice younger than six weeks, the 14-day period starts on the
              date they reach six weeks of age.
            </li>
            <li>
              The agreed collection date itself does not have to fall within
              those 14 days.
            </li>
            <li>
              This collection-scheduling deadline does not apply to collections
              arranged at a show.
            </li>
          </ul>
          <p className="mt-4">
            If the deposit is not received within 48 hours, or no collection
            date has been agreed upon within the applicable 14-day period, the
            reservation automatically expires without further notice.
          </p>
        </>
      ),
    },
    {
      number: '04',
      title: 'Collection & Handover',
      summary:
        'Collection is the moment to check that the mice are as expected and that you are happy to accept them. Please raise any concerns before the handover is completed.',
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Checking and accepting the mice
          </h3>
          <p className="mb-3">
            At collection, you are responsible for assessing each mouse and
            confirming that you are satisfied with their sex, health and
            physical condition. Please check them carefully before accepting
            them.
          </p>
          <p className="mb-3">
            If you have doubts or are not satisfied with a mouse, you must
            discuss this with me before the handover. If a mouse is not
            accepted, the sale agreement for that mouse is dissolved.
          </p>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Payment & handover
          </h3>
          <p>
            Unless the total adoption cost has already been paid in advance,
            any remaining amount is due at collection. Once the mice have been
            handed over, their ongoing care and wellbeing become your
            responsibility, subject to the applicable health guarantee.
          </p>
        </>
      ),
    },
    {
      number: '05',
      title: 'Rescheduling & Missed Appointments',
      summary:
        'If you cannot attend an agreed collection appointment, please let me know as soon as possible. A one-time rescheduling arrangement is available when you provide notice for a valid reason.',
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Rescheduling an appointment
          </h3>
          <ul className="list-disc pl-5 space-y-2 mb-5">
            <li>
              If you cannot attend the agreed collection appointment for a
              valid reason, such as illness, you must notify the mousery as
              soon as possible.
            </li>
            <li>
              You may reschedule the appointment once.
            </li>
            <li>
              A new collection date must be agreed upon within <strong>seven
              days</strong> of notifying the mousery.
            </li>
            <li>
              The new collection date itself does not have to take place
              within those seven days.
            </li>
          </ul>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Missed appointments
          </h3>
          <p className="mb-3">
            If you fail to attend an appointment without notifying the mousery
            beforehand, the reservation and the purchase guarantee expire.
            The mousery also reserves the right to refuse future reservations
            or sales.
          </p>
          <p>
            For third-party transport, failure to attend the agreed collection
            arrangement results in immediate cancellation of the reservation
            without a refund, unless otherwise agreed.
          </p>
        </>
      ),
    },
    {
number: '06',
title: 'Pedigrees & Lineage',
summary:
  'Pedigrees are available on request. Keeping ownership records up to date helps the mousery maintain accurate information about its lines across generations.',
content: (
  <>
    <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
      Pedigree information
    </h3>
    <p className="mb-3">
      Pedigrees are available upon request.
    </p>
    <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
      Ownership transfers
    </h3>
    <p className="mb-3">
      If an adopted mouse changes owner, you must inform the mousery and
      provide the new owner's contact details so that we can keep track of
      the animal and maintain accurate lineage records.
    </p>
    <p className="mb-3">
      If you use{' '}
      <a
        href="https://crittertrack.net/"
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary underline hover:text-primary/90"
      >
        CritterTrack.net
      </a>,
      I can transfer the animal to the new owner's account. This allows
      both the new owner and the mousery to keep the animal's
      administrative records up to date. Using CritterTrack is entirely
      optional.
    </p>
  </>
)
    },
    {
      number: '07',
      title: 'Rehoming & Returns',
      summary:
        'If you can no longer keep a mouse adopted from Mousery Morningstar, please contact the mousery. Mice originating from the mousery may always be returned.',
      content: (
        <>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            If you need to rehome a mouse
          </h3>
          <p className="mb-3">
            You must notify the mousery if you need to find a new home for an
            adopted mouse. Please get in touch before making other
            arrangements so we can discuss the situation and help ensure that
            the mouse's welfare remains the priority.
          </p>
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">
            Returning mice
          </h3>
          <p>
            Mice originating from Mousery Morningstar may always be returned
            to the mousery. Please contact me to arrange their return.
          </p>
        </>
      ),
    },
    {
      number: '08',
      title: 'Non-compliance',
      summary:
        'The adoption requirements and agreed terms are in place to protect the welfare of the mice and maintain responsible placement. Failure to comply may affect future access to the mousery.',
      content: (
        <>
          <p>
            If the adopter does not meet the requirements or terms agreed to
            in this policy, the mousery reserves the right to refuse future
            reservations or sales. The mousery also reserves the right to
            decline further advice or support in cases of non-compliance.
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
              Adoption Policy
            </h1>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              By submitting a reservation or purchasing mice from Mousery
              Morningstar, you confirm that you have read, understood and agree
              to the following terms and conditions.
            </p>
          </header>

          <div className="space-y-5">
            {sections.map((section, index) => {
              const isOpen = Boolean(openSections[section.number]);
              return (
                <section
                  key={section.number}
                  className="overflow-hidden rounded-2xl border border-pink-100 dark:border-gray-700 bg-white dark:bg-dark-card-bg shadow-sm"
                >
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
