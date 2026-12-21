
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function AboutMe() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-3 sm:px-6 pt-1 pb-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-4 sm:p-6">

          {/* Main content and image */}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 items-start">

            {/* Left column: Introduction and Genetics */}

            <div>
              <nav className="mb-5">
                <NavLink
                  to="/"
                  className="text-sm text-gray-500 hover:text-primary transition-colors flex items-center gap-1"
                >
                  <span>←</span> Back to Home
                </NavLink>
              </nav>

              <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-5">
                About me
              </h1>

              <div className="space-y-5 text-gray-700 dark:text-dark-text-secondary leading-7 text-sm sm:text-base">

                <p>
                  My name is Dani, and I have been a hobby breeder of fancy mice since December 2018.
                  What began as an interest in these fascinating little animals has grown into a lasting
                  passion for genetics, coat varieties, scientific research and responsible breeding.
                </p>

                <p>
                  Mousery Morningstar is built around one central principle:{' '}
                  <strong className="text-gray-800 dark:text-dark-text">
                    health and temperament always come first.
                  </strong>{' '}
                  I believe that beautiful colours and patterns should go hand in hand with healthy,
                  well-adjusted mice with wonderful personalities. My aim is to contribute to the fancy
                  mouse hobby through carefully considered pairings, thoughtful breeding decisions and
                  a long-term commitment to the quality and well-being of my lines.
                </p>

                {/* Genetics and research */}

                <section className="pt-2 space-y-4">

                  <h2 className="text-xl font-semibold text-gray-800 dark:text-dark-text">
                    Genetics & Research
                  </h2>

                  <p>
                    One of the aspects I find most fascinating is the science behind mouse genetics.
                    I dedicate a considerable amount of time to studying inheritance, coat colours,
                    patterns and genetic variations, combining research and practical breeding
                    experience to deepen my understanding. This passion has also led me to write{' '}
                    <a
                      href="https://www.boekscout.nl/shop2/boek/9789465285009"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#D27096] font-bold hover:underline transition-colors"
                    >
                      a book on mouse genetics
                    </a>
                    , bringing together knowledge and information to make this complex subject more
                    accessible to others.
                  </p>

                </section>

              </div>
            </div>

            {/* Right column: Image */}

            <div className="flex justify-center md:pt-12">
              <img
                src="/aboutme-image.png"
                alt={t('homePages.aboutMeAlt')}
                className="w-full max-w-xs h-auto object-contain rounded-xl"
              />
            </div>

          </div>

          {/* Sharing Knowledge - Full width */}

          <section className="mt-8 space-y-4 text-gray-700 dark:text-dark-text-secondary leading-7 text-sm sm:text-base">

            <h2 className="text-xl font-semibold text-gray-800 dark:text-dark-text">
              Sharing Knowledge
            </h2>

            <p>
              Sharing knowledge is an equally important part of what I do. I enjoy mentoring
              both new and experienced breeders, helping them navigate genetics, breeding
              decisions and the many questions that come with keeping and breeding fancy mice.
              I strongly believe that knowledge grows when it is shared, and that collaboration
              and open communication are essential to the continued development of our hobby.
            </p>

            <p>
              Beyond breeding and research, I place great value on honesty, approachability
              and good communication. Whether I am helping a new owner, exchanging ideas with
              fellow breeders or discussing a particular breeding project, I want to offer
              thoughtful advice and support. There is always more to learn, and I believe that
              even experienced breeders should remain open to new insights and perspectives.
            </p>

          </section>

          {/* About the mousery */}

          <section className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">

            <h2 className="text-xl font-semibold text-gray-800 dark:text-dark-text mb-4">
              About Mousery Morningstar
            </h2>

            <p className="text-sm sm:text-base text-gray-700 dark:text-dark-text-secondary leading-7 mb-5">
              Mousery Morningstar is based in Waddinxveen, the Netherlands.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <div className="bg-page-bg dark:bg-dark-bg rounded-lg p-4">
                <p className="text-xs uppercase tracking-wider text-gray-500 dark:text-dark-text-secondary mb-2">
                  Qualification
                </p>
                <p className="text-sm font-medium text-gray-800 dark:text-dark-text">
                  Dutch MBO qualification
                </p>
                <p className="text-sm text-gray-600 dark:text-dark-text-secondary mt-1">
                  Besluithouders Overige Zoogdieren
                </p>
              </div>

              <div className="bg-page-bg dark:bg-dark-bg rounded-lg p-4">
                <p className="text-xs uppercase tracking-wider text-gray-500 dark:text-dark-text-secondary mb-2">
                  Breeder registration
                </p>
                <p className="text-sm font-medium text-gray-800 dark:text-dark-text">
                  UBN: 6976781
                </p>
              </div>

            </div>

          </section>

          {/* Closing */}

          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <p className="text-gray-700 dark:text-dark-text-secondary leading-7 text-sm sm:text-base italic">
              Thank you for taking an interest in me and Mousery Morningstar. I hope you enjoy
              discovering more about my mice, my breeding lines and the research, dedication
              and passion behind them.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
