import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import apiClient from '../../utils/apiClient';
import { AnimalNameWithFlag } from '../../utils/animalDisplayName';
import { Flame, Gem, History, Loader2, Search, Trash2, User, Cat, X } from 'lucide-react';
import { valueLabel } from '../../utils/valueLabel';
import { getLocalizedSpeciesName } from '../../utils/speciesUtils';
import { MemberIcon } from '../shared/MemberBadge';

const getDonationBadge = (user, t) => {
    if (!user) return null;
    
    const now = new Date();
    
    // Check for monthly subscription (diamond badge)
    if (user.monthlyDonationActive) {
        return {
            type: 'diamond',
            icon: <Gem size={16} />,
            title: t('globalSearch.monthlySupporter'),
            className: 'bg-gradient-to-r from-blue-400 to-pink-500 text-white'
        };
    }
    
    // Check for one-time donation within last 31 days (gift badge)
    if (user.lastDonationDate) {
        const lastDonation = new Date(user.lastDonationDate);
        const daysSince = Math.floor((now - lastDonation) / (1000 * 60 * 60 * 24));
        
        if (daysSince <= 31) {
            return {
                type: 'gift',
                icon: <Flame size={16} />,
                title: t('globalSearch.recentSupporter'),
                className: 'bg-gradient-to-r from-green-400 to-blue-500 text-white'
            };
        }
    }
    
    return null;
};

// Donation Badge Component
const DonationBadge = ({ user, badge: badgeProp, size = 'sm' }) => {
    const badge = badgeProp ?? getDonationBadge(user);
    if (!badge) return null;
    
    const sizeClasses = {
        xs: 'text-sm',
        sm: 'text-base',
        md: 'text-lg',
        lg: 'text-xl'
    };
    
    return (
        <span className={`inline-flex items-center ${sizeClasses[size]}`} title={badge.title}>
            {badge.icon}
        </span>
    );
};


const AnimalImage = ({ src, alt = '', className = "w-full h-full object-cover", iconSize = 24 }) => {
    const [imageError, setImageError] = useState(false);
    const [imageSrc, setImageSrc] = useState(src);

    useEffect(() => {
        setImageSrc(src);
        setImageError(false);
    }, [src]);

    const handleError = () => {
        console.warn('Image failed to load:', imageSrc);
        setImageError(true);
    };

    if (!imageSrc || imageError) {
        return <Cat size={iconSize} className="text-gray-400" />;
    }

    return (
        <img 
            src={imageSrc} 
            alt={alt} 
            className={className}
            onError={handleError}
            loading="lazy"
        />
    );
};

// Conflict Resolution Modal Component

const RECENT_SEARCH_LIMIT = 6;

const readRecentSearches = (storageKey) => {
    try {
        const saved = window.localStorage.getItem(storageKey);
        const parsed = saved ? JSON.parse(saved) : [];
        return Array.isArray(parsed) ? parsed.filter(term => typeof term === 'string').slice(0, RECENT_SEARCH_LIMIT) : [];
    } catch (error) {
        console.warn('Unable to load recent global searches:', error);
        return [];
    }
};

