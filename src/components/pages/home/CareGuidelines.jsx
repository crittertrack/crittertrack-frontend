import React from 'react';
import { NavLink } from 'react-router-dom';

export default function CareGuidelines() {
  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg p-6 font-sans">
      <div className="max-w-3xl mx-auto">
        <nav className="mb-6">
          <NavLink to="/" className="text-sm text-gray-500 hover:text-primary flex items-center gap-1">
            <span>←</span> Terug naar Home
          </NavLink>
        </nav>
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">Richtlijnen voor verzorging</h1>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
            Alles wat je moet weten over het verzorgen van je muizen.
          </p>
          <ul className="list-disc list-inside text-gray-700 dark:text-dark-text-secondary leading-relaxed space-y-2">
            <li>Geschikte behuizing en bodembedekking</li>
            <li>Voeding en vers water</li>
            <li>Socialisatie en omgang</li>
            <li>Gezondheid en hygiëne</li>
          </ul>
        </div>
      </div>
    </div>
  );
}