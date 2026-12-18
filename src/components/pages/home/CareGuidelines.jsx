import React from 'react';
import { NavLink } from 'react-router-dom';

export default function CareGuidelines() {
  return (
     <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-6 pt-1 pb-6 font-sans">
      <div className="max-w-4xl mx-auto">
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
          <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">Keeping & care guidelines</h1>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
            Everything you need to know about caring for your mice.
          </p>
          <ul className="list-disc list-inside text-gray-700 dark:text-dark-text-secondary leading-relaxed space-y-2">
            <li>Suitable housing and bedding</li>
            <li>Food and fresh water</li>
            <li>Socialisation and handling</li>
            <li>Health and hygiene</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
  );
}