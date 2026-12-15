
import React from 'react';
import { NavLink } from 'react-router-dom';

export default function AboutMe() {
  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-6 pt-1 pb-6 font-sans">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">
          <nav className="mb-3">
            <NavLink
              to="/morningstar"
              className="text-sm text-gray-500 hover:text-primary flex items-center gap-1"
            >
              <span>←</span> Back to Home
            </NavLink>
          </nav>

          <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">
            About me
          </h1>

          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
            Welcome to Mousery Morningstar. I am a passionate mouse breeder with a love for
            stellar quality and healthy, well-considered breeding lines.
          </p>

          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
            My goal is to breed mice with a wonderful character, beautiful colours and strong health,
            always with respect for the animal and with an eye to the future of hobby breeding.
          </p>
        </div>
      </div>
    </div>
  );
}
