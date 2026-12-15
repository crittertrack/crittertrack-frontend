import React from 'react';
import { NavLink } from 'react-router-dom';

export default function IntroducingMice() {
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
            Introducing Mice
          </h1>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
            Everything you need to know about introducing new mice to your home and
            existing colony.
          </p>
          <ul className="list-disc list-inside text-gray-700 dark:text-dark-text-secondary leading-relaxed space-y-2">
            <li>Quarantine new mice before introducing them to existing colonies</li>
            <li>Slow introduction process using scent swapping and visual contact</li>
            <li>Monitor for signs of stress or aggression during introduction</li>
            <li>Provide multiple hiding spots and resources to reduce competition</li>
            <li>Neutering options if keeping mixed-sex groups</li>
          </ul>
        </div>
      </div>
    </div>
  );
}