import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import apiClient from '../../utils/apiClient';
import { X, Search, Loader2, Settings, PlusCircle, ArrowLeft, Mail, Globe, Lock, Star, Cat, Turtle, Bird, Worm, Fish, Bug, PawPrint } from 'lucide-react';
import { formatDate } from '../../utils/dateFormatter';
import { getLocalizedSpeciesName } from '../../utils/speciesUtils';

const SPECIES_CATEGORY_KEYS = {
    Mammal: 'mammal',
    Reptile: 'reptile',
    Bird: 'bird',
    Amphibian: 'amphibian',
    Fish: 'fish',
    Invertebrate: 'invertebrate',
    Other: 'other',
};

const SPECIES_CATEGORY_COUNT_KEYS = {
    Mammal: 'mammals',
    Reptile: 'reptiles',
    Bird: 'birds',
    Amphibian: 'amphibians',
    Fish: 'fish',
    Invertebrate: 'invertebrates',
    Other: 'otherSpecies',
};

const getSpeciesCategoryLabel = (t, category) => {
    if (category === 'All') return t('speciesFlow.categories.all');
    const key = SPECIES_CATEGORY_KEYS[category];
    return key ? t(`speciesFlow.categories.${key}`) : category;
};

// ==================== SPECIES PICKER MODAL ====================
const SpeciesPickerModal = ({ speciesOptions, onSelect, onClose, X: XIcon, Search: SearchIcon }) => {
    const { t, i18n } = useTranslation();
    const categories = ['All', 'Mammal', 'Reptile', 'Bird', 'Amphibian', 'Fish', 'Invertebrate', 'Other'];
    const [search, setSearch] = useState('');
    const [cat, setCat] = useState('All');
    const [favorites, setFavorites] = useState(() => {
        try { return JSON.parse(localStorage.getItem('speciesFavorites') || '[]'); } catch { return []; }
    });

    const toggleFavorite = (e, name) => {
        e.stopPropagation();
        setFavorites(prev => {
            const next = prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name];
            localStorage.setItem('speciesFavorites', JSON.stringify(next));
            // Dispatch custom event for backend sync
            window.dispatchEvent(new CustomEvent('speciesFavoritesChanged', { detail: next }));
            return next;
        });
    };

    const filtered = speciesOptions
        .filter(s => {
            const matchesCat = cat === 'All' || s.category === cat;
            const displayName = getLocalizedSpeciesName(s.name);
            const query = search.toLocaleLowerCase(i18n.language);
            const matchesSearch = !search || [s.name, displayName, s.latinName]
                .some(value => value && value.toLocaleLowerCase(i18n.language).includes(query));
            return matchesCat && matchesSearch;
        })
        .sort((a, b) => {
            const aFav = favorites.includes(a.name);
            const bFav = favorites.includes(b.name);
            if (aFav && !bFav) return -1;
            if (!aFav && bFav) return 1;
            if (a.isDefault && !b.isDefault) return -1;
            if (!a.isDefault && b.isDefault) return 1;
            return a.name.localeCompare(b.name);
        });

    const favCount = filtered.filter(s => favorites.includes(s.name)).length;

    const getCategoryIcon = (category) => {
        switch (category) {
            case 'Mammal': return <Cat size={12} />;
            case 'Reptile': return <Turtle size={12} />;
            case 'Bird': return <Bird size={12} />;
            case 'Amphibian': return <Worm size={12} />;
            case 'Fish': return <Fish size={12} />;
            case 'Invertebrate': return <Bug size={12} />;
            case 'Other': return <PawPrint size={12} />;
            default: return null;
        }
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-dark-card-bg border border-transparent dark:border-dark-text-muted rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col">
                {/* Header */}
                <div className="flex justify-between items-center border-b dark:border-dark-text-muted p-4 flex-shrink-0">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-dark-text">{t('speciesFlow.picker.title')}</h3>
                    <button onClick={onClose} aria-label={t('speciesFlow.close')} className="text-gray-500 dark:text-dark-text-muted hover:text-gray-800 dark:hover:text-dark-text"><X size={22} /></button>
                </div>

                {/* Search + Category */}
                <div className="p-4 border-b dark:border-dark-text-muted flex-shrink-0 space-y-3">
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-dark-text-muted" />
                        <input
                            type="text"
                            placeholder={t('speciesFlow.searchPlaceholder')}
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            autoFocus
                            className="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-dark-text-muted rounded-lg text-sm bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted focus:ring-2 focus:ring-primary focus:border-transparent"
                        />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        {categories.map(c => (
                            <button
                                key={c}
                                type="button"
                                onClick={() => setCat(c)}
                                className={`px-3 py-1 text-xs font-semibold rounded-full transition ${
                                    cat === c ? 'bg-primary dark:bg-dark-primary text-black' : 'bg-gray-100 dark:bg-dark-card-bg text-gray-600 dark:text-dark-text-secondary hover:bg-gray-200 dark:hover:bg-dark-surface-hover'
                                }`}
                            >
                                {getSpeciesCategoryLabel(t, c)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Species grid */}
                <div className="flex-grow overflow-y-auto p-4">
                    {favCount > 0 && !search && (
                        <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wide mb-2 flex items-center gap-1">
                            <Star size={11} className="fill-current" /> {t('speciesFlow.favorites')}
                        </p>
                    )}
                    {filtered.length === 0 ? (
                        <p className="text-center text-gray-500 dark:text-dark-text-muted py-8">{t('speciesFlow.picker.noResults')}</p>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {filtered.map((s, idx) => {
                                const isFav = favorites.includes(s.name);
                                const prevFav = idx > 0 && favorites.includes(filtered[idx - 1].name);
                                const showDivider = !search && !isFav && prevFav;
                                return (
                                    <React.Fragment key={s._id || s.name}>
                                        {showDivider && (
                                            <div className="col-span-full border-t border-gray-200 dark:border-dark-text-muted my-1" />
                                        )}
                                        <div className="relative group">
                                            <button
                                                type="button"
                                                onClick={() => onSelect(s.name)}
                                                className={`w-full h-20 flex flex-col items-start justify-center p-2 border-2 rounded-lg text-left transition hover:shadow-md relative ${
                                                    isFav
                                                        ? 'border-amber-300 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-900/30 hover:bg-amber-100 dark:hover:bg-amber-900/50'
                                                        : s.isDefault
                                                        ? 'border-primary bg-primary/10 hover:bg-primary/20'
                                                        : 'border-gray-200 dark:border-dark-text-muted bg-white dark:bg-dark-card-bg hover:border-primary/50 hover:bg-gray-50 dark:hover:bg-dark-surface-hover'
                                                }`}
                                            >
                                                <span className={`font-medium text-sm leading-tight pr-5 line-clamp-1 ${isFav ? 'text-amber-800 dark:text-amber-200' : 'text-gray-800 dark:text-dark-text'}`}>
                                                    {getLocalizedSpeciesName(s.name)}
                                                </span>
                                                {s.latinName && (
                                                    <span className={`text-xs italic mt-0.5 leading-tight line-clamp-1 ${isFav ? 'text-amber-700 dark:text-amber-400' : 'text-gray-500 dark:text-dark-text-muted'}`}>{s.latinName}</span>
                                                )}
                                                {s.category && (
                                                    <span className={`absolute bottom-1 left-2 ${isFav ? 'text-amber-600 dark:text-amber-500' : 'text-gray-400 dark:text-dark-text-muted'}`}>
                                                        {getCategoryIcon(s.category)}
                                                    </span>
                                                )}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={e => toggleFavorite(e, s.name)}
                                                title={t(isFav ? 'speciesFlow.removeFavorite' : 'speciesFlow.addFavorite')}
                                                className={`absolute top-2 right-2 transition ${isFav ? 'text-amber-400 dark:text-amber-500 opacity-100' : 'text-gray-300 dark:text-dark-text-muted opacity-0 group-hover:opacity-100 hover:text-amber-400 dark:hover:text-amber-500'}`}
                                            >
                                                <Star size={13} className={isFav ? 'fill-current' : ''} />
                                            </button>
                                        </div>
                                    </React.Fragment>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="border-t dark:border-dark-text-muted p-3 flex-shrink-0 flex justify-between items-center">
                    <span className="text-xs text-gray-400 dark:text-dark-text-muted">
                        {t('speciesFlow.picker.speciesCount', { count: filtered.length })}
                        {favCount > 0 && ` · ${t('speciesFlow.favoriteCount', { count: favCount })}`}
                    </span>
                    <button onClick={onClose} className="text-sm text-gray-500 dark:text-dark-text-muted hover:text-gray-800 dark:hover:text-dark-text transition">{t('speciesFlow.cancel')}</button>
                </div>
            </div>
        </div>
    );
};

// ==================== SPECIES MANAGER ====================
const SpeciesManager = ({ speciesOptions, setSpeciesOptions, onCancel, showModalMessage, authToken, API_BASE_URL }) => {
    const { t, i18n } = useTranslation();
    const [newSpeciesName, setNewSpeciesName] = useState('');
    const [newSpeciesLatinName, setNewSpeciesLatinName] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Other');
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');
    const [loading, setLoading] = useState(false);
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [feedbackSpecies, setFeedbackSpecies] = useState('');
    const [feedbackText, setFeedbackText] = useState('');
    const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
    
    const categories = ['Mammal', 'Reptile', 'Bird', 'Amphibian', 'Fish', 'Invertebrate', 'Other'];
    
    // Filter species by category and search
    const filteredSpecies = speciesOptions.filter(s => {
        const matchesCategory = categoryFilter === 'All' || (s.category && s.category === categoryFilter);
        const displayName = getLocalizedSpeciesName(s.name);
        const query = searchTerm.toLocaleLowerCase(i18n.language);
        const matchesSearch = !searchTerm || [s.name, displayName, s.latinName]
            .some(value => value && value.toLocaleLowerCase(i18n.language).includes(query));
        return matchesCategory && matchesSearch;
    });
    
    const handleAddSpecies = async (e) => {
        e.preventDefault();
        const trimmedName = newSpeciesName.trim();
        if (!trimmedName) return;
        
        setLoading(true);
        try {
            const response = await apiClient.post(
                `/species`,
                { 
                    name: trimmedName, 
                    latinName: newSpeciesLatinName.trim() || null,
                    category: selectedCategory 
                }
            );
            
            // Add to local state
            setSpeciesOptions(prev => [...prev, response.data.species]);
            setNewSpeciesName('');
            setNewSpeciesLatinName('');
            showModalMessage(t('speciesFlow.manager.addSuccessTitle'), t('speciesFlow.manager.addSuccess', { name: trimmedName }));
        } catch (error) {
            if (error.response?.status === 409) {
                showModalMessage(t('speciesFlow.manager.alreadyExistsTitle'), t('speciesFlow.manager.alreadyExists', { name: error.response.data.existing?.name || trimmedName }));
            } else {
                console.error('Failed to add species:', error);
                showModalMessage(t('speciesFlow.manager.addFailedTitle'), t('speciesFlow.manager.addFailed'));
            }
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitFeedback = async (e) => {
        e.preventDefault();
        if (!feedbackSpecies || !feedbackText.trim()) return;
        
        setFeedbackSubmitting(true);
        try {
            await apiClient.post(
                `/feedback/species`,
                {
                    species: feedbackSpecies,
                    feedback: feedbackText.trim(),
                    type: 'species-customization'
                }
            );
            
            showModalMessage(t('speciesFlow.manager.feedbackSentTitle'), t('speciesFlow.manager.feedbackSent'));
            setShowFeedbackModal(false);
            setFeedbackSpecies('');
            setFeedbackText('');
        } catch (error) {
            console.error('Failed to submit feedback:', error);
            showModalMessage(t('speciesFlow.manager.feedbackFailedTitle'), t('speciesFlow.manager.feedbackFailed'));
        } finally {
            setFeedbackSubmitting(false);
        }
    };

    return (
        <div className="w-full max-w-3xl mx-auto bg-white dark:bg-dark-card-bg p-6 rounded-xl shadow-lg">
            <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-dark-text flex items-center">
                    <Settings size={20} className="mr-2 text-primary-dark" />
                    {t('speciesFlow.manager.title')}
                </h2>
                <button
                    onClick={onCancel}
                    data-tutorial-target="back-to-selector-btn"
                    className="flex items-center text-gray-600 dark:text-dark-text-secondary hover:text-gray-800 dark:hover:text-dark-text transition"
                >
                    <ArrowLeft size={18} className="mr-1" /> {t('speciesFlow.back')}
                </button>
            </div>

            <form onSubmit={handleAddSpecies} className="mb-6 p-3 sm:p-4 border dark:border-dark-text rounded-lg bg-gray-50 dark:bg-dark-surface/20 space-y-3 overflow-x-hidden">
                <div className="flex flex-col space-y-2 min-w-0">
                    <div className="flex flex-col sm:flex-row gap-2 sm:space-x-3">
                        <input
                            type="text"
                            placeholder={t('speciesFlow.manager.namePlaceholder')}
                            value={newSpeciesName}
                            onChange={(e) => setNewSpeciesName(e.target.value)}
                            required
                            disabled={loading}
                            data-tutorial-target="species-name-input"
                            className="flex-grow p-2 border border-gray-300 dark:border-dark-text rounded-lg box-border min-w-0 bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted"
                        />
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            disabled={loading}
                            data-tutorial-target="species-category-dropdown"
                            className="p-2 border border-gray-300 dark:border-dark-text rounded-lg box-border sm:flex-shrink-0 sm:w-auto w-full bg-white dark:bg-dark-card-bg dark:text-dark-text"
                        >
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{getSpeciesCategoryLabel(t, cat)}</option>
                            ))}
                        </select>
                    </div>
                    <input
                        type="text"
                        placeholder={t('speciesFlow.manager.latinNamePlaceholder')}
                        value={newSpeciesLatinName}
                        onChange={(e) => setNewSpeciesLatinName(e.target.value)}
                        disabled={loading}
                        data-tutorial-target="species-latin-input"
                        className="w-full p-2 border border-gray-300 dark:border-dark-text rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted"
                    />
                </div>
                <div className="flex gap-3">
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-primary dark:bg-dark-primary hover:bg-primary-dark text-black font-semibold py-2 px-4 rounded-lg transition duration-150 flex items-center disabled:opacity-50"
                    >
                        {loading ? <Loader2 className="animate-spin" size={18} /> : <PlusCircle size={18} className="mr-2" />}
                        {loading ? t('speciesFlow.manager.adding') : t('speciesFlow.manager.add')}
                    </button>
                </div>
                <p className="text-xs text-gray-500 dark:text-dark-text-muted"><Globe size={12} className="inline-block align-middle mr-1" /> {t('speciesFlow.manager.globalAvailability')}</p>
            </form>

            <div className="mb-4 flex flex-col sm:flex-row gap-2 sm:space-x-3 overflow-x-hidden">
                <input
                    type="text"
                    placeholder={t('speciesFlow.manager.searchPlaceholder')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-grow p-2 border border-gray-300 dark:border-dark-text rounded-lg box-border min-w-0 bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted"
                />
                <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="p-2 border border-gray-300 dark:border-dark-text rounded-lg box-border sm:flex-shrink-0 sm:w-auto w-full bg-white dark:bg-dark-card-bg dark:text-dark-text"
                >
                    <option value="All">{t('speciesFlow.manager.allCategories')}</option>
                    {categories.map(cat => (
                        <option key={cat} value={cat}>{getSpeciesCategoryLabel(t, cat)}</option>
                    ))}
                </select>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
                <h3 className="text-lg font-semibold text-gray-700 dark:text-dark-text-secondary border-b dark:border-dark-text pb-2">
                    {t('speciesFlow.manager.availableSpecies', { count: filteredSpecies.length })}
                </h3>
                
                {filteredSpecies.length === 0 ? (
                    <p className="text-sm text-gray-500 dark:text-dark-text-muted p-2">{t('speciesFlow.manager.noResults')}</p>
                ) : (
                    filteredSpecies.map(species => (
                        <div key={species._id || species.name} className="flex justify-between items-center p-3 border dark:border-dark-text rounded-lg bg-white dark:bg-dark-card-bg shadow-sm">
                            <div>
                                <span className="font-medium text-gray-800 dark:text-dark-text">{getLocalizedSpeciesName(species.name)}</span>
                                {species.latinName && (
                                    <div className="text-xs italic text-gray-600 dark:text-dark-text-secondary">{species.latinName}</div>
                                )}
                                <span className="ml-2 text-xs bg-gray-200 dark:bg-dark-surface text-gray-600 dark:text-dark-text-secondary px-2 py-1 rounded">{getSpeciesCategoryLabel(t, species.category)}</span>
                                {species.isDefault && <span className="ml-2 text-xs bg-primary dark:bg-dark-primary text-black px-2 py-1 rounded">{t('speciesFlow.manager.default')}</span>}
                            </div>
                            {species.isDefault ? (
                                <span className="text-sm text-gray-400 dark:text-dark-text-muted flex items-center gap-1"><Lock size={14} /> {t('speciesFlow.manager.locked')}</span>
                            ) : (
                                <span className="text-xs text-gray-500 dark:text-dark-text-muted">{t('speciesFlow.manager.addedByCommunity')}</span>
                            )}
                        </div>
                    ))
                )}
            </div>
            
            <div className="mt-6 border-t dark:border-dark-text pt-4">
                <button
                    onClick={() => setShowFeedbackModal(true)}
                    className="flex items-center text-purple-600 dark:text-dark-accent-purple hover:text-purple-700 dark:hover:text-dark-accent-purple/80 transition font-medium"
                >
                    <Mail size={18} className="mr-1" /> {t('speciesFlow.manager.requestCustomization')}
                </button>
            </div>

            {/* Feedback Modal */}
            {showFeedbackModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50">
                    <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl p-6 w-full max-w-lg">
                        <h3 className="text-xl font-bold text-gray-800 dark:text-dark-text mb-4">{t('speciesFlow.manager.requestCustomization')}</h3>
                        <p className="text-sm text-gray-600 dark:text-dark-text-secondary mb-4">
                            {t('speciesFlow.manager.customizationDescription')}
                        </p>
                        
                        <form onSubmit={handleSubmitFeedback} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1">{t('speciesFlow.manager.species')}</label>
                                <select
                                    value={feedbackSpecies}
                                    onChange={(e) => setFeedbackSpecies(e.target.value)}
                                    required
                                    className="w-full p-2 border border-gray-300 dark:border-dark-text rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text"
                                >
                                    <option value="">{t('speciesFlow.manager.selectSpecies')}</option>
                                    {speciesOptions.map(s => (
                                        <option key={s._id || s.name} value={s.name}>{getLocalizedSpeciesName(s.name)}</option>
                                    ))}
                                </select>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1">
                                    {t('speciesFlow.manager.fieldsQuestion')}
                                </label>
                                <textarea
                                    value={feedbackText}
                                    onChange={(e) => setFeedbackText(e.target.value)}
                                    required
                                    rows={4}
                                    placeholder={t('speciesFlow.manager.feedbackPlaceholder')}
                                    className="w-full p-2 border border-gray-300 dark:border-dark-text rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted"
                                />
                            </div>
                            
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowFeedbackModal(false);
                                        setFeedbackSpecies('');
                                        setFeedbackText('');
                                    }}
                                    className="flex-1 px-4 py-2 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-700 dark:text-dark-text rounded-lg transition"
                                >
                                    {t('speciesFlow.cancel')}
                                </button>
                                <button
                                    type="submit"
                                    disabled={feedbackSubmitting}
                                    className="flex-1 px-4 py-2 bg-accent dark:bg-dark-accent hover:bg-accent/80 dark:hover:bg-dark-accent/80 text-white rounded-lg transition disabled:opacity-50 flex items-center justify-center"
                                >
                                    {feedbackSubmitting ? <Loader2 className="animate-spin mr-2" size={18} /> : <Mail size={18} className="mr-2" />}
                                    {feedbackSubmitting ? t('speciesFlow.manager.sending') : t('speciesFlow.manager.sendFeedback')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

// ==================== SPECIES SELECTOR ====================
const SpeciesSelector = ({ speciesOptions, onSelectSpecies, onManageSpecies, searchTerm, setSearchTerm, categoryFilter, setCategoryFilter }) => {
    const { t, i18n } = useTranslation();
    const categories = ['All', 'Mammal', 'Reptile', 'Bird', 'Amphibian', 'Fish', 'Invertebrate', 'Other'];

    const [favorites, setFavorites] = useState(() => {
        try { return JSON.parse(localStorage.getItem('speciesFavorites') || '[]'); } catch { return []; }
    });

    const toggleFavorite = (e, name) => {
        e.stopPropagation();
        setFavorites(prev => {
            const next = prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name];
            localStorage.setItem('speciesFavorites', JSON.stringify(next));
            // Dispatch custom event for backend sync
            window.dispatchEvent(new CustomEvent('speciesFavoritesChanged', { detail: next }));
            return next;
        });
    };

    // Filter species by category and search
    const filteredSpecies = speciesOptions.filter(s => {
        const matchesCategory = categoryFilter === 'All' || s.category === categoryFilter;
        const displayName = getLocalizedSpeciesName(s.name);
        const query = searchTerm.toLocaleLowerCase(i18n.language);
        const matchesSearch = !searchTerm || [s.name, displayName, s.latinName]
            .some(value => value && value.toLocaleLowerCase(i18n.language).includes(query));
        return matchesCategory && matchesSearch;
    });
    
    // Sort: favorites first, then defaults, then alphabetical
    const sortedSpecies = [...filteredSpecies].sort((a, b) => {
        const aFav = favorites.includes(a.name);
        const bFav = favorites.includes(b.name);
        if (aFav && !bFav) return -1;
        if (!aFav && bFav) return 1;
        if (a.isDefault && !b.isDefault) return -1;
        if (!a.isDefault && b.isDefault) return 1;
        return a.name.localeCompare(b.name);
    });

    const favCount = sortedSpecies.filter(s => favorites.includes(s.name)).length;

    // Totals per category across ALL species (ignores the search/category filters), skipping empty categories
    const categoryCounts = categories
        .filter(cat => cat !== 'All')
        .map(cat => [cat, speciesOptions.filter(s => s.category === cat).length])
        .filter(([, count]) => count > 0);

    const getCategoryIcon = (category) => {
        switch (category) {
            case 'Mammal': return <Cat size={14} />;
            case 'Reptile': return <Turtle size={14} />;
            case 'Bird': return <Bird size={14} />;
            case 'Amphibian': return <Worm size={14} />;
            case 'Fish': return <Fish size={14} />;
            case 'Invertebrate': return <Bug size={14} />;
            case 'Other': return <PawPrint size={14} />;
            default: return null;
        }
    };
    
    return (
        <div className="w-full max-w-7xl bg-white dark:bg-dark-card-bg p-6 rounded-xl shadow-lg" data-tutorial-target="species-selector">
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h2 className="text-3xl font-bold text-gray-800 dark:text-dark-text flex items-center">
                    <Cat size={24} className="mr-3 text-primary-dark" />
                    {t('speciesFlow.selector.title')}
                </h2>
                <button
                    data-tutorial-target="add-species-btn"
                    onClick={onManageSpecies}
                    className="bg-primary dark:bg-dark-primary hover:bg-primary-dark text-black font-semibold py-2 px-4 rounded-lg transition duration-150 flex items-center shadow-md shrink-0"
                >
                    <Settings size={18} className="mr-2" /> {t('speciesFlow.selector.addSpecies')}
                </button>
            </div>
            
            <p className="mb-4 text-sm text-gray-600 dark:text-dark-text-secondary" data-tutorial-target="species-count-summary">
                <span className="font-semibold text-gray-800 dark:text-dark-text">
                    {t('speciesFlow.selector.speciesCount', { count: speciesOptions.length })}
                </span>
                {categoryCounts.length > 0 && (
                    <span> – {categoryCounts.map(([cat, count]) => `${count} ${t(`speciesFlow.categoryCounts.${SPECIES_CATEGORY_COUNT_KEYS[cat] || 'otherSpecies'}`)}`).join(' · ')}</span>
                )}
            </p>
            
            <div className="mb-4 flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3" data-tutorial-target="species-search-section">
                <input
                    type="text"
                    placeholder={t('speciesFlow.searchPlaceholder')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 p-2 border border-gray-300 dark:border-dark-text rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted"
                    data-tutorial-target="species-search-input"
                />
                <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="p-2 border border-gray-300 dark:border-dark-text rounded-lg w-full sm:w-40 flex-shrink-0 bg-white dark:bg-dark-card-bg dark:text-dark-text"
                >
                    {categories.map(cat => (
                        <option key={cat} value={cat}>{getSpeciesCategoryLabel(t, cat)}</option>
                    ))}
                </select>
            </div>

            {favCount === 0 && !searchTerm && (
                <p className="text-xs text-gray-400 dark:text-dark-text-muted mb-2">
                    <Star size={11} className="inline-block align-middle" /> {t('speciesFlow.selector.favoriteTip')}
                </p>
            )}
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-6 max-h-96 overflow-y-auto" data-tutorial-target="default-species-section">
                {favCount > 0 && !searchTerm && (
                    <p className="col-span-full text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wide flex flex-wrap items-center gap-x-1 gap-y-0.5">
                        <Star size={11} className="fill-current shrink-0" />
                        <span>{t('speciesFlow.selector.favoriteHeading')}</span>
                        <Star size={11} className="fill-current shrink-0" />
                        <span>{t('speciesFlow.selector.favoriteSubheading')}</span>
                    </p>
                )}
                {sortedSpecies.length === 0 ? (
                    <p className="col-span-full text-center text-gray-500 dark:text-dark-text-muted p-4">{t('speciesFlow.selector.noResults')}</p>
                ) : (
                    sortedSpecies.map((species, idx) => {
                        const isFav = favorites.includes(species.name);
                        const prevFav = idx > 0 && favorites.includes(sortedSpecies[idx - 1].name);
                        const showDivider = !searchTerm && !isFav && prevFav;
                        return (
                            <React.Fragment key={species._id || species.name}>
                                {showDivider && <div className="col-span-full border-t border-gray-200 dark:border-dark-text my-1" />}
                                <div className="relative group">
                                    <button
                                        onClick={() => onSelectSpecies(species.name)}
                                        data-tutorial-target={species.name === 'Fancy Mouse' ? 'species-fancy-mouse' : undefined}
                                        className={`w-full h-24 p-3 border-2 text-sm font-semibold rounded-lg transition duration-150 shadow-md relative text-center flex flex-col items-center justify-center ${
                                            isFav
                                                ? 'border-amber-400 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-900/30 text-gray-800 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50'
                                                : species.isDefault 
                                                ? 'border-primary-dark bg-primary dark:bg-dark-primary text-gray-800 hover:bg-primary/80' 
                                                : 'border-accent dark:border-dark-accent bg-accent dark:bg-dark-accent text-white hover:bg-accent/80 dark:hover:bg-dark-accent/80'
                                        }`}
                                    >
                                        <span className="line-clamp-2">{getLocalizedSpeciesName(species.name)}</span>
                                        {species.latinName && (
                                            <p className={`text-xs italic mt-1 line-clamp-1 ${isFav || species.isDefault ? 'text-gray-600 dark:text-dark-text-secondary' : 'text-white/80'}`}>{species.latinName}</p>
                                        )}
                                        {species.category && (
                                            <span className={`absolute top-2 left-2 ${isFav || species.isDefault ? 'text-gray-400 dark:text-dark-text-muted' : 'text-white/60'}`}>
                                                {getCategoryIcon(species.category)}
                                            </span>
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={e => toggleFavorite(e, species.name)}
                                        title={t(isFav ? 'speciesFlow.removeFavorite' : 'speciesFlow.addFavorite')}
                                        className={`absolute bottom-2 right-2 transition z-10 ${isFav ? 'text-amber-400 opacity-100' : 'text-gray-400 dark:text-dark-text-muted opacity-100 hover:text-amber-400'}`}
                                    >
                                        <Star size={14} className={isFav ? 'fill-current' : ''} />
                                    </button>
                                </div>
                            </React.Fragment>
                        );
                    })
                )}
            </div>

            <div className="mt-8 border-t dark:border-dark-text pt-4">
                <p className="text-sm text-gray-500 dark:text-dark-text-muted">
                    {t('speciesFlow.selector.availableCount', { count: sortedSpecies.length })}
                    {favCount > 0 && <span className="ml-2 text-amber-600 dark:text-amber-400 font-medium">– {t('speciesFlow.favoriteCount', { count: favCount })}</span>}
                </p>
            </div>
        </div>
    );
};

export { SpeciesPickerModal, SpeciesManager, SpeciesSelector };
