import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function FAQ() {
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
      title: 'Where is Mousery Morningstar located, and can I visit?',
      summary:
        'Mousery Morningstar is located in Waddinxveen, South Holland. Visits depend on their purpose and must be arranged in advance.',
      content: (
        <>
          <p>
             Mousery Morningstar is based in Waddinxveen, in the province of
        South Holland, the Netherlands. The exact address is provided
        when a collection appointment is arranged.
          </p>
          <p>
             Visiting to meet or choose mice in person before making a
        reservation is not part of the standard adoption process.
        Such visits are considered individually and are only possible
        at my discretion, depending on availability, bookings, schedule
        and personal circumstances.
          </p>
          <p>
        If you have already reserved mice, visiting them before their
        collection date is generally possible by prior agreement.
        Please contact me to arrange a suitable time.
      </p>
      <p>
        Collection of reserved mice takes place at the same location
        in Waddinxveen and is arranged by appointment.
      </p>
        </>
      ),
    },
    {
      number: '02',
      title: 'Can I choose specific mice or reserve them before they are old enough to leave?',
      summary:
        'Yes. You can choose individual mice listed as available, including youngsters that are not yet old enough to leave.',
      content: (
        <>
          <p>
  Specific mice can be selected from the{' '}
  <NavLink
    to="available-for-reservation"
    className="text-primary underline hover:text-primary/90"
  >
    Available For Reservation
  </NavLink>{' '}
  and{' '}
  <NavLink
    to="/ready-for-adoption"
    className="text-primary underline hover:text-primary/90"
  >
    Ready For Adoption
  </NavLink>{' '}
  sections. The first shows younger mice that are still growing up and can
  be reserved in advance, while the second shows mice that are old enough
  and ready to leave.
</p>
<p>
  Mice are generally listed for reservation from around two to four weeks
  of age. They normally leave from six weeks of age, though exceptions may
  apply.
</p>
          <p>
            A reservation is secured once it has been agreed and the required
            payment has been received. Please see the{' '}
            <NavLink to="/adoption-process" className="text-primary underline hover:text-primary/90">
              Adoption Process
            </NavLink>{' '}
            for the steps involved.
          </p>
        </>
      ),
    },
    {
      number: '03',
      title: 'How many mice do I need to adopt?',
      summary:
        'If you are starting a new group, I recommend adopting at least three females. Males are only placed individually and are not available for co-housing.',
      content: (
        <>
          <p>
            If you are starting a new group, the minimum adoption is three
            females. If you already have a group of females and want to add
            newcomers, I generally recommend introducing at least two new
            females together rather than introducing a single newcomer.
          </p>
          <p>
            Males are adopted individually. I do not place males for
            co-housing.
          </p>
          <p>
            More information about suitable social arrangements and
            introductions can be found in the{' '}
            <NavLink to="/introducing-mice" className="text-primary underline hover:text-primary/90">
              Introducing Mice
            </NavLink>{' '}
            guidelines.
          </p>
        </>
      ),
    },
    {
      number: '04',
      title: 'Where can I collect my mice, and can I use a pet courier?',
      summary:
        'Collection is in Waddinxveen or, by arrangement, at a pet fair I attend. You may also arrange a third-party animal courier at your own expense.',
      content: (
        <>
          <p>
            Mice can be collected in Waddinxveen or at a pet fair I am
            attending, including fairs in Houten when scheduled. Collection at
            a fair must be arranged in advance.
          </p>
          <p>
            I do not provide delivery myself. You may arrange a suitable
            third-party animal courier at your own expense. This must be
            discussed and arranged beforehand, and reservations using a
            third-party courier require full payment in advance.
          </p>
          <p>
            For mice that are already six weeks or older, a collection
            appointment must be agreed upon within 14 days of the reservation
            being confirmed. For younger mice, this 14-day period starts when
            they reach six weeks of age. The actual collection date may be
            later. This scheduling deadline does not apply to collections at
            a pet fair.
          </p>
          <p>
            At collection, please check each mouse's sex, health and physical
            condition before accepting them. Any questions or concerns must be
            raised before the handover is completed.
          </p>
        </>
      ),
    },
    {
      number: '05',
      title: 'How do payments, reservation changes and cancellations work?',
      summary:
        'A 50% deposit secures a reservation for personal collection. Changes can be requested for mice currently available for reservation.',
      content: (
        <>
          <p>
            For personal collection, a 50% deposit of the total adoption cost
            is required to secure the reservation. The remaining balance is
            due at collection. Reservations involving a third-party animal
            courier require full payment in advance.
          </p>
          <p>
            Changes can be requested, provided the mice you wish to switch to
            are currently available for reservation. If you switch to mice
            with a different price, the amount already paid will be deducted
            from the new total. If the new selection is more expensive, you
            will need to pay the remaining difference.
          </p>
          <p>
            Cancellations are possible, but the 50% deposit is non-refundable.
          </p>
          <p>
  I do not provide a separate written purchase contract. By placing
  a reservation, you agree to the{' '}
  <NavLink
    to="/adoption-policies"
    className="text-primary underline hover:text-primary/90"
  >
    Adoption Policy
  </NavLink>
  {' '}and the applicable terms and conditions.
</p>
        </>
      ),
    },
    {
      number: '06',
      title: 'How much do your mice cost?',
      summary:
        'Prices depend on sex and individual circumstances. Males generally range from €5 to €10, and females from €10 to €20.',
      content: (
        <>
          <p>
  Males generally cost between €5 and €10, while females generally
  cost between €10 and €20. The exact price is listed with each
  individual mouse on the{' '}
  <NavLink
    to="/available-mice"
    className="text-primary underline hover:text-primary/90"
  >
    Available For Reservation
  </NavLink>{' '}
  and{' '}
  <NavLink
    to="/ready-for-adoption"
    className="text-primary underline hover:text-primary/90"
  >
    Ready For Adoption
  </NavLink>{' '}
  pages.
</p>
        </>
      ),
    },
    {
      number: '07',
      title: 'Can I adopt mice for breeding?',
      summary:
        'Each mouse has a designated placement type: Pet Only, Breeder Only, or Pet & Breeder.',
      content: (
        <>
          <p>
        Each mouse's placement type is indicated on its individual listing.
        Pet Only mice are not available for breeding, while Breeder Only
        mice are available for breeding. Pet &amp; Breeder mice can be
        adopted for either purpose.
      </p>
      <p>
        For more information about breeding mice,
        please see the{' '}
        <NavLink
          to="/i-want-to-breed"
          className="text-primary underline hover:text-primary/90"
        >
          Breeding Information
        </NavLink>{' '}
        page.
      </p>
        </>
      ),
    },
    {
      number: '08',
      title: 'What does the six-month health guarantee cover?',
      summary:
        'Each mouse has an individual six-month guarantee from collection, covering a qualifying death caused by a congenital defect.',
      content: (
        <>
          <p>
            Each mouse adopted from Mousery Morningstar has its own six-month
            health guarantee, starting on the date of collection. If a mouse
            passes away within this period as a result of a congenital defect,
            the adopter is entitled to choose one replacement mouse free of
            charge for that particular mouse.
          </p>
          <p>
            A claim can only be considered where there is demonstrable evidence
            that the cause of death was a defect originating from the mousery
            or a genetic predisposition. The full terms are set out in the{' '}
            <NavLink to="/adoption-policies" className="text-primary underline hover:text-primary/90">
              Adoption Policy
            </NavLink>.
          </p>
        </>
      ),
    },
    {
      number: '09',
      title: 'Can I contact you after adoption, and what if I can no longer keep my mice?',
      summary:
        'You can contact the mousery with questions after adoption. If you can no longer keep a mouse, please get in touch to discuss returning it.',
      content: (
        <>
          <p>
            If you have questions or concerns after adoption, you are welcome
            to get in touch. For everyday care, housing, feeding and health
            information, please also consult the{' '}
            <NavLink to="/care-guidelines" className="text-primary underline hover:text-primary/90">
              Keeping &amp; Care Guidelines
            </NavLink>.
          </p>
          <p>
            If you can no longer keep a mouse originating from Mousery
            Morningstar, please contact me before making other arrangements.
            Mice from the mousery may always be returned; please get in touch
            so we can arrange this and keep the mouse's welfare the priority.
          </p>
        </>
      ),
    },
    {
      number: '10',
      title: 'Are pedigrees available, and can ownership records be transferred?',
      summary:
        'Pedigrees are available upon request. CritterTrack is optional, and animal records can be transferred if you use it.',
      content: (
        <>
          <p>
  Pedigrees are available upon request. If you use{' '}
  <NavLink
    to="/crittertrack"
    className="text-primary underline hover:text-primary/90"
  >
    CritterTrack
  </NavLink>
  , I can transfer the animal's records to you so that we can both keep
  track of its history and lineage. Using CritterTrack is entirely
  optional.
</p>
          <p>
            I also appreciate being informed of ownership changes so I can
            keep my records and lineage information up to date.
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
              Frequently Asked Questions
            </h1>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              Quick answers to common questions about adopting mice from
              Mousery Morningstar. For more detailed information, please see
              the relevant care, introduction and adoption pages.
            </p>
          </header>

          <div className="space-y-5">
            {sections.map((section) => {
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
                        <h2 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-dark-text">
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
                    <div className="border-t border-pink-50 dark:border-gray-700 p-5 sm:p-6 bg-page-bg/50 dark:bg-dark-surface/50 text-gray-700 dark:text-dark-text-secondary text-sm space-y-4 leading-relaxed">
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
