import React from 'react';
import { NavLink } from 'react-router-dom';

export default function BreedingObjectives() {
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
          <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">Breeding objectives</h1>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
            At Mousery Morningstar we breed with clear objectives in mind.
          </p>
          <ul className="list-disc list-inside text-gray-700 dark:text-dark-text-secondary leading-relaxed space-y-2 mb-6">
            <li>Healthy and strong mice with a good immune system</li>
            <li>Beautiful, pure colours and stellar quality</li>
            <li>Friendly and curious temperament</li>
            <li>Responsible breeding practices with attention to genetic diversity</li>
          </ul>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
            We don't breed for quantity, but for quality. Every litter is raised with care and attention.
          </p>
        </div>
      </div>
    </div>
    </div>
  );
}