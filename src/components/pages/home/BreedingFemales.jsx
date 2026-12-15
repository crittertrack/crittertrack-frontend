import React from 'react';
import { NavLink } from 'react-router-dom';

export default function BreedingFemales() {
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
          <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">Breeding females</h1>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
            Our breeding females form the foundation of our mousery. Each mouse is carefully selected.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { name: 'Female 1', color: 'Black-white', age: '4 months' },
              { name: 'Female 2', color: 'Grey', age: '6 months' },
              { name: 'Female 3', color: 'Brown', age: '7 months' },
            ].map((mouse, i) => (
              <div key={i} className="p-4 border border-gray-200 dark:border-dark-border rounded-lg bg-gray-50 dark:bg-dark-surface flex flex-col">
                <h3 className="font-semibold text-gray-800 dark:text-dark-text">{mouse.name}</h3>
                <p className="text-sm text-gray-600 dark:text-dark-text-secondary">Colour: {mouse.color}</p>
                <p className="text-sm text-gray-600 dark:text-dark-text-secondary">Age: {mouse.age}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}