const GlobalSearchBar = ({ API_BASE_URL, onSelectUser, onSelectAnimal, className = '', userId }) => {
    const { t } = useTranslation();
    const storageKey = `crittertrack:global-search:recent:${userId || 'guest'}`;
    const [searchTerm, setSearchTerm] = useState('');
    const [userResults, setUserResults] = useState([]);
    const [animalResults, setAnimalResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showResults, setShowResults] = useState(false);
    const [recentSearches, setRecentSearches] = useState(() => readRecentSearches(storageKey));
    const searchRef = React.useRef(null);
    const debounceTimerRef = React.useRef(null);

    const persistRecentSearches = (nextSearches) => {
        setRecentSearches(nextSearches);
        try {
            window.localStorage.setItem(storageKey, JSON.stringify(nextSearches));
            window.dispatchEvent(new CustomEvent('crittertrack:global-search:recent-updated', {
                detail: { storageKey, searches: nextSearches }
            }));
        } catch (error) {
            console.warn('Unable to save recent global searches:', error);
        }
    };

    useEffect(() => {
        setRecentSearches(readRecentSearches(storageKey));
    }, [storageKey]);

    useEffect(() => {
        const updateRecentSearches = (event) => {
            if (event.detail?.storageKey === storageKey && Array.isArray(event.detail.searches)) {
                setRecentSearches(event.detail.searches);
            }
        };
        window.addEventListener('crittertrack:global-search:recent-updated', updateRecentSearches);
        return () => window.removeEventListener('crittertrack:global-search:recent-updated', updateRecentSearches);
    }, [storageKey]);

    // Close dropdown when clicking outside
    React.useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setShowResults(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Debounced search function
    const performSearch = async (term) => {
        if (!term || term.trim().length < 2) {
            setUserResults([]);
            setAnimalResults([]);
            setShowResults(!!searchRef.current?.contains(document.activeElement));
            return;
        }

        const nextSearches = [
            term.trim(),
            ...recentSearches.filter(recent => recent.toLowerCase() !== term.trim().toLowerCase())
        ].slice(0, RECENT_SEARCH_LIMIT);
        persistRecentSearches(nextSearches);
        setLoading(true);
        setShowResults(true);
        
        try {
            // Search both users and animals in parallel
            const trimmedTerm = term.trim();
            
            // Check for specific ID patterns
            const hasCTU = /CTU/i.test(trimmedTerm);
            const hasCTC = /CTC/i.test(trimmedTerm);
            const hasCT = /^CT[- ]?\d+$/i.test(trimmedTerm);
            const isNumericOnly = /^\d+$/.test(trimmedTerm);
            
            // Extract the numeric part from any pattern
            const numericMatch = trimmedTerm.match(/(\d+)/);
            const numericId = numericMatch ? numericMatch[1] : null;
            
            console.log('Search term:', trimmedTerm);
            console.log('Has CTU:', hasCTU, 'Has CTC:', hasCTC, 'Has CT:', hasCT, 'Numeric only:', isNumericOnly);
            console.log('Numeric ID:', numericId);
            
            let userUrl = null;
            let animalUrl = null;
            
            if (hasCTU && numericId) {
                // CTU1279 - only search users
                userUrl = `/public/profiles/search?query=${encodeURIComponent(`CTU${numericId}`)}&limit=10`;
            } else if (hasCTC && numericId) {
                // CTC1279 - only search animals
                animalUrl = `/public/global/animals?id_public=${encodeURIComponent(`CTC${numericId}`)}`;
            } else if ((hasCT || isNumericOnly) && numericId) {
                // CT1279 or 1279 - search both
                userUrl = `/public/profiles/search?query=${encodeURIComponent(`CTU${numericId}`)}&limit=10`;
                animalUrl = `/public/global/animals?id_public=${encodeURIComponent(`CTC${numericId}`)}`;
            } else {
                // Regular text search - search both by name/species
                userUrl = `/public/profiles/search?query=${encodeURIComponent(trimmedTerm)}&limit=10`;
                animalUrl = `/public/global/animals?name=${encodeURIComponent(trimmedTerm)}&species=${encodeURIComponent(trimmedTerm)}&limit=10`;
            }
            
            console.log('User URL:', userUrl);
            console.log('Animal URL:', animalUrl);
            
            // Only make the requests that are needed
            const promises = [];
            if (userUrl) promises.push(apiClient.get(userUrl));
            else promises.push(Promise.resolve({ data: [] }));
            
            if (animalUrl) promises.push(apiClient.get(animalUrl));
            else promises.push(Promise.resolve({ data: [] }));
            
            const [usersResponse, animalsResponse] = await Promise.all(promises);
            
            console.log('Animals response:', animalsResponse.data);
            console.log('Users response:', usersResponse.data);
            
            // Filter out completely anonymous users (both names hidden/unavailable)
            const filteredUsers = (usersResponse.data || []).filter(user => {
                const showPersonalName = user.showPersonalName ?? false;
                const showBreederName = user.showBreederName ?? false;
                const hasPersonalName = showPersonalName && user.personalName;
                const hasBreederName = showBreederName && user.breederName;
                
                // Only include users with a public profile and at least one name visible
                return user.profilePublic !== false && (hasPersonalName || hasBreederName);
            });
            
            setUserResults(filteredUsers);
            setAnimalResults(animalsResponse.data || []);
        } catch (error) {
            console.error('Search error:', error);
            setUserResults([]);
            setAnimalResults([]);
        } finally {
            setLoading(false);
        }
    };

    // Debounce search input
    const handleSearchChange = (value) => {
        setSearchTerm(value);
        setShowResults(true);
        
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }
        
        debounceTimerRef.current = setTimeout(() => {
            performSearch(value);
        }, 300);
    };

    const handleUserClick = (user) => {
        setShowResults(false);
        setSearchTerm('');
        onSelectUser(user);
    };

    const handleAnimalClick = (animal) => {
        setShowResults(false);
        setSearchTerm('');
        onSelectAnimal(animal);
    };

    const handleRecentSearchClick = (term) => {
        setSearchTerm(term);
        performSearch(term);
    };

    const removeRecentSearch = (event, term) => {
        event.stopPropagation();
        persistRecentSearches(recentSearches.filter(recent => recent !== term));
    };

    const clearRecentSearches = () => persistRecentSearches([]);

    const totalResults = userResults.length + animalResults.length;

    return (
        <div ref={searchRef} className={`relative ${className}`}>
            <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-dark-text-muted pointer-events-none" />
                <input
                    type="text"
                    placeholder={t('globalSearch.placeholder')}
                    value={searchTerm}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    onFocus={() => setShowResults(true)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-dark-text-muted dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition text-sm"
                />
                {loading && (
                    <Loader2 size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-dark-text-muted animate-spin" />
                )}
            </div>

            {/* Results dropdown */}
            {showResults && (searchTerm.trim().length >= 2 || recentSearches.length > 0) && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-dark-card-bg rounded-lg shadow-xl border border-gray-200 dark:border-dark-border max-h-96 overflow-y-auto z-50">
                    {searchTerm.trim().length < 2 ? (
                        <div>
                            <div className="px-3 py-2 bg-gray-50 dark:bg-dark-surface text-xs font-semibold text-gray-600 dark:text-dark-text-secondary uppercase tracking-wide flex items-center justify-between">
                                <span className="flex items-center gap-1.5"><History size={14} /> {t('globalSearch.recentSearches')}</span>
                                <button
                                    type="button"
                                    onClick={clearRecentSearches}
                                    className="normal-case font-medium text-gray-500 dark:text-dark-text-muted hover:text-gray-800 dark:hover:text-dark-text flex items-center gap-1"
                                >
                                    <Trash2 size={13} /> {t('globalSearch.clear')}
                                </button>
                            </div>
                            {recentSearches
                                .filter(term => !searchTerm.trim() || term.toLowerCase().includes(searchTerm.trim().toLowerCase()))
                                .map(term => (
                                    <div key={term} className="flex items-center hover:bg-gray-50 dark:hover:bg-dark-surface-hover">
                                        <button
                                            type="button"
                                            onClick={() => handleRecentSearchClick(term)}
                                            className="flex-1 min-w-0 px-3 py-2 text-left text-sm text-gray-700 dark:text-dark-text truncate flex items-center gap-2"
                                        >
                                            <History size={14} className="flex-shrink-0 text-gray-400 dark:text-dark-text-muted" />
                                            <span className="truncate">{term}</span>
                                        </button>
                                        <button
                                            type="button"
                                            aria-label={t('globalSearch.removeRecent', { term })}
                                            onClick={(event) => removeRecentSearch(event, term)}
                                            className="p-2 mr-1 text-gray-400 hover:text-gray-700 dark:text-dark-text-muted dark:hover:text-dark-text"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                ))}
                            {recentSearches.filter(term => !searchTerm.trim() || term.toLowerCase().includes(searchTerm.trim().toLowerCase())).length === 0 && (
                                <p className="px-3 py-3 text-sm text-gray-500 dark:text-dark-text-muted">{t('globalSearch.noRecentSearches')}</p>
                            )}
                        </div>
                    ) : loading ? (
                        <div className="p-4 text-center text-gray-500 dark:text-dark-text-muted">
                            <Loader2 size={24} className="animate-spin mx-auto mb-2" />
                            <p className="text-sm">{t('globalSearch.searching')}</p>
                        </div>
                    ) : totalResults === 0 ? (
                        <div className="p-4 text-center text-gray-500 dark:text-dark-text-muted">
                            <p className="text-sm">{t('globalSearch.noResults', { term: searchTerm })}</p>
                        </div>
                    ) : (
                        <>
                            {/* User results */}
                            {userResults.length > 0 && (
                                <div className="border-b border-gray-100 dark:border-dark-border">
                                    <div className="px-3 py-2 bg-gray-50 dark:bg-dark-surface text-xs font-semibold text-gray-600 dark:text-dark-text-secondary uppercase tracking-wide">
                                        {t('globalSearch.userResults', { count: userResults.length })}
                                    </div>
                                    {userResults.map(user => {
                                        const showPersonalName = user.showPersonalName ?? false;
                                        const showBreederName = user.showBreederName ?? false;
                                        const donationBadge = getDonationBadge(user, t);
                                        
                                        let displayName;
                                        if (showBreederName && showPersonalName && user.personalName && user.breederName) {
                                            displayName = `${user.personalName} (${user.breederName})`;
                                        } else if (showBreederName && user.breederName) {
                                            displayName = user.breederName;
                                        } else if (showPersonalName && user.personalName) {
                                            displayName = user.personalName;
                                        } else {
                                            displayName = t('globalSearch.anonymousBreeder');
                                        }

                                        return (
                                            <div
                                                key={user.id_public}
                                                className="px-3 py-2 hover:bg-gray-50 dark:hover:bg-dark-surface-hover cursor-pointer transition flex items-center gap-3"
                                                onClick={() => handleUserClick(user)}
                                            >
                                                {user.profileImage ? (
                                                    <img src={user.profileImage} alt={displayName} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                                                ) : (
                                                    <div className="w-10 h-10 bg-gray-200 dark:bg-dark-surface rounded-lg flex items-center justify-center flex-shrink-0">
                                                        <User size={20} className="text-gray-400 dark:text-dark-text-muted" />
                                                    </div>
                                                )}
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-semibold text-gray-800 dark:text-dark-text truncate flex items-center gap-2">
                                                        <span className="truncate"><MemberIcon user={user} />{displayName}</span>
                                                        {donationBadge && <DonationBadge badge={donationBadge} size="xs" />}
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-dark-text-muted font-mono">{user.id_public}</p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Animal results */}
                            {animalResults.length > 0 && (
                                <div>
                                    <div className="px-3 py-2 bg-gray-50 dark:bg-dark-surface text-xs font-semibold text-gray-600 dark:text-dark-text-secondary uppercase tracking-wide">
                                        {t('globalSearch.animalResults', { count: animalResults.length })}
                                    </div>
                                    {animalResults.map(animal => (
                                        <div
                                            key={animal.id_public}
                                            className="px-3 py-2 hover:bg-gray-50 dark:hover:bg-dark-surface-hover cursor-pointer transition flex items-center gap-3"
                                            onClick={() => handleAnimalClick(animal)}
                                        >
                                            <div className="w-10 h-10 bg-gray-200 dark:bg-dark-surface rounded-lg overflow-hidden flex-shrink-0">
                                                <AnimalImage 
                                                    src={animal.imageUrl || animal.photoUrl} 
                                                    alt={animal.name || t('globalSearch.animalAlt')}
                                                    className="w-full h-full object-cover" 
                                                    iconSize={20} 
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-gray-800 dark:text-dark-text text-left">
                                                    <AnimalNameWithFlag animal={animal} wrapperClassName="inline-flex max-w-full items-start justify-start gap-1 text-left" textClassName="break-words leading-snug text-left" flagClassName="inline-block h-4 w-6 shrink-0 align-middle rounded-sm border border-slate-200 dark:border-slate-700 overflow-hidden" />
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-dark-text-muted truncate">
                                                    {getLocalizedSpeciesName(animal.species)} · {valueLabel(animal.gender)} · {animal.id_public}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

// Reusable QR code share modal

export default GlobalSearchBar;
