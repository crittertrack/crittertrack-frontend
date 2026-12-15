import React from 'react';
import { NavLink } from 'react-router-dom';

export default function AdoptionProcess() {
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
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">Adoption process</h1>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
            Interested in adopting one of our mice? Here's how the process works.
          </p>
          <ol className="list-decimal list-inside text-gray-700 dark:text-dark-text-secondary leading-relaxed space-y-3 mb-6">
            <li>Contact us via the <NavLink to="/contact">contact page</NavLink> or send us a message.</li>
            <li>We'll discuss together which mouse suits you best.</li>
            <li>Make an appointment to meet the mice in person.</li>
            <li>After approval, you can adopt the mouse and take it home.</li>
          </ol>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
            All mice are adopted with an adoption agreement and are accustomed to being handled by people.
          </p>
        </div>
      </div>
    </div>
    </div>
  );
}