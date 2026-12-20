import React, { useState, useEffect, useCallback } from 'react';
import { NavLink } from 'react-router-dom';
import { Mars, Venus, Circle, Image as ImageIcon } from 'lucide-react';

import apiClient from '../../../utils/apiClient';
import { formatDateShort } from '../../../utils/dateFormatter';
import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import { deriveStoredStatus } from '../../../utils/litterStatus';
import AnimalImage from '../../shared/AnimalImage';

const FIXED_CREATOR_ID = 'CTU2';
const PROJECT_FILTERS = ['All', 'Merle', 'Red & Rosette'];
const GENDER_ICON_PROPS = { size: 13, strokeWidth: 2.5, className: 'shrink-0' };
const MaleIcon = ({ size = 13 }) => <Mars {...GENDER_ICON_PROPS} size={size} className="text-primary shrink-0" />;
const FemaleIcon = ({ size = 13 }) => <Venus {...GENDER_ICON_PROPS} size={size} className="text-accent shrink-0" />;
const UnknownIcon = ({ size = 13 }) => <Circle {...GENDER_ICON_PROPS} size={size} className="text-gray-500 dark:text-dark-text-muted shrink-0" />;
const genderIcon = (g) => (g === 'Male' ? <MaleIcon /> : g === 'Female' ? <FemaleIcon /> : <UnknownIcon />);
const PILL = 'text-[10px] rounded-full px-2 py-1 bg-page-bg dark:bg-dark-surface text-gray-600 dark:text-dark-text-secondary';

const expectedVarieties = (litter) => {
  const lines = Array.isArray(litter.expectedOutcomes) ? litter.expectedOutcomes : String(litter.expectedOutcomes || '');
  const seen = new Set();
  return lines.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
    .filter((v) => !/\(carrier\)/i.test(v))
    .filter((v) => (seen.has(v) ? false : (seen.add(v), true)));
};

const sortDate = (litter) => { const d = new Date(litter.matingDate || ''); return isNaN(d.getTime()) ? Infinity : d.getTime(); };

function ParentBlock({ animal, role, fallbackId }) {
  const [resolved, setResolved] = useState(animal || null);
  const [loading, setLoading] = useState(!animal && !!fallbackId);
  const hasAnimal = !!resolved;
  const displayId = hasAnimal ? null : (fallbackId || null);
  const name = hasAnimal ? formatAnimalDisplayName(resolved) : (displayId || `${role} not recorded`);
  const gender = hasAnimal ? (resolved.gender ?? resolved.sex) : (role === 'Sire' ? 'Male' : role === 'Dam' ? 'Female' : null);
  const image = hasAnimal ? (resolved.imageUrl || resolved.photoUrl) : null;
  const projects = hasAnimal && Array.isArray(resolved.projects) ? resolved.projects : [];

  // Prioritize fetching from fallbackId (sireId_public/damId_public) so that even when
  // the list payload provides a partial sire/dam object, we still resolve the full record
  // from the ID. This ensures name, image, and other fields are always populated.
  useEffect(() => {
    if (!fallbackId) { setLoading(false); return undefined; }
    // Use the animal data from the litter payload first - it may already contain
    // the full record with name, imageUrl, photoUrl, etc. This avoids making API calls
    // that could fail with 401 when the animal is private/not accessible without auth.
    // Only fall back to resolving via the ID if the litter payload doesn't have sufficient data.
    let cancelled = false;
    setLoading(false); // We'll try to resolve the existing animal data first
    // If we have an animal from the litter payload, use it directly
    if (animal) {
      setResolved(animal);
      setLoading(false);
      return undefined;
    }
    // If no animal from payload but we have a fallbackId, try to resolve it
    // This is a best-effort fetch - if it fails, we'll still show what we have
    if (fallbackId && !cancelled) {
      setLoading(true);
      // Try the public animals endpoint first for public animals
      apiClient.get(`/animals/any/${encodeURIComponent(fallbackId)}`)
        .then((res) => {
          if (cancelled) return;
          setResolved(res.data || null);
          setLoading(false);
        })
        .catch((err) => {
          if (cancelled) return;
          // If 401, try alternative endpoint
          if (err.response && err.response.status === 401) {
            apiClient.get(`/animals/${encodeURIComponent(fallbackId)}`)
              .then((res) => {
                if (cancelled) return;
                setResolved(res.data || null);
                setLoading(false);
              })
              .catch(() => { if (!cancelled) setLoading(false); });
          } else {
            setLoading(false);
          }
        });
    }
    return () => { cancelled = true; };
  }, [animal, fallbackId]);

  return (
    <div className="flex items-start gap-2 min-w-0">
      <div className="shrink-0 w-14 h-14 rounded-xl overflow-hidden bg-gray-100 dark:bg-dark-card-bg">
        {image ? (
          <AnimalImage src={image} alt={name} className="w-full h-full object-cover" iconSize={18} FallbackIcon={ImageIcon} />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-dark-card-bg">
            {genderIcon(gender)}
          </div>
        )}
      </div>
      <div className="min-w-0 flex flex-col gap-0.5">
        <div className="flex items-center gap-1.5">
          {genderIcon(gender)}
          <span className="text-sm font-medium text-gray-800 dark:text-dark-text leading-tight truncate">{name}</span>
        </div>
        <div className="flex flex-wrap gap-1">{projects.map((p) => (<span key={p} className={PILL}>{p}</span>))}</div>
      </div>
    </div>
  );
}

