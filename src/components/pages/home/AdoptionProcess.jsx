import React from 'react';
import { NavLink } from 'react-router-dom';

export default function AdoptionProcess() {
  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg p-6 font-sans">
      <div className="max-w-3xl mx-auto">
        <nav className="mb-6">
          <NavLink to="/" className="text-sm text-gray-500 hover:text-primary flex items-center gap-1">
            <span>←</span> Terug naar Home
          </NavLink>
        </nav>
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">Adoptieproces</h1>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-6">
            Ben je geïnteresseerd in het adopteren van een van onze muizen? Hieronder vind je hoe het proces eruitziet.
          </p>
          <ol className="list-decimal list-inside text-gray-700 dark:text-dark-text-secondary leading-relaxed space-y-3 mb-6">
            <li>Neem contact op via de <NavLink to="/contact">contactpagina</NavLink> of stuur een berichtje.</li>
            <li>We bespreken samen welke muis het beste bij jou past.</li>
            <li>Je maakt een afspraak om de muizen persoonlijk te ontmoeten.</li>
            <li>Na goedkeuring kun je de muis adopteren en meenemen naar huis.</li>
          </ol>
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
            Alle muizen worden geadopteerd met een adoptieovereenkomst en zijn gewend aan omgang met mensen.
          </p>
        </div>
      </div>
    </div>
  );
}