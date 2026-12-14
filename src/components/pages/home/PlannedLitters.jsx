import React from 'react';
import { NavLink } from 'react-router-dom';

export default function PlannedLitters() {
  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg p-6 font-sans">
      <div className="max-w-3xl mx-auto">
        <nav className="mb-6">
          <NavLink to="/" className="text-sm text-gray-500 hover:text-primary flex items-center gap-1">
            <span>←</span> Terug naar Home
          </NavLink>
        </nav>
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">Geplande worpen</h1>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
            Hieronder vind je een overzicht van de worpen die we op de planning hebben staan.
          </p>
          <p className="text-gray-500 dark:text-dark-text-muted text-sm">
            Er zijn momenteel geen geplande worpen. Houd deze pagina in de gaten voor updates!
          </p>
        </div>
      </div>
    </div>
  );
}