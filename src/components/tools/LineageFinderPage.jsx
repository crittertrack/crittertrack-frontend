import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, X, Loader2, User, PawPrint, Network, ChevronRight, ChevronDown } from 'lucide-react';
import apiClient from '../../utils/apiClient';
import InfoButton from '../shared/InfoButton';
import { getLocalizedSpeciesName } from '../../utils/speciesUtils';
import { valueLabel } from '../../utils/valueLabel';

const GENERATION_OPTIONS = [4, 6, 8, 12, 20, 30];
const ALL_KNOWN_GENERATIONS = 30; // matches MAX_GENERATIONS on the backend

const getFullName = (a) => [a?.prefix, a?.name, a?.suffix].filter(Boolean).join(' ');
const getProfileLabel = (p) => p?.breederName || p?.personalName || p?.id_public || '';

/**
 * Text input with a suggestion dropdown. The user can either pick a suggestion (value = a record)
 * or just type free text (value = null, text = whatever was typed), so unregistered breeders and
 * animals that aren't on the site can still be searched for.
 */
const LookupField = ({ id, label, icon, placeholder, text, onTextChange, selected, onSelect, fetchSuggestions, renderSuggestion, selectedLabel }) => {
    const { t } = useTranslation();
    const [suggestions, setSuggestions] = useState([]);
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const wrapRef = useRef(null);
    const requestRef = useRef(0);

    useEffect(() => {
        const onDown = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', onDown);
        return () => document.removeEventListener('mousedown', onDown);
    }, []);

    useEffect(() => {
        const q = text.trim();
        if (selected || q.length < 2) { setSuggestions([]); setLoading(false); return undefined; }
        const requestId = ++requestRef.current;
        setLoading(true);
        const timer = setTimeout(async () => {
            try {
                const items = await fetchSuggestions(q);
                if (requestId === requestRef.current) setSuggestions(items);
            } catch {
                if (requestId === requestRef.current) setSuggestions([]);
            } finally {
                if (requestId === requestRef.current) setLoading(false);
            }
        }, 300);
        return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [text, selected, fetchSuggestions]);

    return (
        <div ref={wrapRef} className="relative">
            <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-2 flex items-center gap-2">
                {icon}{label}
            </label>
            <div className="relative flex items-center border border-gray-300 dark:border-dark-text rounded-lg bg-white dark:bg-dark-card-bg focus-within:ring-2 focus-within:ring-primary">
                <input
                    id={id}
                    type="text"
                    value={text}
                    onChange={(e) => { onTextChange(e.target.value); onSelect(null); setOpen(true); }}
                    onFocus={() => setOpen(true)}
                    placeholder={placeholder}
                    autoComplete="off"
                    className="w-full py-2.5 pl-3 pr-10 bg-transparent focus:outline-none text-gray-900 dark:text-dark-text dark:placeholder-dark-text-muted"
                />
                {text && (
                    <button type="button" onClick={() => { onTextChange(''); onSelect(null); }} aria-label={t('lineageFinder.clear')} className="absolute right-3 text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text">
                        <X size={18} />
                    </button>
                )}
            </div>
            <p className="text-xs mt-1 text-gray-500 dark:text-dark-text-secondary">
                {selected ? selectedLabel(selected) : text.trim() ? t('lineageFinder.manualHint') : ''}
            </p>
            {open && !selected && text.trim().length >= 2 && (
                <div className="absolute z-20 mt-1 w-full bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-text rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    {loading && <div className="px-4 py-2 text-sm text-gray-500 dark:text-dark-text-muted flex items-center gap-2"><Loader2 size={14} className="animate-spin" />{t('lineageFinder.searching')}</div>}
                    {!loading && suggestions.length === 0 && <div className="px-4 py-2 text-sm text-gray-500 dark:text-dark-text-muted">{t('lineageFinder.noSuggestions')}</div>}
                    {suggestions.map((item) => (
                        <div
                            key={item.id_public}
                            onClick={() => { onSelect(item); setOpen(false); }}
                            className="px-4 py-2.5 cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text"
                        >
                            {renderSuggestion(item)}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const LineageFinderPage = ({ onViewAnimal, speciesOptions = [] }) => {
    const { t } = useTranslation();
    const [mode, setMode] = useState('breeder'); // 'breeder' | 'animal'
    const [species, setSpecies] = useState(''); // '' = all species (animal mode only)
    const [scope, setScope] = useState('own'); // 'own' | 'global'
    const [breederText, setBreederText] = useState('');
    const [breederSel, setBreederSel] = useState(null);
    const [animalText, setAnimalText] = useState('');
    const [animalSel, setAnimalSel] = useState(null);
    const [generations, setGenerations] = useState(8);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [data, setData] = useState(null);
    const [expanded, setExpanded] = useState(() => new Set()); // result ids whose matches are shown

    const toggleExpanded = (id) => setExpanded((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id); else next.add(id);
        return next;
    });

    const fetchBreeders = useCallback(async (q) => {
        const res = await apiClient.get('/public/profiles/search', { params: { query: q, limit: 8 } });
        return res.data || [];
    }, []);
    const fetchAnimals = useCallback(async (q) => {
        const res = await apiClient.get('/pedigree/lookup/animals', { params: { q, species: species || undefined } });
        return res.data || [];
    }, [species]);

    const handleSpeciesChange = (value) => {
        setSpecies(value);
        // A picked animal of another species no longer fits the filter.
        if (animalSel && value && animalSel.species !== value) { setAnimalSel(null); setAnimalText(''); }
        setData(null);
    };

    const canSearch = mode === 'breeder'
        ? !!(breederText.trim() || breederSel)
        : !!(animalText.trim() || animalSel);

    const handleModeChange = (value) => {
        setMode(value);
        setData(null);
        setError('');
    };

    const handleSearch = async (e) => {
        e?.preventDefault();
        if (!canSearch || loading) return;
        setLoading(true);
        setError('');
        setData(null);
        setExpanded(new Set()); // every new search starts collapsed
        try {
            const params = { scope, generations };
            if (mode === 'breeder') {
                if (breederSel) params.breederId = breederSel.id_public;
                else params.breeder = breederText.trim();
            } else {
                if (animalSel) params.animalId = animalSel.id_public;
                else params.animal = animalText.trim();
                if (species) params.species = species;
            }
            const res = await apiClient.get('/pedigree/search', { params });
            setData({ ...res.data, scope });
        } catch (err) {
            setError(err.response?.data?.message || t('lineageFinder.error'));
        } finally {
            setLoading(false);
        }
    };

    // "own" scope: the match is an ancestor of the result. "global" scope: it is a descendant.
    const relationLabel = (g, isGlobal) => {
        if (g === 0) return t('lineageFinder.gen.self');
        if (isGlobal) return g === 1 ? t('lineageFinder.gen.child') : t('lineageFinder.gen.descendant', { count: g });
        if (g === 1) return t('lineageFinder.gen.parent');
        if (g === 2) return t('lineageFinder.gen.grandparent');
        if (g === 3) return t('lineageFinder.gen.greatGrandparent');
        return t('lineageFinder.gen.nth', { count: g });
    };

    const scopeButton = (value, label) => (
        <button
            type="button"
            onClick={() => { setScope(value); setData(null); }}
            className={`w-1/2 p-2 rounded-md text-sm font-semibold transition ${scope === value ? 'bg-white dark:bg-dark-surface shadow dark:text-dark-text' : 'text-gray-600 dark:text-dark-text-secondary hover:bg-gray-300 dark:hover:bg-dark-surface-hover'}`}
        >
            {label}
        </button>
    );


    return (
        <div className="p-4 sm:p-6 bg-white dark:bg-dark-card-bg rounded-xl shadow-lg">
            <h1 className="text-2xl font-bold text-gray-800 dark:text-dark-text mb-4 flex items-center gap-2">
                {t('lineageFinder.title')}
                <InfoButton title={t('lineageFinder.title')}>
                    <p>{t('lineageFinder.info')}</p>
                </InfoButton>
            </h1>
            <p className="text-gray-600 dark:text-dark-text-secondary mb-6">{t('lineageFinder.intro')}</p>

            <form onSubmit={handleSearch} className="max-w-3xl mx-auto mb-8 space-y-5">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-2">{t('lineageFinder.modeLabel')}</label>
                    <div className="flex rounded-lg border border-gray-300 dark:border-dark-text p-1 bg-gray-200 dark:bg-dark-card-bg">
                        {[['breeder', t('lineageFinder.modeBreeder'), <User size={16} key="u" />], ['animal', t('lineageFinder.modeAnimal'), <PawPrint size={16} key="a" />]].map(([value, label, icon]) => (
                            <button
                                key={value}
                                type="button"
                                onClick={() => handleModeChange(value)}
                                className={`w-1/2 p-2 rounded-md text-sm font-semibold flex items-center justify-center gap-2 transition ${mode === value ? 'bg-white dark:bg-dark-surface shadow dark:text-dark-text' : 'text-gray-600 dark:text-dark-text-secondary hover:bg-gray-300 dark:hover:bg-dark-surface-hover'}`}
                            >
                                {icon}{label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="max-w-xl space-y-4">
                    {mode === 'breeder' && (
                    <LookupField
                        id="lineage-breeder"
                        label={t('lineageFinder.breederLabel')}
                        icon={<User size={16} />}
                        placeholder={t('lineageFinder.breederPlaceholder')}
                        text={breederText}
                        onTextChange={setBreederText}
                        selected={breederSel}
                        onSelect={setBreederSel}
                        fetchSuggestions={fetchBreeders}
                        renderSuggestion={(p) => <span>{getProfileLabel(p)} <span className="text-xs text-gray-500 dark:text-dark-text-muted">({p.id_public})</span></span>}
                        selectedLabel={(p) => t('lineageFinder.selectedUser', { name: getProfileLabel(p), id: p.id_public })}
                    />
                    )}
                    {mode === 'animal' && (
                    <div className="space-y-4">
                    <div>
                        <label htmlFor="lineage-species" className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-2">{t('lineageFinder.speciesLabel')}</label>
                        <select
                            id="lineage-species"
                            value={species}
                            onChange={(e) => handleSpeciesChange(e.target.value)}
                            className="w-full py-2.5 px-3 border border-gray-300 dark:border-dark-text rounded-lg bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <option value="">{t('lineageFinder.allSpecies')}</option>
                            {speciesOptions.map((s) => (
                                <option key={s.name} value={s.name}>{getLocalizedSpeciesName(s.name)}</option>
                            ))}
                        </select>
                    </div>
                    <LookupField
                        id="lineage-animal"
                        label={t('lineageFinder.animalLabel')}
                        icon={<PawPrint size={16} />}
                        placeholder={t('lineageFinder.animalPlaceholder')}
                        text={animalText}
                        onTextChange={setAnimalText}
                        selected={animalSel}
                        onSelect={setAnimalSel}
                        fetchSuggestions={fetchAnimals}
                        renderSuggestion={(a) => <span>{getFullName(a)} <span className="text-xs text-gray-500 dark:text-dark-text-muted">({a.id_public}{a.species ? ` · ${getLocalizedSpeciesName(a.species)}` : ''}{a.manualBreederName ? ` · ${a.manualBreederName}` : ''}{a.birthDate ? ` · ${String(a.birthDate).slice(0, 4)}` : ''})</span></span>}
                        selectedLabel={(a) => t('lineageFinder.selectedAnimal', { name: getFullName(a), id: a.id_public })}
                    />
                    </div>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-2">{t('lineageFinder.scopeLabel')}</label>
                        <div className="flex rounded-lg border border-gray-300 dark:border-dark-text p-1 bg-gray-200 dark:bg-dark-card-bg">
                            {scopeButton('own', t('lineageFinder.scopeOwn'))}
                            {scopeButton('global', t('lineageFinder.scopeGlobal'))}
                        </div>
                        <p className="text-xs mt-1 text-gray-500 dark:text-dark-text-secondary">{scope === 'own' ? t('lineageFinder.scopeOwnHint') : t('lineageFinder.scopeGlobalHint')}</p>
                    </div>
                    <div>
                        <label htmlFor="lineage-generations" className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-2">{t('lineageFinder.depthLabel')}</label>
                        <select
                            id="lineage-generations"
                            value={generations}
                            onChange={(e) => setGenerations(Number(e.target.value))}
                            className="w-full py-2.5 px-3 border border-gray-300 dark:border-dark-text rounded-lg bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            {GENERATION_OPTIONS.map((g) => <option key={g} value={g}>{g === ALL_KNOWN_GENERATIONS ? t('lineageFinder.depthAll') : t('lineageFinder.depthOption', { count: g })}</option>)}
                        </select>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={!canSearch || loading}
                    className="w-full md:w-auto px-6 py-2.5 bg-primary dark:bg-dark-primary text-black font-semibold rounded-lg shadow hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {loading ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
                    {t('lineageFinder.search')}
                </button>
            </form>


            {error && <p className="text-center text-red-600 dark:text-red-400 mb-4">{error}</p>}
            {!data && !loading && !error && <p className="text-center text-gray-500 dark:text-dark-text-secondary">{t('lineageFinder.prompt')}</p>}

            {data && (
                <div>
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-dark-text mb-1 flex items-center gap-2">
                        <Network size={18} />{t('lineageFinder.resultsTitle', { count: data.total })}
                    </h2>
                    {data.truncated && <p className="text-xs text-amber-600 dark:text-amber-400 mb-2">{t('lineageFinder.truncated')}</p>}
                    {data.results.length === 0 && <p className="text-gray-500 dark:text-dark-text-secondary">{t('lineageFinder.noResults')}</p>}
                    <ul className="space-y-2">
                        {data.results.map((r) => (
                            <li key={r.id_public} className="border border-gray-200 dark:border-dark-text rounded-lg p-3 bg-white dark:bg-dark-card-bg">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <button
                                            type="button"
                                            onClick={() => toggleExpanded(r.id_public)}
                                            aria-expanded={expanded.has(r.id_public)}
                                            aria-label={expanded.has(r.id_public) ? t('lineageFinder.collapse') : t('lineageFinder.expand')}
                                            title={expanded.has(r.id_public) ? t('lineageFinder.collapse') : t('lineageFinder.expand')}
                                            className="inline-flex align-middle mr-1 p-0.5 rounded text-gray-500 dark:text-dark-text-muted hover:bg-gray-100 dark:hover:bg-dark-surface-hover"
                                        >
                                            {expanded.has(r.id_public) ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => onViewAnimal && onViewAnimal(r)}
                                            className="font-semibold text-gray-900 dark:text-dark-text hover:underline text-left"
                                        >
                                            {getFullName(r)}
                                        </button>
                                        <span className="ml-2 text-xs text-gray-500 dark:text-dark-text-muted">
                                            {r.id_public} · {getLocalizedSpeciesName(r.species)}{r.gender ? ` · ${valueLabel(r.gender)}` : ''}{r.breederName ? ` · ${r.breederName}` : ''}
                                        </span>
                                    </div>
                                    <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary">
                                        {t('lineageFinder.closest')}: {relationLabel(r.closestGeneration, data.scope === 'global')}
                                    </span>
                                </div>
                                {expanded.has(r.id_public) && (
                                <ul className="mt-2 ml-6 space-y-1 text-sm text-gray-700 dark:text-dark-text-secondary">
                                    {r.matches.map((m) => (
                                        <li key={m.id_public} className="flex flex-wrap items-center gap-x-2">
                                            <span className="text-xs px-1.5 rounded bg-gray-100 dark:bg-dark-surface">{relationLabel(m.generation, data.scope === 'global')}</span>
                                            <button type="button" onClick={() => onViewAnimal && onViewAnimal(m)} className="hover:underline text-left">{getFullName(m)}</button>
                                            <span className="text-xs text-gray-500 dark:text-dark-text-muted">({m.id_public}{m.species ? ` · ${getLocalizedSpeciesName(m.species)}` : ''}{m.breederName ? ` · ${m.breederName}` : ''})</span>
                                        </li>
                                    ))}
                                    {r.matchCount > r.matches.length && (
                                        <li className="text-xs text-gray-500 dark:text-dark-text-muted">{t('lineageFinder.moreMatches', { count: r.matchCount - r.matches.length })}</li>
                                    )}
                                </ul>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default LineageFinderPage;