export default function PlannedLitters() {
  const [selectedProject, setSelectedProject] = useState('All');
  const [litters, setLitters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLitters = useCallback(async () => {
    let cancelled = false;
    try {
      setLoading(true); setError(null);
      const res = await apiClient.get(`/public/litters/user/${FIXED_CREATOR_ID}`);
      const data = Array.isArray(res.data) ? res.data : [];
      if (!cancelled) {
        setLitters(data.filter((l) => deriveStoredStatus(l) === 'planned').sort((a, b) => sortDate(a) - sortDate(b)));
      }
    } catch (err) {
      if (!cancelled) { console.error('[PlannedLitters]', err); setError('Unable to load planned litters.'); setLitters([]); }
    } finally { if (!cancelled) setLoading(false); }
    return () => { cancelled = true; };
  }, []);

  useEffect(() => { const unsub = fetchLitters(); return () => { if (typeof unsub === 'function') unsub(); }; }, [fetchLitters]);

  const filtered = litters.filter((l) => {
    if (selectedProject === 'All') return true;
    const projects = new Set([...(l.sire?.projects || []), ...(l.dam?.projects || [])]);
    return projects.has(selectedProject);
  });

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-6 pt-1 pb-6 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">
          <nav className="mb-3"><NavLink to="/" className="text-sm text-gray-500 hover:text-primary flex items-center gap-1">
                <span>←</span> Back to Home
              </NavLink>
            </nav>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-2">Planned litters</h1>
              <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">Below you'll find an overview of the litters we have planned.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {PROJECT_FILTERS.map((project) => (
                <button key={project} onClick={() => setSelectedProject(project)}
                  className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${selectedProject === project ? 'bg-primary text-gray-900' : 'bg-page-bg dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary hover:bg-pink-100 dark:hover:bg-gray-700'}`}>
                  {project}
                </button>
              ))}
            </div>
          </div>
          {loading ? (
            <div className="text-center py-16 text-gray-500 dark:text-dark-text-secondary">Loading planned litters...</div>
          ) : error ? (
            <div className="text-center py-12 text-red-600">{error}</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12"><p className="text-gray-700 dark:text-dark-text font-medium">{selectedProject === 'All' ? 'There are currently no planned litters.' : `No planned litters in the "${selectedProject}" project yet.`}</p><p className="text-gray-500 dark:text-dark-text-muted text-sm mt-2">Keep an eye on this page for updates!</p></div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {filtered.map((litter) => (
                <div key={litter._id || litter.litter_id_public} className="rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card-bg shadow-sm p-5 overflow-hidden">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-start">
                    <div className="flex flex-col gap-4">
                      <ParentBlock animal={litter.sire || null} role="Sire" fallbackId={litter.sireId_public} />
                      <ParentBlock animal={litter.dam || null} role="Dam" fallbackId={litter.damId_public} />
                    </div>
                    <div className="flex flex-col gap-3 w-full min-w-0">
                      <div className="flex items-center gap-1.5"><span className="text-xs font-semibold text-gray-600 dark:text-dark-text-secondary">Planned for:</span><span className="text-sm font-medium text-gray-800 dark:text-dark-text">{formatDateShort(litter.matingDate || '') || '–'}</span></div>
                      <div className="mt-0.5">
                        <div className="text-xs font-semibold text-gray-600 dark:text-dark-text-secondary mb-1">Expected varieties</div>
                        {(() => { const v = expectedVarieties(litter); return v.length > 0 ? (<ul className="list-disc pl-5 space-y-1 text-sm text-gray-700 dark:text-dark-text-secondary">{v.map((x) => (<li key={x}>{x}</li>))}</ul>) : (<p className="text-xs text-gray-400 dark:text-dark-text-muted italic">No expected varieties recorded</p>); })()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}